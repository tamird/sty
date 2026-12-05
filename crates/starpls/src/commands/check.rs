use std::collections::BTreeMap;
use std::collections::HashMap;
use std::collections::HashSet;
use std::io::BufRead;
use std::io::Write;
use std::path::Path;
use std::path::PathBuf;
use std::process::ExitCode;
use std::str::FromStr;
use std::sync::Arc;
use std::sync::Mutex;
use std::time::Instant;

use annotate_snippets::Level;
use annotate_snippets::Renderer;
use anyhow::anyhow;
use anyhow::Context;
use clap::Args;
use clap::ValueEnum;
use rayon::iter::IntoParallelIterator;
use rayon::iter::ParallelIterator;
use ruff_db::diagnostic::render::FullRenderer;
use ruff_db::diagnostic::render::JsonLinesRenderer;
use ruff_db::diagnostic::render::JunitRenderer;
use ruff_db::diagnostic::render::Renderer as _;
use ruff_db::diagnostic::Diagnostic;
use ruff_db::diagnostic::DisplayDiagnosticConfig;
use serde::Serialize;
use starpls_bazel::client::BazelCLI;
use starpls_bazel::client::BazelInfo;
use starpls_bazel::label::Label;
use starpls_common::Dialect;
use starpls_common::File;
use starpls_common::FileInfo;
use starpls_common::Severity;
use starpls_ide::Analysis;
use starpls_ide::AnalysisSnapshot;
use starpls_ide::LoadDependency;
use starpls_ide::LoadResolution;
use walkdir::WalkDir;

use crate::bazel::BazelContext;
use crate::commands::InferenceOptions;
use crate::document::is_ignored_name;
use crate::document::DefaultFileLoader;
use crate::document::{self};
use crate::event_loop::FetchExternalRepoRequest;
use crate::event_loop::Task;
use crate::server::load_bazel_builtins;

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, ValueEnum)]
enum Host {
    #[default]
    Bazel,
    Buck2,
}

#[derive(Args, Default)]
pub(crate) struct CheckCommand {
    /// Select the Starlark host used to open sources and resolve loads.
    #[clap(long, value_enum, default_value_t)]
    host: Host,

    /// Paths, Bazel source labels (@repo//pkg:file.bzl), or directories (@repo//pkg/...).
    pub(crate) paths: Vec<String>,

    /// Check tracked .bzl files in the current Bazel workspace.
    #[clap(long)]
    tracked_bzl: bool,

    /// Read newline-delimited paths from a file, or '-' for standard input.
    #[clap(long, value_name = "PATH")]
    files_from: Option<PathBuf>,

    /// Query the files loaded by TARGET's package. Repeat for more targets in the same Bazel query.
    /// The query evaluates the target packages and must succeed before checking.
    #[clap(long, value_name = "TARGET", requires = "required_bazel_load_context")]
    bazel_load_context: Vec<String>,

    /// Require Bazel package identity for an already selected SOURCE. Repeat for more sources.
    /// Checking fails if a source is not selected or is absent from the queried load graph.
    #[clap(
        long = "require-bazel-load-context",
        value_name = "SOURCE",
        requires = "bazel_load_context"
    )]
    required_bazel_load_context: Vec<PathBuf>,

    /// Read a Bazel source from PHYSICAL and check it at LOGICAL; repeat for more files.
    #[clap(long, value_name = "LOGICAL=PHYSICAL")]
    source_overlay: Vec<SourceOverlay>,

    /// Check a saved Buck2 callback using an evaluated rule schema.
    #[clap(long, value_name = "SOURCE=JSON")]
    buck2_rule_schema: Vec<SourceOverlay>,

    /// Ask Buck2 for the exported rule's schema and check its saved callback at SOURCE.
    #[clap(long, value_name = "SOURCE=MODULE#RULE")]
    buck2_rule: Vec<Buck2Rule>,

    /// Select Bazel sources and .bzli interfaces.
    #[clap(long)]
    bazel_only: bool,

    /// Audit every transitive load and report load cycles.
    #[clap(long)]
    audit_loads: bool,

    /// Check companion pairs and configured contracts owned by this workspace.
    #[clap(long)]
    check_local_interface_sources: bool,

    /// Check selected companion pairs and every configured source, including external repositories.
    #[clap(long, conflicts_with = "check_local_interface_sources")]
    check_interface_sources: bool,

    /// Report dependency discovery and checked-file progress on stderr.
    #[clap(long)]
    progress: bool,

    /// Write a JSON coverage and diagnostics summary.
    #[clap(long, value_name = "PATH")]
    report: Option<PathBuf>,

    /// Exit successfully when there are diagnostics. Incomplete checks and tool errors still fail.
    #[clap(long)]
    exit_zero: bool,

    /// Diagnostic output format. Machine-readable formats write status messages to stderr.
    #[clap(long, value_enum, default_value_t)]
    output_format: OutputFormat,

    /// Override a rules or analysis setting with TOML; repeat for more settings.
    #[clap(short = 'c', long = "config", value_name = "KEY=VALUE")]
    config: Vec<super::project_config::ConfigOverride>,

    /// Path to the Bazel output base.
    #[clap(long = "output_base")]
    pub(crate) output_base: Option<String>,

    /// Exclude a basename, a workspace-relative path, or a Bazel file or directory operand.
    #[clap(long = "ignore_pattern")]
    pub(crate) ignore_patterns: Vec<String>,

    #[clap(long = "ext")]
    pub(crate) extensions: Vec<String>,

    #[command(flatten)]
    pub(crate) inference_options: InferenceOptions,

    #[command(flatten)]
    pub(crate) type_interfaces: super::type_interface::TypeInterfaceOptions,
}

#[derive(Clone, Copy, Debug, Default, ValueEnum)]
enum OutputFormat {
    #[default]
    Full,
    JsonLines,
    Junit,
}

impl OutputFormat {
    fn diagnostic_config(self) -> DisplayDiagnosticConfig {
        let config = DisplayDiagnosticConfig::new("sty");
        match self {
            Self::Full => config.color(true),
            // The canonical renderer otherwise reports every severity as error.
            Self::JsonLines => config.preview(true),
            Self::Junit => config.preview(true),
        }
    }

    fn render(
        self,
        snapshot: &AnalysisSnapshot,
        diagnostics: &[Diagnostic],
        config: &DisplayDiagnosticConfig,
    ) -> starpls_ide::Cancellable<String> {
        snapshot.render_diagnostics(|resolver| match self {
            Self::Full => FullRenderer::new(resolver, config)
                .display(diagnostics)
                .to_string(),
            Self::JsonLines => JsonLinesRenderer::new(resolver, config)
                .display(diagnostics)
                .to_string(),
            Self::Junit => JunitRenderer::new(resolver, config)
                .display(diagnostics)
                .to_string(),
        })
    }
}

#[derive(Clone, Debug)]
struct SourceOverlay {
    logical: PathBuf,
    physical: PathBuf,
}

impl FromStr for SourceOverlay {
    type Err = String;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        let Some((logical, physical)) = value.split_once('=') else {
            return Err("expected LOGICAL=PHYSICAL".to_owned());
        };
        if logical.is_empty() || physical.is_empty() {
            return Err("LOGICAL and PHYSICAL must both be nonempty paths".to_owned());
        }
        Ok(Self {
            logical: logical.into(),
            physical: physical.into(),
        })
    }
}

#[derive(Clone, Debug)]
struct Buck2Rule {
    source: PathBuf,
    module: String,
    rule: String,
}

impl FromStr for Buck2Rule {
    type Err = &'static str;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        let invalid = "expected SOURCE=MODULE#RULE with no empty components";
        let (source, registration) = value.split_once('=').ok_or(invalid)?;
        let (module, rule) = registration.rsplit_once('#').ok_or(invalid)?;
        if source.is_empty() || module.is_empty() || rule.is_empty() {
            return Err(invalid);
        }
        Ok(Self {
            source: source.into(),
            module: module.into(),
            rule: rule.into(),
        })
    }
}

#[cfg(test)]
mod tests {
    use std::process::ExitCode;
    use std::sync::Arc;

    use super::CheckCommand;
    use super::Checker;
    use crate::document::source_tests::TestBazelClient;
    use crate::document::DefaultFileLoader;

    fn fetch_checker(
        name: &str,
        bzlmod_enabled: bool,
    ) -> (Checker, Arc<TestBazelClient>, std::path::PathBuf) {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap()).join(name);
        let external = root.join("external");
        std::fs::create_dir_all(&external).unwrap();
        let source = if bzlmod_enabled {
            "load('@rules//:defs.bzl', 'value')\nprint(value)\n"
        } else {
            "load('@rules+//:defs.bzl', 'value')\nprint(value)\n"
        };
        let paths = ["BUILD", "second.bzl"].map(|name| {
            let path = root.join(name);
            std::fs::write(&path, source).unwrap();
            path.to_str().unwrap().to_owned()
        });
        let client = Arc::new(TestBazelClient::default());
        let (sender, receiver) = crossbeam_channel::unbounded();
        let loader = DefaultFileLoader::new(
            client.clone(),
            root.clone(),
            None,
            external.clone(),
            sender,
            bzlmod_enabled,
        );
        let info = starpls_bazel::client::BazelInfo {
            workspace: root,
            ..Default::default()
        };
        let options = CheckCommand::default();
        let (analysis, loader) = options
            .prepare_analysis(loader, &info, Default::default())
            .unwrap();
        let checker = Checker::new(
            analysis,
            info,
            paths.to_vec(),
            &[],
            loader,
            receiver,
            &options,
        )
        .unwrap();
        (checker, client, external)
    }

    fn local_checker(name: &str, sources: &[(&str, &str)], audit_loads: bool) -> Checker {
        local_checker_with_options(
            name,
            sources,
            CheckCommand {
                paths: vec!["BUILD".to_owned()],
                audit_loads,
                ..Default::default()
            },
        )
    }

    fn local_checker_with_options(
        name: &str,
        sources: &[(&str, &str)],
        mut options: CheckCommand,
    ) -> Checker {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap()).join(name);
        std::fs::create_dir_all(&root).unwrap();
        for (path, contents) in sources {
            let path = root.join(path);
            std::fs::create_dir_all(path.parent().unwrap()).unwrap();
            std::fs::write(path, contents).unwrap();
        }
        let (sender, receiver) = crossbeam_channel::unbounded();
        let loader = DefaultFileLoader::new(
            Arc::new(TestBazelClient::default()),
            root.clone(),
            None,
            None,
            sender,
            false,
        );
        let info = starpls_bazel::client::BazelInfo {
            workspace: root.clone(),
            ..Default::default()
        };
        if let Some(path) = &mut options.files_from {
            *path = root.join(&*path);
        }
        let paths = options
            .input_paths()
            .unwrap()
            .iter()
            .map(|path| root.join(path).to_str().unwrap().to_owned())
            .collect();
        let (analysis, loader) = options
            .prepare_analysis(loader, &info, Default::default())
            .unwrap();
        Checker::new(analysis, info, paths, &[], loader, receiver, &options).unwrap()
    }

    #[test]
    fn exit_zero_preserves_diagnostics_and_rejects_incomplete_checks() {
        for (name, paths, expected) in [
            (
                "findings",
                vec!["defs.bzl".to_owned()],
                Some(ExitCode::SUCCESS),
            ),
            ("missing", vec!["missing.bzl".to_owned()], None),
            ("empty", vec![], None),
        ] {
            let mut checker = local_checker_with_options(
                &format!("checker-exit-zero-{name}"),
                &[("defs.bzl", "def f() -> int:\n    return 'oops'\n")],
                CheckCommand {
                    paths,
                    exit_zero: true,
                    output_format: super::OutputFormat::JsonLines,
                    ..Default::default()
                },
            );
            let mut diagnostics = Vec::new();
            let mut status = Vec::new();
            let result = checker.report_diagnostics_to(None, &mut diagnostics, &mut status);
            assert_eq!(result.ok(), expected);
            if expected.is_some() {
                let diagnostic: serde_json::Value = serde_json::from_slice(&diagnostics).unwrap();
                assert_eq!(diagnostic["name"], "invalid-explicit-return");
                assert!(String::from_utf8(status)
                    .unwrap()
                    .contains("Errors: 1, warnings: 0, infos: 0"));
            }
        }
    }

    #[test]
    fn junit_reports_the_complete_check() {
        let sources = [
            ("first.bzl", "def f() -> int:\n    return 'first'\n"),
            ("second.bzl", "def g() -> int:\n    return 'second'\n"),
            ("notice.bzl", "_unused = 1\n"),
            ("clean.bzl", "value = 1\n"),
        ];
        for (name, paths, expected) in [
            ("clean", vec!["clean.bzl"], Some(ExitCode::SUCCESS)),
            ("warning", vec!["notice.bzl"], Some(ExitCode::SUCCESS)),
            (
                "errors",
                vec!["first.bzl", "notice.bzl", "second.bzl"],
                Some(ExitCode::FAILURE),
            ),
            ("incomplete", vec!["first.bzl", "missing.bzl"], None),
        ] {
            let mut checker = local_checker_with_options(
                &format!("junit-{name}"),
                &sources,
                CheckCommand {
                    paths: paths.into_iter().map(str::to_owned).collect(),
                    output_format: super::OutputFormat::Junit,
                    ..Default::default()
                },
            );
            let mut output = Vec::new();
            let mut status = Vec::new();
            let result = checker.report_diagnostics_to(None, &mut output, &mut status);
            assert_eq!(result.ok(), expected);
            let xml = String::from_utf8(output).unwrap();
            let status = String::from_utf8(status).unwrap();
            if expected.is_none() {
                assert!(xml.is_empty());
                assert!(status.contains("missing.bzl"));
                continue;
            }
            assert_eq!(xml.matches("<testsuites").count(), 1);
            assert!(xml.trim_end().ends_with("</testsuites>"));
            if expected == Some(ExitCode::FAILURE) {
                assert_eq!(xml.matches("<failure ").count(), 2, "{xml}");
                assert!(xml.contains("first.bzl"));
                assert!(xml.contains("second.bzl"));
            } else {
                assert!(xml.contains("No errors found"));
            }
            if name == "warning" {
                assert!(status.contains("unused"), "{status}");
            }
        }
    }

    #[test]
    fn bazel_load_context_preserves_repository_and_effective_package() {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
            .join("checker-bazel-load-context");
        let workspace = root.join("workspace");
        let external = root.join("output/external");
        let defs = "load(':dep.bzl', 'value')\nexported = value\n";
        for (path, contents) in [
            (
                workspace.join("BUILD"),
                "load('//owner:ignored/defs.bzl', 'exported')\nload('@@other+//owner/ignored:defs.bzl', external_exported = 'exported')\nload(':unselected.bzl', 'value')\nfilegroup(name = 'seed')\n",
            ),
            (
                workspace.join("REPO.bazel"),
                "ignore_directories(['owner/ignored'])\n",
            ),
            (workspace.join("owner/BUILD"), ""),
            (workspace.join("owner/dep.bzl"), "value = 1\n"),
            (workspace.join("owner/ignored/BUILD"), ""),
            (workspace.join("owner/ignored/defs.bzl"), defs),
            (workspace.join("owner/ignored/dep.bzl"), "value = 'wrong'\n"),
            (external.join("other+/owner/ignored/BUILD"), ""),
            (external.join("other+/owner/ignored/defs.bzl"), defs),
            (external.join("other+/owner/ignored/dep.bzl"), "value = 'external'\n"),
            (workspace.join("unselected.bzl"), "value = True\n"),
            (
                workspace.join("valid.bzl"),
                "load('//owner:ignored/defs.bzl', root_value = 'exported')\nload('@@other+//owner/ignored:defs.bzl', external_value = 'exported')\nroot_result = root_value  # type: int\nexternal_result = external_value  # type: str\n",
            ),
            (
                workspace.join("invalid.bzl"),
                "load('//owner/ignored:defs.bzl', 'exported')\n",
            ),
        ] {
            std::fs::create_dir_all(path.parent().unwrap()).unwrap();
            std::fs::write(path, contents).unwrap();
        }
        let required = workspace.join("owner/ignored/defs.bzl");
        let (sender, receiver) = crossbeam_channel::unbounded();
        let loader = DefaultFileLoader::new(
            Arc::new(TestBazelClient::default()),
            workspace.clone(),
            None,
            external.clone(),
            sender,
            false,
        )
        .with_bazel_load_context(
            [
                "@@//owner:ignored/defs.bzl",
                "@@//owner:dep.bzl",
                "@@other+//owner/ignored:defs.bzl",
                "@@other+//owner/ignored:dep.bzl",
                "@@//:unselected.bzl",
            ]
            .map(str::to_owned)
            .into(),
            std::slice::from_ref(&required),
        )
        .unwrap();
        let info = starpls_bazel::client::BazelInfo {
            output_base: root.join("output"),
            workspace: workspace.clone(),
            ..Default::default()
        };
        let options = CheckCommand {
            audit_loads: true,
            output_format: super::OutputFormat::JsonLines,
            bazel_load_context: vec!["//:seed".to_owned()],
            required_bazel_load_context: vec![required.clone()],
            ..Default::default()
        };
        let (analysis, loader) = options
            .prepare_analysis(loader, &info, Default::default())
            .unwrap();
        let paths = [
            required,
            external.join("other+/owner/ignored/defs.bzl"),
            workspace.join("valid.bzl"),
        ]
        .into_iter()
        .map(|path| path.to_str().unwrap().to_owned())
        .collect();
        let mut checker =
            Checker::new(analysis, info, paths, &[], loader, receiver, &options).unwrap();
        assert_eq!(checker.files.len(), 3);
        assert_eq!(checker.loader.bazel_load_context_paths().count(), 1);
        let mut diagnostics = Vec::new();
        let report_path = root.join("report.json");
        assert_eq!(
            checker
                .report_diagnostics_to(Some(&report_path), &mut diagnostics, &mut Vec::new())
                .unwrap(),
            ExitCode::SUCCESS,
            "{}",
            String::from_utf8_lossy(&diagnostics)
        );
        let report: serde_json::Value =
            serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
        let dependencies: std::collections::BTreeSet<_> = report["loaded_dependencies"]
            .as_array()
            .unwrap()
            .iter()
            .map(|file| std::path::PathBuf::from(file["path"].as_str().unwrap()))
            .collect();
        assert_eq!(
            dependencies,
            [
                workspace.join("owner/dep.bzl"),
                external.join("other+/owner/ignored/dep.bzl"),
            ]
            .into()
        );
        checker
            .load_file(&workspace.join("invalid.bzl"), true, &[], false)
            .unwrap();
        diagnostics.clear();
        assert!(checker
            .report_diagnostics_to(None, &mut diagnostics, &mut Vec::new())
            .is_err());
        assert!(
            String::from_utf8_lossy(&diagnostics).contains("belongs to Bazel package @@//owner"),
            "{}",
            String::from_utf8_lossy(&diagnostics)
        );
        let result = Checker::new(
            checker.analysis,
            checker.bazel_info,
            vec![workspace.join("valid.bzl").to_str().unwrap().to_owned()],
            &[],
            checker.loader,
            checker.fetch_repo_receiver,
            &options,
        );
        assert!(
            result
                .err()
                .is_some_and(|error| error.to_string().contains("is not selected for checking")),
            "a dependency must not satisfy the selected-source requirement"
        );
        std::fs::remove_dir_all(root).unwrap();
    }

    #[cfg(unix)]
    #[test]
    fn bazel_load_context_selects_locally_overridden_sources() {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
            .join("checker-local-override");
        let workspace = root.join("workspace");
        let external = workspace.join("output/external");
        let dependency = workspace.join("vendor");
        let source = dependency.join("defs.bzl");
        let caller = workspace.join("caller.bzl");
        let defs = "load('//:dep.bzl', 'value')\nexported = value\n";
        for (path, text) in [
            (&source, defs),
            (&dependency.join("BUILD"), ""),
            (&dependency.join("dep.bzl"), "value = 1\n"),
            (&workspace.join("BUILD"), ""),
            (&workspace.join("dep.bzl"), "value = 'wrong'\n"),
            (
                &caller,
                "load('@@dep+//:defs.bzl', 'exported')\nresult = exported  # type: int\n",
            ),
            (&external.join("lookalike+/defs.bzl"), defs),
        ] {
            std::fs::create_dir_all(path.parent().unwrap()).unwrap();
            std::fs::write(path, text).unwrap();
        }
        for name in ["dep+", "twin+"] {
            std::os::unix::fs::symlink(&dependency, external.join(name)).unwrap();
        }
        let installed = external.join("dep+/defs.bzl");
        let (sender, receiver) = crossbeam_channel::unbounded();
        let required = std::slice::from_ref(&source);
        let loader = |labels: &[&str], sources: &[std::path::PathBuf]| {
            DefaultFileLoader::new(
                Arc::new(TestBazelClient::default()),
                workspace.clone(),
                None,
                external.clone(),
                sender.clone(),
                false,
            )
            .with_bazel_load_context(labels.iter().copied().map(str::to_owned).collect(), sources)
        };
        let missing = loader(&["@@lookalike+//:defs.bzl"], required)
            .err()
            .unwrap();
        assert!(missing.to_string().contains("was not loaded"));
        let ambiguous = loader(&["@@dep+//:defs.bzl", "@@twin+//:defs.bzl"], required)
            .err()
            .unwrap();
        assert!(ambiguous.to_string().contains("ambiguous"));

        let info = || starpls_bazel::client::BazelInfo {
            output_base: workspace.join("output"),
            workspace: workspace.clone(),
            ..Default::default()
        };
        let options = CheckCommand {
            audit_loads: true,
            ..Default::default()
        };
        let twins = [installed.clone(), external.join("twin+/defs.bzl")];
        let explicit = loader(&["@@dep+//:defs.bzl", "@@twin+//:defs.bzl"], &twins).unwrap();
        let (analysis, explicit) = options
            .prepare_analysis(explicit, &info(), Default::default())
            .unwrap();
        let paths = twins
            .iter()
            .map(|path| path.to_str().unwrap().to_owned())
            .collect();
        let checked = Checker::new(
            analysis,
            info(),
            paths,
            &[],
            explicit,
            receiver.clone(),
            &options,
        )
        .unwrap();
        assert_eq!(checked.files.len(), 2);
        let snapshot = checked.analysis.snapshot();
        for file in checked.files {
            assert!(twins.contains(&snapshot.path(file).to_owned()));
        }
        let (analysis, loader) = options
            .prepare_analysis(
                loader(&["@@dep+//:defs.bzl"], required).unwrap(),
                &info(),
                Default::default(),
            )
            .unwrap();
        let paths = [&caller, &source, &installed, &twins[1]]
            .map(|path| path.to_str().unwrap().to_owned())
            .into();
        let mut checker =
            Checker::new(analysis, info(), paths, &[], loader, receiver, &options).unwrap();
        assert_eq!(checker.files.len(), 3);
        let report = root.join("coverage.json");
        let mut diagnostics = Vec::new();
        assert_eq!(
            checker
                .report_diagnostics_to(Some(&report), &mut diagnostics, &mut Vec::new())
                .unwrap(),
            ExitCode::SUCCESS,
            "{}",
            String::from_utf8_lossy(&diagnostics)
        );
        let coverage: serde_json::Value =
            serde_json::from_slice(&std::fs::read(report).unwrap()).unwrap();
        assert_eq!(
            coverage["bazel_load_context"],
            serde_json::json!({(source.to_str().unwrap()): installed})
        );
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn bazel_load_context_requires_both_inputs() {
        let command = <CheckCommand as clap::Args>::augment_args(clap::Command::new("check"));
        assert!(command
            .clone()
            .try_get_matches_from(["check", "--bazel-load-context", "//:seed"])
            .is_err());
        assert!(command
            .clone()
            .try_get_matches_from(["check", "--require-bazel-load-context", "defs.bzl"])
            .is_err());
        assert!(command
            .try_get_matches_from([
                "check",
                "--bazel-load-context",
                "//:seed",
                "--require-bazel-load-context",
                "defs.bzl",
            ])
            .is_ok());
    }

    #[test]
    fn host_builtin_contract_is_checked_with_workspace_rules() {
        for excluded in [false, true] {
            let mut checker = local_checker_with_options(
                &format!("checker-host-builtins-{excluded}"),
                &[
                    (
                        "sty.toml",
                        "[bazel]\nbuiltins = 'host.bzli'\n[rules]\nmissing-type-argument = 'error'\n",
                    ),
                    (
                        "host.bzli",
                        "class _RepositoryContext(Protocol):\n    def copy(self, source: list) -> None: ...\nbuiltins: dict[{\"repository_ctx\": _RepositoryContext}]\n",
                    ),
                    (
                        "rule.bzl",
                        "def implementation(ctx: repository_ctx) -> None:\n    ctx.copy([])\n",
                    ),
                ],
                CheckCommand {
                    paths: vec!["rule.bzl".into()],
                    ignore_patterns: excluded.then(|| "host.bzli".into()).into_iter().collect(),
                    output_format: super::OutputFormat::JsonLines,
                    ..Default::default()
                },
            );
            let root = checker.bazel_info.workspace.clone();
            let report_path = root.join("coverage.json");
            let mut diagnostics = Vec::new();
            let result = checker.report_diagnostics_to(
                Some(&report_path),
                &mut diagnostics,
                &mut Vec::new(),
            );
            assert_eq!(result.ok(), (!excluded).then_some(ExitCode::FAILURE));
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
            assert_eq!(report["complete"], !excluded, "{report}");
            assert_eq!(report["diagnostics"]["errors"], usize::from(!excluded));
            for key in ["selected_files", "checked_files"] {
                let paths: std::collections::BTreeSet<_> = report[key]
                    .as_array()
                    .unwrap()
                    .iter()
                    .map(|entry| std::path::PathBuf::from(entry["path"].as_str().unwrap()))
                    .collect();
                assert!(paths.contains(&root.join("rule.bzl")), "{report}");
                assert_eq!(paths.contains(&root.join("host.bzli")), !excluded);
            }
            if excluded {
                assert!(report["input_errors"][0]["message"]
                    .as_str()
                    .unwrap()
                    .contains("configured Bazel builtins are excluded"));
            } else {
                let diagnostic: serde_json::Value = serde_json::from_slice(&diagnostics).unwrap();
                assert_eq!(diagnostic["name"], "missing-type-argument");
                assert!(diagnostic["filename"]
                    .as_str()
                    .unwrap()
                    .ends_with("host.bzli"));
            }
            std::fs::remove_dir_all(root).unwrap();
        }
    }

    #[test]
    fn interface_sources_complete_selection_and_reject_exclusions() {
        let sources = [
            (
                "sty.toml",
                "[type-interfaces]\n'bad.bzl'='shared.bzli'\n'good.bzl'='shared.bzli'\n[[stub-packages]]\nmanifest='stubs.toml'\n",
            ),
            ("bad.bzl", "def value(): return 'bad'\n"),
            ("good.bzl", "def value(): return 1\n"),
            ("shared.bzli", "def value() -> int: ...\n"),
            ("packaged.bzl", "def value(): return 2\n"),
            ("packaged.bzli", "def value() -> int: ...\n"),
            (
                "stubs.toml",
                "format-version=1\n[source]\nrepository='@@'\nmodule='local'\nversions=['1']\n[files]\n'packaged.bzl'='packaged.bzli'\n",
            ),
            ("extra.bzl", "value = 3\n"),
            ("files.txt", "extra.bzl\ngood.bzl\n"),
        ];
        for (name, selection, exclude_bad) in [
            ("ordinary", None, false),
            ("local", Some("--check-local-interface-sources"), false),
            ("all", Some("--check-interface-sources"), false),
            ("excluded", Some("--check-local-interface-sources"), true),
        ] {
            let mut args = vec!["check", "--files-from", "files.txt"];
            if let Some(selection) = selection {
                args.push(selection);
            }
            if exclude_bad {
                args.extend(["--ignore_pattern", "bad.bzl"]);
            }
            let matches = <CheckCommand as clap::Args>::augment_args(clap::Command::new("check"))
                .try_get_matches_from(args)
                .unwrap();
            let options =
                <CheckCommand as clap::FromArgMatches>::from_arg_matches(&matches).unwrap();
            let mut checker = local_checker_with_options(
                &format!("checker-local-interfaces-{name}"),
                &sources,
                options,
            );
            let root = checker.bazel_info.workspace.clone();
            let report_path = root.join("coverage.json");
            let result =
                checker.report_diagnostics_to(Some(&report_path), &mut Vec::new(), &mut Vec::new());
            let expected = (!exclude_bad).then_some(if selection.is_some() {
                ExitCode::FAILURE
            } else {
                ExitCode::SUCCESS
            });
            assert_eq!(result.ok(), expected, "{name}");
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
            let mut expected = vec!["shared.bzli", "packaged.bzli", "extra.bzl", "good.bzl"];
            if selection.is_some() {
                expected.push("packaged.bzl");
                if !exclude_bad {
                    expected.push("bad.bzl");
                }
            }
            let expected: std::collections::BTreeSet<_> =
                expected.iter().map(|path| root.join(path)).collect();
            for key in ["selected_files", "checked_files"] {
                let files = report[key].as_array().unwrap();
                let actual: std::collections::BTreeSet<_> = files
                    .iter()
                    .map(|file| std::path::PathBuf::from(file["path"].as_str().unwrap()))
                    .collect();
                assert_eq!(actual, expected, "{name}: {report}");
                assert_eq!(files.len(), expected.len(), "duplicate selection: {report}");
            }
            if let Some(selection) = selection {
                let reported = &report["checked_interface_sources"];
                assert_eq!(
                    reported["mode"],
                    if selection == "--check-interface-sources" {
                        "all"
                    } else {
                        "local"
                    }
                );
                let actual: std::collections::BTreeSet<_> = reported["files"]
                    .as_array()
                    .unwrap()
                    .iter()
                    .map(|file| std::path::PathBuf::from(file["path"].as_str().unwrap()))
                    .collect();
                let mut expected = std::collections::BTreeSet::from([
                    root.join("good.bzl"),
                    root.join("packaged.bzl"),
                ]);
                if !exclude_bad {
                    expected.insert(root.join("bad.bzl"));
                }
                assert_eq!(actual, expected, "{name}: {report}");
            } else {
                assert!(
                    report.get("checked_interface_sources").is_none(),
                    "{report}"
                );
            }
            if name == "all" {
                let partial = checker
                    .coverage_report(
                        &checker.analysis.snapshot(),
                        &super::LoadGraph::default(),
                        &Default::default(),
                        Default::default(),
                    )
                    .unwrap();
                assert!(!partial.complete);
                assert!(partial.checked_interface_sources.unwrap().files.is_empty());
            }
            assert_eq!(report["complete"], !exclude_bad, "{report}");
            assert_eq!(
                report["diagnostics"]["errors"],
                usize::from(selection.is_some() && !exclude_bad),
                "{report}"
            );
            assert_eq!(
                report["input_errors"].as_array().unwrap().len(),
                usize::from(exclude_bad)
            );
            if exclude_bad {
                assert_eq!(
                    report["input_errors"][0]["path"],
                    root.join("bad.bzl").to_str().unwrap()
                );
                assert_eq!(
                    report["excluded_inputs"][root.join("bad.bzl").to_str().unwrap()],
                    "ignored"
                );
            }
            std::fs::remove_dir_all(root).unwrap();
        }
    }

    #[test]
    fn interface_sources_require_configured_declarations() {
        use clap::Parser;

        for (name, flag, ignored, expected) in [
            (
                "visible",
                "--check-interface-sources",
                false,
                Some(ExitCode::FAILURE),
            ),
            ("ignored", "--check-interface-sources", true, None),
            (
                "local",
                "--check-local-interface-sources",
                true,
                Some(ExitCode::SUCCESS),
            ),
        ] {
            let mut args = vec!["sty", "check", flag, "--output-format", "json-lines"];
            if ignored {
                args.extend(["--ignore_pattern", "contract.bzli"]);
            }
            let Some(crate::Commands::Check(options)) =
                crate::Cli::try_parse_from(args).unwrap().command
            else {
                panic!("expected check command");
            };
            let mut checker = local_checker_with_options(
                &format!("checker-interface-declarations-{name}"),
                &[
                    (
                        "sty.toml",
                        "[type-interfaces]\n'BUILD.bazel'='contract.bzli'\n",
                    ),
                    ("BUILD.bazel", "existing = 1\n"),
                    ("contract.bzli", "missing: int\n"),
                ],
                *options,
            );
            let root = checker.bazel_info.workspace.clone();
            let report_path = root.join("coverage.json");
            let mut diagnostics = Vec::new();
            let result = checker.report_diagnostics_to(
                Some(&report_path),
                &mut diagnostics,
                &mut Vec::new(),
            );
            assert_eq!(result.ok(), expected, "{name}");
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
            assert_eq!(report["complete"], expected.is_some(), "{report}");
            assert_eq!(
                report["diagnostics"]["errors"],
                usize::from(!ignored),
                "{report}"
            );
            assert_eq!(
                report["input_errors"].as_array().unwrap().len(),
                usize::from(expected.is_none()),
                "{report}"
            );
            if !ignored {
                let diagnostic: serde_json::Value = serde_json::from_slice(&diagnostics).unwrap();
                assert_eq!(diagnostic["name"], "invalid-build-annotation");
                assert_eq!(
                    diagnostic["filename"],
                    root.join("contract.bzli").to_str().unwrap()
                );
            } else if expected.is_none() {
                assert_eq!(
                    report["input_errors"][0]["path"],
                    root.join("contract.bzli").to_str().unwrap()
                );
            }
            std::fs::remove_dir_all(root).unwrap();
        }
    }

    #[test]
    fn checked_overload_interfaces_select_body_diagnostics() {
        let contract = "@overload\ndef choose(*, text: Literal[True]) -> str: ...\n@overload\ndef choose(*, text: Literal[False]) -> int: ...\ndef choose(*, text: bool) -> str | int: ...\n";
        for (name, body, selected, local_sources, all_sources, expected) in [
            (
                "selected-source",
                "def choose(*, text):\n    if text:\n        return 42\n    return 42\n",
                vec!["defs.bzl"],
                false,
                false,
                "invalid-explicit-return",
            ),
            (
                "local-interface-sources",
                "def choose(*, text):\n    if text:\n        return 42\n    return 42\n",
                vec!["defs.bzli", "caller.bzl"],
                true,
                false,
                "invalid-explicit-return",
            ),
            (
                "all-interface-sources",
                "def choose(*, text):\n    if text:\n        return 42\n    return 42\n",
                vec!["defs.bzli", "caller.bzl"],
                false,
                true,
                "invalid-explicit-return",
            ),
            (
                "unsupported-source-domain",
                "def choose(*, text):\n    for value in ['value']:\n        if text:\n            return value\n    return 42\n",
                vec!["caller.bzl"],
                true,
                false,
                "unverified-overload",
            ),
        ] {
            let mut checker = local_checker_with_options(
                &format!("checked-overload-{name}"),
                &[
                    ("defs.bzl", body),
                    ("defs.bzli", contract),
                    ("caller.bzl", "load(':defs.bzl', 'choose')\ntext: str = choose(text=True)\nnumber: int = choose(text=False)\n"),
                ],
                CheckCommand {
                    paths: selected.into_iter().map(str::to_owned).collect(),
                    check_local_interface_sources: local_sources,
                    check_interface_sources: all_sources,
                    ..Default::default()
                },
            );
            let report_path = checker.bazel_info.workspace.join("coverage.json");
            assert_eq!(
                checker.report_diagnostics_to(Some(&report_path), &mut Vec::new(), &mut Vec::new()).unwrap(),
                ExitCode::FAILURE,
                "{name}",
            );
            let result = checker.check_files().unwrap();
            let snapshot = checker.analysis.snapshot();
            let diagnostics: Vec<_> = result.diagnostics.iter().flat_map(|(file, diagnostics)| {
                let basename = snapshot.path(*file).file_name().unwrap().to_str().unwrap();
                diagnostics.iter().map(move |diagnostic| (basename, diagnostic.id().as_str()))
            }).collect();
            assert_eq!(diagnostics, [("defs.bzl", expected)], "{name}");
            std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
        }
    }

    #[test]
    fn adjacent_interface_checks_callers_and_selected_implementations() {
        for (name, selected, config, expected) in [
            (
                "caller",
                vec!["caller.bzl"],
                "",
                vec![("caller.bzl", "invalid-argument-type")],
            ),
            (
                "implementation",
                vec!["defs.bzl"],
                "",
                vec![("defs.bzl", "invalid-explicit-return")],
            ),
            (
                "module",
                vec!["MODULE.bazel"],
                "",
                vec![("MODULE.bazel", "invalid-assignment")],
            ),
            (
                "module-fragment",
                vec!["deps.MODULE.bazel"],
                "",
                vec![("deps.MODULE.bazel", "invalid-assignment")],
            ),
            (
                "module-override",
                vec!["MODULE.bazel", "deps.MODULE.bazel"],
                "[type-interfaces]\n'MODULE.bazel'='binding.bzli'\n'deps.MODULE.bazel'='binding.bzli'\n",
                vec![],
            ),
            (
                "override",
                vec!["caller.bzl", "defs.bzl"],
                "[type-interfaces]\n'defs.bzl'='override.bzli'\n",
                vec![],
            ),
        ] {
            let mut checker = local_checker_with_options(
                &format!("adjacent-interface-{name}"),
                &[
                    ("sty.toml", config),
                    ("MODULE.bazel", "_VERSION = 42\nversion = _VERSION\n"),
                    ("MODULE.bzli", "_VERSION: str\n"),
                    ("deps.MODULE.bazel", "_VERSION = 42\nversion = _VERSION\n"),
                    ("deps.MODULE.bzli", "_VERSION: str\n"),
                    ("binding.bzli", "_VERSION: int\n"),
                    ("defs.bzl", "def f(x): return 'string'\ndef typed(value):\n    # type: (_Item) -> _Item\n    return value\n"),
                    ("defs.bzli", "type _Item = int\ndef f(x: int) -> int: ...\n"),
                    ("override.bzli", "type _Item = str\ndef f(x: string) -> string: ...\n"),
                    (
                        "caller.bzl",
                        "load(':defs.bzl', 'f')\nresult = f('string')\n",
                    ),
                ],
                CheckCommand {
                    paths: selected.into_iter().map(str::to_owned).collect(),
                    ..Default::default()
                },
            );
            let result = checker.check_files().unwrap();
            let snapshot = checker.analysis.snapshot();
            let diagnostics: Vec<_> = result
                .diagnostics
                .iter()
                .flat_map(|(file, diagnostics)| {
                    let basename = snapshot.path(*file).file_name().unwrap().to_str().unwrap();
                    diagnostics
                        .iter()
                        .map(move |diagnostic| (basename, diagnostic.id().as_str()))
                })
                .collect();
            assert_eq!(diagnostics, expected, "{name}");
            std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
        }
    }

    #[test]
    fn adjacent_interface_shares_the_source_provider_with_its_callers() {
        let mut checker = local_checker_with_options(
            "adjacent-provider",
            &[
                (
                    "defs.bzl",
                    "Info = provider(fields = ['count'])\ninvalid = Info(count = 'bad')\n",
                ),
                (
                    "defs.bzli",
                    "def Info(*, count: int) -> record[{'count': int}]: ...\n",
                ),
                (
                    "caller.bzl",
                    "load(':defs.bzl', 'Info')\nvalue = Info(count = 'bad')\n",
                ),
            ],
            CheckCommand {
                paths: ["defs.bzl", "caller.bzl", "defs.bzli"]
                    .map(str::to_owned)
                    .into(),
                ..Default::default()
            },
        );
        let checked = checker.check_files().unwrap();
        let snapshot = checker.analysis.snapshot();
        for (file, diagnostics) in &checked.diagnostics {
            let path = snapshot.path(*file);
            let expected = if path.extension().unwrap() == "bzli" {
                vec![]
            } else {
                vec!["invalid-argument-type"]
            };
            let ids: Vec<_> = diagnostics
                .iter()
                .map(|diagnostic| diagnostic.id().as_str())
                .collect();
            assert_eq!(ids, expected, "{}", path.display());
        }
        std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
    }

    #[test]
    fn adjacent_interface_local_batch_selects_only_owned_pairs() {
        let sources = [
            ("MODULE.bazel", "_REPOS = [42]\nrepos = _REPOS\n"),
            ("MODULE.bzli", "_REPOS: list[str]\n"),
            (
                "pkg/deps.MODULE.bazel",
                "_VERSION = 42\nversion = _VERSION\n",
            ),
            ("pkg/deps.MODULE.bzli", "_VERSION: str\n"),
            ("orphan.MODULE.bzli", "_VALUE: int\n"),
            ("only.bzl", "value = True\n"),
            ("pkg/unreferenced.bzl", "def f(): return 'bad'\n"),
            ("pkg/unreferenced.bzli", "def f() -> int: ...\n"),
            ("pkg/BUILD.bazel", "_ROWS = [{'name': 42}]\nrows = _ROWS\n"),
            ("pkg/BUILD.bzl/marker.txt", ""),
            (
                "pkg/BUILD.bzli",
                "type _Row = dict[{'name': str}]\n_ROWS: list[_Row]\n",
            ),
            ("types.bzli", "type Number = int\n"),
            ("orphan/BUILD.bzli", "_VALUE: int\n"),
            ("nested/MODULE.bazel", ""),
            ("nested/hidden.bzl", "def f(): return 'bad'\n"),
            ("nested/hidden.bzli", "def f() -> int: ...\n"),
            ("files.txt", "only.bzl\n"),
        ];
        for (case, audit, inventory, expected) in [
            ("ordinary", false, true, vec!["only.bzl"]),
            (
                "batch",
                true,
                false,
                vec![
                    "MODULE.bazel",
                    "MODULE.bzli",
                    "pkg/BUILD.bazel",
                    "pkg/BUILD.bzli",
                    "pkg/deps.MODULE.bazel",
                    "pkg/deps.MODULE.bzli",
                    "pkg/unreferenced.bzl",
                    "pkg/unreferenced.bzli",
                ],
            ),
            (
                "batch-extra",
                true,
                true,
                vec![
                    "MODULE.bazel",
                    "MODULE.bzli",
                    "only.bzl",
                    "pkg/BUILD.bazel",
                    "pkg/BUILD.bzli",
                    "pkg/deps.MODULE.bazel",
                    "pkg/deps.MODULE.bzli",
                    "pkg/unreferenced.bzl",
                    "pkg/unreferenced.bzli",
                ],
            ),
        ] {
            let mut checker = local_checker_with_options(
                &format!("adjacent-interface-selection-{case}"),
                &sources,
                CheckCommand {
                    files_from: inventory.then(|| "files.txt".into()),
                    check_local_interface_sources: audit,
                    ..Default::default()
                },
            );
            let root = checker.bazel_info.workspace.clone();
            let report = root.join("coverage.json");
            let mut output = Vec::new();
            let status = checker
                .report_diagnostics_to(Some(&report), &mut output, &mut Vec::new())
                .unwrap();
            assert_eq!(
                status,
                if audit {
                    ExitCode::FAILURE
                } else {
                    ExitCode::SUCCESS
                },
                "{case}"
            );
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report).unwrap()).unwrap();
            let mut checked: Vec<_> = report["checked_files"]
                .as_array()
                .unwrap()
                .iter()
                .map(|file| {
                    std::path::Path::new(file["path"].as_str().unwrap())
                        .strip_prefix(&root)
                        .unwrap()
                        .to_str()
                        .unwrap()
                })
                .collect();
            checked.sort();
            assert_eq!(checked, expected, "{case}");
            if audit {
                let output = String::from_utf8(output).unwrap();
                assert!(
                    output.contains("key \"name\" with declared type `str`"),
                    "{output}"
                );
                let mut paired: Vec<_> = report["checked_interface_sources"]["files"]
                    .as_array()
                    .unwrap()
                    .iter()
                    .map(|file| {
                        std::path::Path::new(file["path"].as_str().unwrap())
                            .strip_prefix(&root)
                            .unwrap()
                    })
                    .collect();
                paired.sort();
                assert_eq!(
                    paired,
                    [
                        std::path::Path::new("MODULE.bazel"),
                        std::path::Path::new("pkg/BUILD.bazel"),
                        std::path::Path::new("pkg/deps.MODULE.bazel"),
                        std::path::Path::new("pkg/unreferenced.bzl")
                    ]
                );
            }
            std::fs::remove_dir_all(root).unwrap();
        }
    }

    #[test]
    fn adjacent_interface_keeps_the_original_provider_through_reexports() {
        let caller = concat!(
            "load(':owner.bzl', Direct = 'Info')\n",
            "load(':public.bzl', 'Value', Alias = 'Info')\n",
            "def reexport(info: Direct) -> Alias: return info\n",
            "def declared_value() -> int: return Value\n",
            "good = Alias(count='ok')\nbad = Alias(count=1)\n",
        );
        for (case, facade) in [
            (
                "declaration",
                "def Info(*, count: int) -> record[{'count': int}]: ...\n",
            ),
            ("owner-import", "load(':owner.bzl', 'Info')\n"),
            ("other-import", "load(':other.bzl', Info='Other')\n"),
            (
                "other-assignment",
                "load(':other.bzl', _Other='Other')\nInfo = _Other\n",
            ),
        ] {
            let facade = format!("{facade}Value: int\n");
            let mut checker = local_checker_with_options(
                &format!("adjacent-provider-import-{case}"),
                &[
                    ("owner.bzl", "Info = provider(fields = ['count'])\ndef make() -> str: return 'source'\nValue = make()\n"),
                    (
                        "owner.bzli",
                        "def Info(*, count: str) -> record[{'count': str}]: ...\n",
                    ),
                    (
                        "public.bzl",
                        "load(':owner.bzl', _Info = 'Info', _Value = 'Value')\nInfo = _Info\nValue = _Value\n",
                    ),
                    ("public.bzli", &facade),
                    ("other.bzl", "Other = provider(fields = ['count'])\n"),
                    (
                        "other.bzli",
                        "def Other(*, count: int) -> record[{'count': int}]: ...\n",
                    ),
                    ("caller.bzl", caller),
                ],
                CheckCommand {
                    paths: vec!["caller.bzl".into()],
                    ..Default::default()
                },
            );
            let checked = checker.check_files().unwrap();
            let diagnostics: Vec<_> = checked
                .diagnostics
                .iter()
                .flat_map(|(_, entries)| entries)
                .collect();
            let [diagnostic] = diagnostics.as_slice() else {
                panic!("{diagnostics:?}")
            };
            assert_eq!(diagnostic.id().as_str(), "invalid-argument-type");
            let range = diagnostic.primary_span().unwrap().range().unwrap();
            assert_eq!(&caller[range], "count=1", "{diagnostic:?}");
            std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
        }
    }

    #[test]
    fn adjacent_interface_audit_reports_an_excluded_declaration() {
        let checker = local_checker_with_options(
            "adjacent-interface-exclusion",
            &[
                ("defs.bzl", "def f(): return 1\n"),
                ("defs.bzli", "def f() -> int: ...\n"),
            ],
            CheckCommand {
                paths: vec!["defs.bzl".into()],
                check_interface_sources: true,
                ignore_patterns: vec!["defs.bzli".into()],
                ..Default::default()
            },
        );
        let [error] = checker.input_errors.as_slice() else {
            panic!(
                "expected one input error, got {}",
                checker.input_errors.len()
            )
        };
        assert_eq!(error.path, checker.bazel_info.workspace.join("defs.bzli"));
        assert!(error.message.contains("excluded"));
        std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
    }

    #[test]
    fn adjacent_interface_reexport_cannot_retype_a_foreign_provider() {
        for registered in [false, true] {
            let config = if registered {
                "[type-interfaces]\n'public.bzl'='public.bzli'\n"
            } else {
                ""
            };
            let mut checker = local_checker_with_options(
                &format!("adjacent-provider-reexport-{registered}"),
                &[
                    ("sty.toml", config),
                    (
                        "owner.bzl",
                        "Info = provider(fields = ['count'])\nvalue = Info(count = 'bad')\n",
                    ),
                    (
                        "public.bzl",
                        "load(':owner.bzl', _Info = 'Info')\nInfo = _Info\n",
                    ),
                    (
                        "public.bzli",
                        "def Info(*, count: int) -> record[{'count': int}]: ...\n",
                    ),
                ],
                CheckCommand {
                    paths: ["public.bzli", "owner.bzl"].map(str::to_owned).into(),
                    ..Default::default()
                },
            );
            let result = checker.check_files().unwrap();
            let snapshot = checker.analysis.snapshot();
            let diagnostics: Vec<_> = result
                .diagnostics
                .iter()
                .flat_map(|(file, diagnostics)| {
                    let name = snapshot.path(*file).file_name().unwrap().to_str().unwrap();
                    diagnostics
                        .iter()
                        .map(move |d| (name, d.id().as_str(), d.concise_message().to_string()))
                })
                .collect();
            if registered {
                assert_eq!(diagnostics.len(), 1, "{diagnostics:?}");
                assert_eq!(
                    (diagnostics[0].0, diagnostics[0].1),
                    ("owner.bzl", "invalid-argument-type")
                );
            } else {
                assert_eq!(diagnostics.len(), 1, "{diagnostics:?}");
                assert_eq!(
                    (diagnostics[0].0, diagnostics[0].1),
                    ("public.bzli", "invalid-provider-interface")
                );
                assert!(
                    diagnostics[0].2.contains("owner.bzl")
                        && diagnostics[0].2.contains("explicitly map")
                );
            }
            std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
        }
    }

    #[test]
    fn local_interface_sources_allow_mappings_without_paths() {
        let mut checker = local_checker_with_options(
            "checker-local-interfaces-only",
            &[
                (
                    "sty.toml",
                    "[type-interfaces]\n'source.bzl'='source.bzli'\n",
                ),
                ("source.bzl", "def value(): return 1\n"),
                ("source.bzli", "def value() -> int: ...\n"),
            ],
            CheckCommand {
                check_local_interface_sources: true,
                ..Default::default()
            },
        );
        assert_eq!(
            checker
                .report_diagnostics_to(None, &mut Vec::new(), &mut Vec::new())
                .unwrap(),
            ExitCode::SUCCESS
        );
        assert_eq!(checker.files.len(), 2);
        std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
    }

    #[test]
    fn interface_sources_require_an_implementation() {
        for (name, paths, local) in [
            ("empty-local", vec![], true),
            ("declarations-local", vec!["source.bzli".to_owned()], true),
            ("empty-all", vec![], false),
            ("declarations-all", vec!["source.bzli".to_owned()], false),
            ("missing-all", vec!["missing.bzl".to_owned()], false),
        ] {
            let mut checker = local_checker_with_options(
                &format!("checker-local-interfaces-{name}"),
                &[("source.bzli", "def value() -> int: ...\n")],
                CheckCommand {
                    paths,
                    check_local_interface_sources: local,
                    check_interface_sources: !local,
                    ..Default::default()
                },
            );
            let report_path = checker.bazel_info.workspace.join("coverage.json");
            assert!(checker
                .report_diagnostics_to(Some(&report_path), &mut Vec::new(), &mut Vec::new())
                .is_err());
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
            assert_eq!(report["complete"], false, "{report}");
            assert_eq!(report["diagnostics"]["errors"], 0, "{report}");
            assert_eq!(report["input_errors"].as_array().unwrap().len(), 1);
            std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
        }
    }

    #[test]
    fn interface_sources_require_a_paired_source_with_other_inputs() {
        for overlay in [false, true] {
            let name = format!("checker-interface-unpaired-{overlay}");
            let source = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
                .join(&name)
                .join("source.bzl");
            let mut options = CheckCommand {
                check_interface_sources: true,
                ..Default::default()
            };
            if overlay {
                options.source_overlay.push(super::SourceOverlay {
                    logical: source.clone(),
                    physical: source.clone(),
                });
            } else {
                options.paths.push("source.bzl".to_owned());
            }
            let mut checker =
                local_checker_with_options(&name, &[("source.bzl", "value = 1\n")], options);
            let report_path = checker.bazel_info.workspace.join("coverage.json");
            assert!(checker
                .report_diagnostics_to(Some(&report_path), &mut Vec::new(), &mut Vec::new())
                .is_err());
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
            assert_eq!(report["complete"], false, "{report}");
            assert_eq!(report["input_errors"].as_array().unwrap().len(), 1);
            assert_eq!(
                report["input_errors"][0]["message"],
                "no configured interface implementation sources were selected; configure a type interface"
            );
            for key in ["selected_files", "checked_files"] {
                let files = report[key].as_array().unwrap();
                assert_eq!(files.len(), 1);
                assert_eq!(files[0]["path"], source.to_str().unwrap());
            }
            std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
        }
    }

    #[test]
    fn local_interface_sources_reject_nested_repository_ownership() {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
            .join("checker-local-interfaces-nested");
        let workspace = root.join("workspace");
        std::fs::create_dir_all(workspace.join("nested")).unwrap();
        std::fs::write(workspace.join("nested/MODULE.bazel"), "").unwrap();
        std::fs::write(
            workspace.join("nested/source.bzl"),
            "def value(): return 'bad'\n",
        )
        .unwrap();
        std::fs::write(workspace.join("source.bzli"), "def value() -> int: ...\n").unwrap();
        std::fs::write(
            workspace.join("sty.toml"),
            "[type-interfaces]\n'nested/source.bzl'='source.bzli'\n",
        )
        .unwrap();
        let (sender, receiver) = crossbeam_channel::unbounded();
        let loader = DefaultFileLoader::new(
            Arc::new(TestBazelClient::default()),
            workspace.clone(),
            None,
            root.join("external"),
            sender,
            false,
        );
        assert!(loader.has_bazel_context());
        let info = starpls_bazel::client::BazelInfo {
            workspace: workspace.clone(),
            ..Default::default()
        };
        let options = CheckCommand {
            check_local_interface_sources: true,
            ..Default::default()
        };
        let (analysis, loader) = options
            .prepare_analysis(loader, &info, Default::default())
            .unwrap();
        // Installed mappings use the outer repository context; that context
        // alone cannot establish ownership across a nested workspace boundary.
        assert_eq!(
            loader
                .repository_for_path(&workspace.join("nested/source.bzl"))
                .unwrap(),
            Some(loader.main_repository())
        );
        let mut checker =
            Checker::new(analysis, info, Vec::new(), &[], loader, receiver, &options).unwrap();
        let report_path = root.join("coverage.json");
        assert!(checker
            .report_diagnostics_to(Some(&report_path), &mut Vec::new(), &mut Vec::new())
            .is_err());
        let report: serde_json::Value =
            serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
        assert_eq!(report["complete"], false, "{report}");
        assert_eq!(report["diagnostics"]["errors"], 0, "{report}");
        assert_eq!(report["input_errors"].as_array().unwrap().len(), 1);
        assert!(report["input_errors"][0]["message"]
            .as_str()
            .unwrap()
            .contains("nested repository"));
        assert_eq!(report["selected_files"].as_array().unwrap().len(), 1);
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    #[cfg(unix)]
    fn local_interface_sources_check_symlink_ownership() {
        for nested in [false, true] {
            let name = format!("checker-local-interfaces-symlink-{nested}");
            let root =
                std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap()).join(&name);
            std::fs::create_dir_all(root.join("backing")).unwrap();
            std::fs::write(root.join("backing/source.bzl"), "def value(): return 1\n").unwrap();
            if nested {
                std::fs::write(root.join("backing/MODULE.bazel"), "").unwrap();
            }
            std::os::unix::fs::symlink(root.join("backing/source.bzl"), root.join("source.bzl"))
                .unwrap();
            let mut checker = local_checker_with_options(
                &name,
                &[
                    (
                        "sty.toml",
                        "[type-interfaces]\n'source.bzl'='source.bzli'\n",
                    ),
                    ("source.bzli", "def value() -> int: ...\n"),
                ],
                CheckCommand {
                    check_local_interface_sources: true,
                    ..Default::default()
                },
            );
            let report_path = root.join("coverage.json");
            let result =
                checker.report_diagnostics_to(Some(&report_path), &mut Vec::new(), &mut Vec::new());
            assert_eq!(result.ok(), (!nested).then_some(ExitCode::SUCCESS));
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
            assert_eq!(report["complete"], !nested, "{report}");
            assert_eq!(report["diagnostics"]["errors"], 0, "{report}");
            assert_eq!(
                report["input_errors"].as_array().unwrap().len(),
                usize::from(nested)
            );
            assert_eq!(
                report["checked_files"].as_array().unwrap().len(),
                if nested { 1 } else { 2 }
            );
            std::fs::remove_dir_all(root).unwrap();
        }
    }

    #[test]
    fn config_overrides_preserve_project_interfaces_and_invocation_scope() {
        let config = "[[stub-packages]]\nmanifest = 'stubs.toml'\n[type-interfaces]\n'source.bzl' = 'source.bzli'\n[rules]\nmissing-type-argument = 'error'\n[analysis]\nstrict-generic-narrowing = false\nrequire-valid-suppressions = false\n";
        let sources = [
            ("sty.toml", config),
            (
                "source.bzl",
                concat!(
                    "def convert(value): return value + 1\ndef unchecked(value: list): return value\ndef inspect(value: object) -> None:\n    if type(value) == 'list':\n        value.append(42)\nvalid = 1  # ty: ignore[division-by-zero, unused-ignore-comment]\nmissing = missing_name  # type: ignore\n",
                    "original = {'marker': None}\nalias = original\nalias['marker'] = 1\n",
                ),
            ),
            ("source.bzli", "def convert(value: str) -> str: ...\n"),
            ("packaged.bzl", "def value(): return 'bad'\n"),
            ("packaged.bzli", "def value() -> int: ...\n"),
            (
                "stubs.toml",
                "format-version = 1\n[source]\nrepository = '@@'\nmodule = 'local'\nversions = ['1']\n[files]\n'packaged.bzl' = 'packaged.bzli'\n",
            ),
        ];
        for (
            index,
            (name, overrides, strict, require_suppressions, precise_singletons, missing_severity),
        ) in [
            ("project", vec![], false, false, false, "error"),
            (
                "ordered",
                vec![
                    "analysis.strict-generic-narrowing=true",
                    "analysis.require-valid-suppressions=true",
                    "analysis.widen-singleton-collection-elements=false",
                    "rules.missing-type-argument='ignore'",
                    "rules.missing-type-argument='warn'",
                ],
                true,
                true,
                true,
                "warning",
            ),
            (
                "explicit-false",
                vec![
                    "analysis.strict-generic-narrowing=true",
                    "analysis.strict-generic-narrowing=false",
                    "analysis.require-valid-suppressions=true",
                    "analysis.require-valid-suppressions=false",
                    "analysis.widen-singleton-collection-elements=false",
                    "analysis.widen-singleton-collection-elements=true",
                ],
                false,
                false,
                false,
                "error",
            ),
            // A later invocation reloads the project policy without CLI changes.
            ("project-again", vec![], false, false, false, "error"),
        ]
        .into_iter()
        .enumerate()
        {
            let mut args = vec![
                "check",
                "source.bzl",
                "packaged.bzl",
                "--output-format",
                "json-lines",
            ];
            for value in overrides {
                args.extend(["--config", value]);
            }
            let matches = <CheckCommand as clap::Args>::augment_args(clap::Command::new("check"))
                .try_get_matches_from(args)
                .unwrap();
            let options =
                <CheckCommand as clap::FromArgMatches>::from_arg_matches(&matches).unwrap();
            let mut checker = local_checker_with_options(
                "checker-config-overrides",
                if index == 0 { &sources } else { &[] },
                options,
            );
            let root = checker.bazel_info.workspace.clone();
            assert_eq!(checker.analysis.type_interface_files().len(), 2, "{name}");
            let mut output = Vec::new();
            let mut status = Vec::new();
            assert_eq!(
                checker
                    .report_diagnostics_to(None, &mut output, &mut status)
                    .unwrap(),
                ExitCode::FAILURE
            );
            let output = String::from_utf8(output).unwrap();
            let diagnostics: Vec<serde_json::Value> = output
                .lines()
                .map(|line| serde_json::from_str(line).unwrap())
                .collect();
            let mut actual: Vec<_> = diagnostics
                .iter()
                .map(|diagnostic| {
                    (
                        diagnostic["name"].as_str().unwrap(),
                        diagnostic["severity"].as_str().unwrap(),
                    )
                })
                .collect();
            actual.sort_unstable();
            let mut expected = vec![
                ("invalid-explicit-return", "error"),
                ("missing-type-argument", missing_severity),
                ("unsupported-operator", "error"),
            ];
            if strict {
                expected.push(("invalid-argument-type", "error"));
            }
            if precise_singletons {
                expected.push(("invalid-assignment", "error"));
            }
            if require_suppressions {
                expected.push(("blanket-ignore-comment", "error"));
                expected.push(("unused-ignore-comment", "error"));
            }
            expected.sort_unstable();
            assert_eq!(actual, expected, "{name}: {output}");
            assert_eq!(
                std::fs::read_to_string(root.join("sty.toml")).unwrap(),
                config
            );
        }
    }

    #[test]
    fn file_rule_overrides_resolve_aliases_on_companion_sources() {
        // A Bazel installation can expose the same source at two module paths.
        #[cfg(unix)]
        {
            let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
                .join("file-rule-overrides");
            std::fs::create_dir_all(root.join("nested")).unwrap();
            std::os::unix::fs::symlink("nested/defs.bzl", root.join("defs.bzl")).unwrap();
        }
        // A legacy rule name must configure the canonical lint.
        let config = r#"
[rules]
missing-type-argument = "error"

[[overrides]]
include = ["defs.bzl"]
[overrides.rules]
invalid-explicit-return = "warn"
missing-type-argument = "ignore"

[[overrides]]
include = ["./d*.bzl"]
[overrides.rules]
missing-type-argument = "warn"
"#;
        let source = "def result(): return 'bad'\ndef consume(items: list) -> None: print(items)\n";
        for cli in [false, true] {
            let mut checker = local_checker_with_options(
                "file-rule-overrides",
                &[
                    ("sty.toml", config),
                    ("defs.bzl", source),
                    ("defs.bzli", "def result() -> int: ...\n"),
                    ("nested/defs.bzl", source),
                    ("nested/defs.bzli", "def result() -> int: ...\n"),
                ],
                CheckCommand {
                    paths: vec!["defs.bzl".into(), "nested/defs.bzl".into()],
                    config: cli
                        .then(|| "rules.strict='error'".parse().unwrap())
                        .into_iter()
                        .collect(),
                    output_format: super::OutputFormat::JsonLines,
                    ..Default::default()
                },
            );
            let mut output = Vec::new();
            checker
                .report_diagnostics_to(None, &mut output, &mut Vec::new())
                .unwrap();
            let diagnostics = serde_json::Deserializer::from_slice(&output)
                .into_iter::<serde_json::Value>()
                .collect::<Result<Vec<_>, _>>()
                .unwrap();
            for (path, bad_return, bare_list) in [
                ("defs.bzl", "warning", if cli { "error" } else { "warning" }),
                ("nested/defs.bzl", "error", "error"),
            ] {
                let file = checker.bazel_info.workspace.join(path);
                for (name, expected) in [
                    ("invalid-explicit-return", bad_return),
                    ("missing-type-argument", bare_list),
                ] {
                    let d = diagnostics
                        .iter()
                        .find(|d| d["filename"] == file.to_str().unwrap() && d["name"] == name)
                        .unwrap_or_else(|| panic!("missing {name} in {path}: {diagnostics:?}"));
                    assert_eq!(d["severity"], expected, "{path}: {name}");
                }
            }
        }
    }

    #[test]
    fn config_overrides_reject_invalid_or_non_check_settings() {
        use clap::Parser;

        for (value, expected) in [
            ("", "at least one rules or analysis setting"),
            ("[rules]", "at least one rules or analysis setting"),
            ("[analysis]", "at least one rules or analysis setting"),
            ("rules.unknown-rule='error'", "invalid rule"),
            ("rules.non-static-type='warning'", "invalid level"),
            ("rules.non-static-type=42", "invalid type"),
            ("analysis.strict-generic-narrowing='yes'", "invalid type"),
            ("analysis.unknown=true", "unknown field"),
            ("unknown=true", "support rules and analysis"),
            (
                "type-interfaces.'source.bzl'='source.bzli'",
                "support rules and analysis",
            ),
            ("stub-packages=[]", "support rules and analysis"),
            ("rules =", "TOML parse error"),
        ] {
            let error = match crate::Cli::try_parse_from([
                "sty",
                "check",
                "--config",
                "rules.non-static-type='error'",
                "--config",
                value,
            ]) {
                Ok(_) => panic!("accepted {value:?}"),
                Err(error) => error,
            };
            assert_eq!(error.kind(), clap::error::ErrorKind::ValueValidation);
            assert!(error.to_string().contains(expected), "{value}: {error}");
        }
        let error = match crate::Cli::try_parse_from([
            "sty",
            "server",
            "--config",
            "rules.non-static-type='error'",
        ]) {
            Ok(_) => panic!("server accepted check-only configuration"),
            Err(error) => error,
        };
        assert_eq!(error.kind(), clap::error::ErrorKind::UnknownArgument);
    }

    #[test]
    fn removed_stub_validation_flag_is_rejected() {
        let error = <CheckCommand as clap::Args>::augment_args(clap::Command::new("check"))
            .try_get_matches_from(["check", "--validate-stubs"])
            .unwrap_err();
        assert_eq!(error.kind(), clap::error::ErrorKind::UnknownArgument);
    }

    #[test]
    fn unused_suppressions_fail_the_check() {
        for (kind, suppression) in [
            ("ty", "# ty: ignore[invalid-assignment]"),
            ("type", "# type: ignore"),
            ("type-rule", "# type: ignore[ty:invalid-assignment]"),
        ] {
            for (value, expected_errors) in [("1", 0), ("'valid'", 1)] {
                let mut checker = local_checker_with_options(
                    &format!("checker-suppression-{kind}-{expected_errors}"),
                    &[(
                        "source.bzl",
                        &format!("value: str = {value} {suppression}\n"),
                    )],
                    CheckCommand {
                        paths: vec!["source.bzl".to_owned()],
                        ..Default::default()
                    },
                );
                let report_path = checker.bazel_info.workspace.join("coverage.json");
                let result = checker.report_diagnostics(Some(&report_path));
                assert_eq!(result.unwrap() == ExitCode::FAILURE, expected_errors != 0);
                let report: serde_json::Value =
                    serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
                assert_eq!(report["diagnostics"]["errors"], expected_errors);
                assert_eq!(report["diagnostics"]["warnings"], 0);
            }
        }
    }

    #[test]
    fn invalid_suppressions_fail_the_check() {
        for (kind, suppression) in [
            ("malformed", "# ty: ignore["),
            ("unknown", "# ty: ignore[nonexistent-rule]"),
            ("type-malformed", "# type: ignore[ty:"),
            ("type-unknown", "# type: ignore[ty:nonexistent-rule]"),
        ] {
            let mut checker = local_checker_with_options(
                &format!("checker-suppression-{kind}"),
                &[("source.bzl", &format!("value = 42 {suppression}\n"))],
                CheckCommand {
                    paths: vec!["source.bzl".to_owned()],
                    ..Default::default()
                },
            );
            let report_path = checker.bazel_info.workspace.join("coverage.json");
            assert_eq!(
                checker.report_diagnostics(Some(&report_path)).unwrap(),
                ExitCode::FAILURE
            );
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
            assert_eq!(report["diagnostics"]["errors"], 1);
        }
    }

    fn overlay_checker(
        name: &str,
        overlays: &[(&str, &str, &str)],
    ) -> (Checker, Arc<TestBazelClient>) {
        let client = Arc::new(TestBazelClient::default());
        let checker = overlay_checker_with_client(name, overlays, client.clone());
        (checker, client)
    }

    fn overlay_checker_with_client(
        name: &str,
        overlays: &[(&str, &str, &str)],
        client: Arc<TestBazelClient>,
    ) -> Checker {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap()).join(name);
        let external = root.join("external");
        std::fs::create_dir_all(&external).unwrap();
        let mut options = CheckCommand::default();
        for (logical, physical, contents) in overlays {
            let physical = root.join(physical);
            std::fs::write(&physical, contents).unwrap();
            options.source_overlay.push(super::SourceOverlay {
                logical: external.join(logical),
                physical,
            });
        }
        let (sender, receiver) = crossbeam_channel::unbounded();
        let loader = DefaultFileLoader::new(client, root.clone(), None, external, sender, true);
        let info = starpls_bazel::client::BazelInfo {
            workspace: root,
            ..Default::default()
        };
        let (analysis, loader) = options
            .prepare_analysis(loader, &info, Default::default())
            .unwrap();
        Checker::new(analysis, info, vec![], &[], loader, receiver, &options).unwrap()
    }

    #[test]
    fn source_overlays_check_unfetched_build_files() {
        let (mut checker, client) = overlay_checker(
            "overlay-unfetched-build",
            &[(
                "stubs+/BUILD.bazel",
                "build.txt",
                "print(glob(['*.txt']))\n",
            )],
        );
        assert_eq!(checker.report_diagnostics(None).unwrap(), ExitCode::SUCCESS);
        assert_eq!(checker.files.len(), 1);
        assert!(client.fetch_requests.lock().unwrap().is_empty());
        assert!(!checker
            .bazel_info
            .workspace
            .join("external/stubs+")
            .exists());
    }

    #[test]
    fn source_overlays_pair_adjacent_build_interfaces_without_fetching() {
        let (mut checker, client) = overlay_checker(
            "overlay-build-and-interface",
            &[
                (
                    "stubs+/BUILD.bazel",
                    "build.txt",
                    "_VALUE = 'valid'\nvalue = _VALUE\n",
                ),
                ("stubs+/BUILD.bzli", "interface.txt", "_VALUE: str\n"),
            ],
        );
        assert_eq!(checker.report_diagnostics(None).unwrap(), ExitCode::SUCCESS);
        assert_eq!(checker.files.len(), 2);
        assert!(client.fetch_requests.lock().unwrap().is_empty());
    }

    #[test]
    fn source_overlays_explicit_interfaces_skip_adjacent_repositories() {
        let name = "overlay-explicit-interface";
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap()).join(name);
        let adjacent = root.join("external/stubs+/BUILD.bzli");
        std::fs::create_dir_all(adjacent.parent().unwrap()).unwrap();
        std::fs::write(adjacent, "_VALUE: int\n").unwrap();
        std::fs::write(root.join("explicit.bzli"), "_VALUE: str\n").unwrap();
        std::fs::write(
            root.join("sty.toml"),
            "[type-interfaces]\n\"external/stubs+/BUILD.bazel\" = \"explicit.bzli\"\n",
        )
        .unwrap();
        let client = Arc::new(TestBazelClient::default());
        client
            .fetch_failures
            .lock()
            .unwrap()
            .insert("stubs+".to_owned(), "archive unavailable".to_owned());
        let mut checker = overlay_checker_with_client(
            name,
            &[(
                "stubs+/BUILD.bazel",
                "build.txt",
                "_VALUE = 'valid'\nvalue = _VALUE\n",
            )],
            client.clone(),
        );
        assert_eq!(checker.report_diagnostics(None).unwrap(), ExitCode::SUCCESS);
        assert_eq!(checker.files.len(), 2);
        assert!(client.fetch_requests.lock().unwrap().is_empty());
    }

    #[test]
    fn json_lines_preserves_severity_and_logical_overlay_paths() {
        let (mut checker, _) = overlay_checker(
            "json-lines-overlays",
            &[
                ("first+/defs.bzl", "shared.txt", "_unused = 1\nmissing\n"),
                ("second+/defs.bzl", "shared.txt", "_unused = 1\nmissing\n"),
            ],
        );
        checker.output_format = super::OutputFormat::JsonLines;
        let root = checker.bazel_info.workspace.clone();
        let report_path = root.join("coverage.json");
        let mut output = Vec::new();
        let mut errors = Vec::new();
        let result = checker.report_diagnostics_to(Some(&report_path), &mut output, &mut errors);
        assert_eq!(result.unwrap(), ExitCode::FAILURE);
        let output = String::from_utf8(output).unwrap();
        let diagnostics: Vec<serde_json::Value> = output
            .lines()
            .map(|line| serde_json::from_str(line).unwrap())
            .collect();
        assert_eq!(diagnostics.len(), 4, "{output}");
        for repository in ["first+", "second+"] {
            let path = root.join("external").join(repository).join("defs.bzl");
            let selected: Vec<_> = diagnostics
                .iter()
                .filter(|diagnostic| diagnostic["filename"] == path.to_str().unwrap())
                .collect();
            assert_eq!(selected.len(), 2, "{diagnostics:?}");
            for diagnostic in selected {
                let (severity, line) = match diagnostic["name"].as_str().unwrap() {
                    "unresolved-reference" => ("error", 2),
                    "unused-definition" => ("warning", 1),
                    name => panic!("unexpected diagnostic {name}: {diagnostic}"),
                };
                assert_eq!(diagnostic["severity"], severity);
                assert_eq!(
                    diagnostic["location"],
                    serde_json::json!({"row": line, "column": 1})
                );
                assert_eq!(
                    diagnostic["end_location"],
                    serde_json::json!({"row": line, "column": 8})
                );
                assert!(!diagnostic["message"].as_str().unwrap().is_empty());
            }
        }
        let report: serde_json::Value =
            serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
        assert_eq!(report["version"], 2);
        assert_eq!(report["complete"], true);
        assert_eq!(report["workspace"], root.to_str().unwrap());
        assert_eq!(
            report["diagnostics"],
            serde_json::json!({"errors": 2, "warnings": 2, "infos": 0})
        );
        assert_eq!(report["checked_files"].as_array().unwrap().len(), 2);
        for file in report["checked_files"].as_array().unwrap() {
            assert!(diagnostics
                .iter()
                .any(|diagnostic| diagnostic["filename"] == file["path"]));
        }
        let errors = String::from_utf8(errors).unwrap();
        assert!(errors.contains("Checked 2 files"), "{errors}");
        assert!(!errors.contains("failed with"), "{errors}");
        assert!(!output.contains('\u{1b}'), "{output}");
    }

    #[test]
    fn json_lines_keeps_status_and_input_failures_off_stdout() {
        for (case, source, input, expected_warnings, complete) in [
            ("clean", "value = 1\n", "source.bzl", 0, true),
            ("warning", "_unused = 1\n", "source.bzl", 1, true),
            ("missing", "", "missing.bzl", 0, false),
        ] {
            let mut checker = local_checker_with_options(
                &format!("json-lines-status-{case}"),
                &[("source.bzl", source)],
                CheckCommand {
                    paths: vec![input.to_owned()],
                    output_format: super::OutputFormat::JsonLines,
                    ..Default::default()
                },
            );
            let report_path = checker.bazel_info.workspace.join("coverage.json");
            let mut output = Vec::new();
            let mut errors = Vec::new();
            let result =
                checker.report_diagnostics_to(Some(&report_path), &mut output, &mut errors);
            assert_eq!(result.ok(), complete.then_some(ExitCode::SUCCESS), "{case}");
            let output = String::from_utf8(output).unwrap();
            let diagnostics: Vec<serde_json::Value> = output
                .lines()
                .map(|line| serde_json::from_str(line).unwrap())
                .collect();
            assert_eq!(diagnostics.len(), expected_warnings, "{case}: {output}");
            for diagnostic in diagnostics {
                assert_eq!(diagnostic["severity"], "warning");
            }
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
            assert_eq!(report["complete"], complete);
            assert_eq!(
                report["diagnostics"],
                serde_json::json!({"errors": 0, "warnings": expected_warnings, "infos": 0})
            );
            let errors = String::from_utf8(errors).unwrap();
            assert!(errors.contains("Checked "), "{case}: {errors}");
            assert_eq!(errors.contains("Cannot select"), !complete, "{errors}");
            assert_eq!(
                errors.contains("passed with 1 warnings"),
                expected_warnings == 1,
                "{errors}"
            );
        }
    }

    #[test]
    fn source_overlays_use_virtual_package_boundaries() {
        let (mut checker, client) = overlay_checker(
            "overlay-virtual-packages",
            &[
                ("stubs+/nested/BUILD.bazel", "build.txt", ""),
                (
                    "stubs+/nested/sub/helper.bzl",
                    "helper.txt",
                    "load(':dep.bzl', 'value')\nresult: str = value\n",
                ),
                ("stubs+/nested/dep.bzl", "dep.txt", "value = 'right'\n"),
                ("stubs+/dep.bzl", "wrong.txt", "value = 42\n"),
            ],
        );
        assert_eq!(checker.report_diagnostics(None).unwrap(), ExitCode::SUCCESS);
        assert_eq!(checker.files.len(), 4);
        assert!(client.fetch_requests.lock().unwrap().is_empty());
    }

    #[test]
    fn shared_generic_producer_is_checked_across_workers() {
        for workers in [1, 4] {
            let pool = rayon::ThreadPoolBuilder::new()
                .num_threads(workers)
                .stack_size(ruff_db::STACK_SIZE)
                .build()
                .unwrap();
            pool.install(|| {
                let mut checker = local_checker_with_options(
                    &format!("checker-shared-generic-producer-{workers}"),
                    &[
                        (
                            "sty.toml",
                            "[type-interfaces]\n'pipeline.bzl'='pipeline.bzli'\n\
                             [analysis]\nstrict-generic-narrowing=true\n\
                             [rules]\nnon-static-type='error'\nunsound-assignment='error'\nunsound-return='error'\n",
                        ),
                        (
                            "pipeline.bzl",
                            r#"def wrap(values):
    return struct(values = values)

def identity(value):
    return value

def run(transform, values):
    current = wrap(values)
    for _ in [0]:
        result = transform(current)
        if type(result) != "struct":
            fail("expected a struct")
        current = wrap(result.values)
    return current
"#,
                        ),
                        (
                            "pipeline.bzli",
                            r#"type Bundle[T] = struct[{"values": list[T]}]

class Transformer(Protocol):
    def __call__[T](self, __value: Bundle[T]) -> Bundle[T]: ...

def wrap[T](values: list[T]) -> Bundle[T]: ...
def identity[T](value: Bundle[T]) -> Bundle[T]: ...
def run[T](transform: Transformer, values: list[T]) -> Bundle[T]: ...
"#,
                        ),
                        (
                            "valid.bzl",
                            "load(':pipeline.bzl', 'identity', 'run')\nvalues: list[str] = run(identity, ['valid']).values\n",
                        ),
                        (
                            "invalid.bzl",
                            "load(':pipeline.bzl', 'identity', 'run')\nvalues: list[str] = run(identity, [42]).values\n",
                        ),
                    ],
                    CheckCommand {
                        paths: vec![
                            "pipeline.bzl".to_owned(),
                            "valid.bzl".to_owned(),
                            "invalid.bzl".to_owned(),
                        ],
                        check_local_interface_sources: true,
                        ..Default::default()
                    },
                );
                let result = checker.check_files().unwrap();
                assert!(result.loads.unresolved.is_empty());
                assert_eq!(result.diagnostics.len(), 4);
                let snapshot = checker.analysis.snapshot();
                for (file, diagnostics) in result.diagnostics {
                    let expected = if snapshot.path(file).ends_with("invalid.bzl") {
                        vec!["invalid-assignment"]
                    } else {
                        vec![]
                    };
                    let actual: Vec<_> = diagnostics
                        .iter()
                        .map(|diagnostic| diagnostic.id().as_str())
                        .collect();
                    assert_eq!(actual, expected, "{diagnostics:?}");
                }
            });
        }
    }

    #[test]
    fn source_overlays_fetch_dependencies_in_the_installed_repository() {
        for workers in [1, 4] {
            let pool = rayon::ThreadPoolBuilder::new()
                .num_threads(workers)
                .stack_size(ruff_db::STACK_SIZE)
                .build()
                .unwrap();
            pool.install(|| {
                let (mut checker, client) = overlay_checker(
                    &format!("overlay-demanded-dependency-{workers}"),
                    &[
                        (
                            "stubs+/BUILD.bazel",
                            "build.txt",
                            "load('@dep//:defs.bzl', 'consume')\nconsume(42)\n",
                        ),
                        (
                            "stubs+/consumer.bzl",
                            "consumer.txt",
                            "load('@dep//:defs.bzl', 'consume')\nconsume('valid')\n",
                        ),
                    ],
                );
                client.fetch_files.lock().unwrap().insert(
                    "rules+".to_owned(),
                    (
                        checker
                            .bazel_info
                            .workspace
                            .join("external/rules+/defs.bzl"),
                        "def consume(value: str) -> None:\n    print(value)\n".to_owned(),
                    ),
                );
                let result = checker.check_files().unwrap();
                assert!(result.loads.unresolved.is_empty());
                assert_eq!(
                    result
                        .diagnostics
                        .iter()
                        .map(|(file, _)| *file)
                        .collect::<Vec<_>>(),
                    checker.files.iter().copied().collect::<Vec<_>>(),
                );
                let diagnostics: Vec<Vec<_>> = result
                    .diagnostics
                    .iter()
                    .map(|(_, diagnostics)| {
                        diagnostics
                            .iter()
                            .map(|diagnostic| diagnostic.id().as_str())
                            .collect()
                    })
                    .collect();
                assert_eq!(diagnostics, [vec!["invalid-argument-type"], vec![]]);
                assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+"]);
                assert!(!checker
                    .bazel_info
                    .workspace
                    .join("external/stubs+")
                    .exists());
            });
        }
    }

    #[test]
    fn source_overlays_preserve_missing_dependency_errors() {
        let (mut checker, client) = overlay_checker(
            "overlay-missing-dependency",
            &[(
                "stubs+/nested/BUILD.bazel",
                "build.txt",
                "load(':missing.bzl', 'value')\nprint(value)\n",
            )],
        );
        client
            .fetch_failures
            .lock()
            .unwrap()
            .insert("stubs+".to_owned(), "archive unavailable".to_owned());
        let report_path = checker.bazel_info.workspace.join("report.json");
        assert!(checker.report_diagnostics(Some(&report_path)).is_err());
        let report: serde_json::Value =
            serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
        assert_eq!(report["complete"], false);
        assert_eq!(report["unresolved_loads"].as_array().unwrap().len(), 1);
        assert_eq!(*client.fetch_requests.lock().unwrap(), ["stubs+"]);
    }

    #[test]
    fn source_overlays_validate_physical_siblings() {
        let (mut checker, client) = overlay_checker(
            "overlay-physical-sibling",
            &[(
                "stubs+/BUILD.bazel",
                "build.txt",
                "load(':dep.bzl', 'value')\nlen(value)\n",
            )],
        );
        let dependency = checker.bazel_info.workspace.join("external/stubs+/dep.bzl");
        std::fs::create_dir_all(dependency.parent().unwrap()).unwrap();
        std::fs::write(&dependency, "value = 'stale'\n").unwrap();
        client
            .fetch_files
            .lock()
            .unwrap()
            .insert("stubs+".to_owned(), (dependency, "value = 42\n".to_owned()));
        let result = checker.check_files().unwrap();
        assert!(result.loads.unresolved.is_empty());
        let [(_, diagnostics)] = result.diagnostics.as_slice() else {
            panic!("expected one overlay: {:?}", result.diagnostics)
        };
        let [diagnostic] = diagnostics.as_slice() else {
            panic!("expected fresh sibling type: {diagnostics:?}")
        };
        assert_eq!(diagnostic.id().as_str(), "invalid-argument-type");
        assert_eq!(*client.fetch_requests.lock().unwrap(), ["stubs+"]);
    }

    #[test]
    fn source_overlays_validate_adjacent_build_interfaces() {
        for (case, refreshed) in [("refreshed", true), ("failed", false)] {
            let name = format!("overlay-build-interface-{case}");
            let root =
                std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap()).join(&name);
            let interface = root.join("external/stubs+/BUILD.bzli");
            std::fs::create_dir_all(interface.parent().unwrap()).unwrap();
            std::fs::write(&interface, "_VALUE: int\n").unwrap();
            let client = Arc::new(TestBazelClient::default());
            if refreshed {
                client.fetch_files.lock().unwrap().insert(
                    "stubs+".to_owned(),
                    (interface.clone(), "_VALUE: str\n".to_owned()),
                );
            } else {
                client
                    .fetch_failures
                    .lock()
                    .unwrap()
                    .insert("stubs+".to_owned(), "archive unavailable".to_owned());
            }
            let mut checker = overlay_checker_with_client(
                &name,
                &[(
                    "stubs+/BUILD.bazel",
                    "build.txt",
                    "_VALUE = 'valid'\nvalue = _VALUE\n",
                )],
                client.clone(),
            );
            let report_path = root.join("report.json");
            let result = checker.report_diagnostics(Some(&report_path));
            if refreshed {
                assert_eq!(result.unwrap(), ExitCode::SUCCESS);
            } else {
                assert!(result.is_err());
            }
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
            assert_eq!(report["complete"], refreshed, "{case}: {report}");
            assert_eq!(report["diagnostics"]["errors"], 0, "{case}: {report}");
            assert_eq!(
                report["checked_files"].as_array().unwrap().len(),
                if refreshed { 2 } else { 1 },
                "{case}: {report}"
            );
            if !refreshed {
                assert_eq!(
                    report["input_errors"][0]["path"].as_str(),
                    interface.to_str()
                );
            }
            assert_eq!(*client.fetch_requests.lock().unwrap(), ["stubs+"]);
        }
    }

    #[test]
    #[cfg(unix)]
    fn source_overlays_share_warm_buffers_with_distinct_repository_contexts() {
        let name = "overlay-shared-buffer";
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap()).join(name);
        for repository in ["stubs+", "other+"] {
            let directory = root.join("external").join(repository);
            std::fs::create_dir_all(&directory).unwrap();
            std::os::unix::fs::symlink(root.join("shared.txt"), directory.join("BUILD.bazel"))
                .unwrap();
        }
        let source = "load('@dep//:defs.bzl', 'consume')\nconsume(42)\n";
        let (mut checker, client) = overlay_checker(
            name,
            &[
                ("stubs+/BUILD.bazel", "shared.txt", source),
                ("other+/BUILD.bazel", "shared.txt", source),
            ],
        );
        for (repository, annotation) in [("rules+", "str"), ("wrong+", "int")] {
            client.fetch_files.lock().unwrap().insert(
                repository.to_owned(),
                (
                    root.join("external").join(repository).join("defs.bzl"),
                    format!("def consume(value: {annotation}) -> None:\n    print(value)\n"),
                ),
            );
        }
        let result = checker.check_files().unwrap();
        assert!(result.loads.unresolved.is_empty());
        assert_eq!(result.diagnostics.len(), 2);
        let snapshot = checker.analysis.snapshot();
        for (file, diagnostics) in result.diagnostics {
            let expected = usize::from(snapshot.path(file).ends_with("stubs+/BUILD.bazel"));
            assert_eq!(diagnostics.len(), expected, "{diagnostics:?}");
            if let Some(diagnostic) = diagnostics.first() {
                assert_eq!(diagnostic.id().as_str(), "invalid-argument-type");
            }
        }
        assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+", "wrong+"]);
    }

    #[test]
    fn demand_checking_skips_unused_transitive_loads() {
        for audit in [false, true] {
            let mut checker = local_checker(
                &format!("checker-unused-load-{audit}"),
                &[
                    ("BUILD", "load(':dep.bzl', 'value')\nprint(value)\n"),
                    ("dep.bzl", "load(':missing.bzl', 'unused')\nvalue = 42\n"),
                ],
                audit,
            );
            let report_path = checker.bazel_info.workspace.join("coverage.json");
            let result = checker.report_diagnostics(Some(&report_path));
            assert_eq!(result.ok(), (!audit).then_some(ExitCode::SUCCESS));
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
            assert_eq!(report["version"], 2);
            assert_eq!(
                report["load_scope"],
                if audit { "transitive" } else { "requested" }
            );
            assert_eq!(report["complete"], !audit);
            assert_eq!(
                report["unresolved_loads"].as_array().unwrap().len(),
                usize::from(audit)
            );
        }
    }

    #[test]
    fn requested_graph_settles_cached_transitive_loads() {
        let (mut checker, client, external) = fetch_checker("checker-graph-fetch", true);
        let root = checker.bazel_info.workspace.clone();
        let caller = root.join("caller.bzl");
        std::fs::write(&caller, "load(':dep.bzl', 'value')\nprint(value)\n").unwrap();
        std::fs::write(
            root.join("dep.bzl"),
            "load('@rules//:defs.bzl', 'unused')\nvalue = 42\n",
        )
        .unwrap();
        client.fetch_files.lock().unwrap().insert(
            "rules+".to_owned(),
            (external.join("rules+/defs.bzl"), "unused = 42\n".to_owned()),
        );
        checker.files.clear();
        checker.load_file(&caller, true, &[], true).unwrap();

        // An earlier analysis requested this unused transitive load before
        // its repository mapping was available.
        let snapshot = checker.analysis.snapshot();
        let starpls_ide::LoadResolution::Resolved(dependency) = snapshot
            .resolve_load(*checker.files.first().unwrap(), ":dep.bzl")
            .unwrap()
        else {
            panic!("local dependency was not resolved")
        };
        assert!(matches!(
            snapshot
                .resolve_load(dependency, "@rules//:defs.bzl")
                .unwrap(),
            starpls_ide::LoadResolution::Pending
        ));
        drop(snapshot);
        assert!(checker.resolve_pending_loads());
        assert!(client.fetch_requests.lock().unwrap().is_empty());

        let report_path = root.join("coverage.json");
        let result = checker.report_diagnostics(Some(&report_path));
        assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+"]);
        assert_eq!(result.unwrap(), ExitCode::SUCCESS);
        let report: serde_json::Value =
            serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
        assert_eq!(report["complete"], true);
        assert_eq!(report["checked_files"].as_array().unwrap().len(), 1);
        assert_eq!(report["loaded_dependencies"].as_array().unwrap().len(), 2);
        assert!(report["unresolved_loads"].as_array().unwrap().is_empty());
    }

    #[test]
    fn module_extension_source_is_a_reported_dependency() {
        for audit_loads in [false, true] {
            let mut checker = local_checker_with_options(
                &format!("checker-extension-source-{audit_loads}"),
                &[
                    ("BUILD.bazel", ""),
                    ("MODULE.bazel", ""),
                    ("pkg/BUILD.bazel", ""),
                    (
                        "pkg/fragment.MODULE.bazel",
                        "use_repo(use_extension(':defs.bzl', 'extension'), 'generated')\n",
                    ),
                    (
                        "defs.bzl",
                        "load(':unused.bzl', 'unused')\ndef implementation(ctx): pass\nextension = module_extension(implementation, tag_classes={'download': tag_class(attrs={'url': attr.string(mandatory=True)})})\n",
                    ),
                    ("pkg/defs.bzl", "extension = 42\n"),
                    ("unused.bzl", "unused = 42\n"),
                ],
                CheckCommand {
                    paths: vec!["pkg/fragment.MODULE.bazel".to_owned()],
                    audit_loads,
                    ..Default::default()
                },
            );
            checker
                .analysis
                .set_builtin_defs_with_release(
                    crate::server::load_bazel_builtins(Some("release 9.0.0")),
                    Default::default(),
                    "release 9.0.0",
                )
                .unwrap();
            let result = checker.check_files().unwrap();
            assert!(result.loads.unresolved.is_empty());
            let snapshot = checker.analysis.snapshot();
            let mut files: Vec<_> = result
                .loads
                .files
                .iter()
                .map(|file| {
                    snapshot
                        .path(*file)
                        .strip_prefix(&checker.bazel_info.workspace)
                        .unwrap()
                        .to_string_lossy()
                        .into_owned()
                })
                .collect();
            files.sort();
            assert_eq!(
                files,
                if audit_loads {
                    vec!["defs.bzl", "pkg/fragment.MODULE.bazel", "unused.bzl"]
                } else {
                    vec!["defs.bzl", "pkg/fragment.MODULE.bazel"]
                }
            );
            assert!(
                result
                    .diagnostics
                    .iter()
                    .all(|(_, diagnostics)| diagnostics.is_empty()),
                "{:?}",
                result.diagnostics
            );
        }
    }

    #[test]
    fn non_utf8_load_paths_are_reported_as_incomplete() {
        for audit in [false, true] {
            let mut checker = local_checker(
                &format!("checker-non-utf8-load-{audit}"),
                &[("BUILD", "load(\"caf\\351.bzl\", \"value\")\n")],
                audit,
            );
            let report_path = checker.bazel_info.workspace.join("coverage.json");
            assert!(checker.report_diagnostics(Some(&report_path)).is_err());
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
            assert_eq!(report["complete"], false, "{report}");
            let loads = report["unresolved_loads"].as_array().unwrap();
            assert_eq!(loads.len(), 1, "{report}");
            assert_eq!(loads[0]["module"], "\"caf\\351.bzl\"");
            assert!(loads[0]["message"].as_str().unwrap().contains("UTF-8"));
        }
    }

    #[test]
    fn demanded_transitive_failures_survive_cached_queries() {
        let (mut checker, client, external) = fetch_checker("checker-demanded-failure", true);
        client.fetch_files.lock().unwrap().insert(
            "rules+".to_owned(),
            (
                external.join("rules+/defs.bzl"),
                "load('@dep//:child.bzl', 'child')\nvalue = child\n".to_owned(),
            ),
        );
        client
            .fetch_failures
            .lock()
            .unwrap()
            .insert("wrong+".to_owned(), "access refused".to_owned());
        let report_path = checker.bazel_info.workspace.join("coverage.json");
        for _ in 0..2 {
            assert!(checker.report_diagnostics(Some(&report_path)).is_err());
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(&report_path).unwrap()).unwrap();
            assert_eq!(report["complete"], false);
            assert_eq!(report["checked_files"].as_array().unwrap().len(), 2);
            let loads = report["unresolved_loads"].as_array().unwrap();
            let [load] = loads.as_slice() else {
                panic!("expected demanded failure: {loads:?}")
            };
            assert_eq!(load["module"], "@dep//:child.bzl");
            assert!(load["message"].as_str().unwrap().contains("access refused"));
            assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+", "wrong+"]);
        }
    }

    #[test]
    fn load_cycles_are_audited_without_blocking_demand_inference() {
        for recursive_values in [false, true] {
            for audit in [false, true] {
                let value = if recursive_values { "other" } else { "42" };
                let a = format!("load(':b.bzl', other='value')\nvalue = {value}\n");
                let b = "load(':a.bzl', other='value')\nvalue = other\n";
                let mut checker = local_checker(
                    &format!("checker-cycle-{recursive_values}-{audit}"),
                    &[
                        ("BUILD", "load(':a.bzl', 'value')\nprint(value)\n"),
                        ("a.bzl", &a),
                        ("b.bzl", b),
                    ],
                    audit,
                );
                let super::CheckResult {
                    loads: graph,
                    diagnostics,
                } = checker.check_files().unwrap();
                assert!(graph.unresolved.is_empty());
                assert_eq!(
                    graph
                        .files
                        .iter()
                        .any(|file| { checker.analysis.snapshot().path(*file).ends_with("b.bzl") }),
                    audit || recursive_values,
                );
                let cycles = diagnostics
                    .iter()
                    .flat_map(|(_, diagnostics)| diagnostics)
                    .filter(|diagnostic| diagnostic.headline_message().contains("circular import"))
                    .count();
                assert_eq!(cycles, usize::from(audit));
            }
        }
    }

    #[test]
    fn mapping_commands_refresh_previously_read_sources() {
        for failed in [false, true] {
            let (mut checker, client, external) =
                fetch_checker(&format!("checker-mapping-refresh-{failed}"), true);
            for repository in ["rules+", "generated+"] {
                std::fs::create_dir_all(external.join(repository)).unwrap();
                checker.loader.finish_fetch([repository.to_owned()], Ok(()));
            }
            std::fs::write(external.join("rules+/defs.bzl"), "value = 42\n").unwrap();
            let generated = external.join("generated+/defs.bzl");
            std::fs::write(&generated, "value = 42\n").unwrap();
            let failure = if failed {
                std::fs::create_dir_all(external.join("fail+")).unwrap();
                checker.loader.finish_fetch(["fail+".to_owned()], Ok(()));
                std::fs::write(
                    external.join("fail+/defs.bzl"),
                    "load('@dep//:defs.bzl', 'value')\nother = value\n",
                )
                .unwrap();
                "load('@@fail+//:defs.bzl', 'other')\nprint(other)\n"
            } else {
                ""
            };
            let caller = checker.bazel_info.workspace.join("caller.bzl");
            std::fs::write(
                &caller,
                format!("load('@@generated+//:defs.bzl', 'value')\n{failure}len(value)\n"),
            )
            .unwrap();
            checker.load_file(&caller, true, &[], true).unwrap();
            let snapshot = checker.analysis.snapshot();
            let caller = checker
                .files
                .iter()
                .copied()
                .find(|file| snapshot.path(*file) == caller)
                .unwrap();
            let diagnostics = snapshot.diagnostics(caller).unwrap();
            assert!(
                diagnostics
                    .iter()
                    .any(|diagnostic| diagnostic.id().as_str() == "invalid-argument-type"),
                "{failed}: {diagnostics:?}"
            );
            drop(snapshot);
            *client.mapping_write.lock().unwrap() =
                Some((generated, "value = 'regenerated source'\n".to_owned()));

            let result = checker.check_files().unwrap();
            let (_, diagnostics) = result
                .diagnostics
                .iter()
                .find(|(file, _)| *file == caller)
                .unwrap();
            assert!(
                !diagnostics
                    .iter()
                    .any(|diagnostic| diagnostic.id().as_str() == "invalid-argument-type"),
                "{failed}: {diagnostics:?}"
            );
            let unresolved: Vec<_> = result.loads.unresolved.values().flatten().collect();
            if failed {
                assert!(!unresolved.is_empty(), "expected mapping failures");
                for edge in unresolved {
                    assert_eq!(
                        edge.resolution,
                        starpls_ide::LoadResolution::Failed(
                            "repository mapping batch failed: cannot evaluate requested repository batch"
                                .to_owned()
                        )
                    );
                }
            } else {
                assert!(
                    unresolved.is_empty(),
                    "unexpected load failures: {unresolved:?}"
                );
            }
            let fetches = client.fetch_requests.lock().unwrap();
            assert!(fetches.is_empty(), "unexpected fetches: {fetches:?}");
        }
    }

    #[test]
    fn mapping_commands_refresh_relative_load_packages() {
        let (mut checker, client, external) = fetch_checker("checker-mapping-package", true);
        std::fs::create_dir_all(external.join("rules+")).unwrap();
        std::fs::write(external.join("rules+/defs.bzl"), "value = 42\n").unwrap();
        checker.loader.finish_fetch(["rules+".to_owned()], Ok(()));
        let workspace = &checker.bazel_info.workspace;
        let nested = workspace.join("nested");
        std::fs::create_dir(&nested).unwrap();
        std::fs::write(workspace.join("defs.bzl"), "value = 42\n").unwrap();
        std::fs::write(nested.join("defs.bzl"), "value = 'nested'\n").unwrap();
        let caller = nested.join("caller.bzl");
        std::fs::write(&caller, "load(':defs.bzl', 'value')\nlen(value)\n").unwrap();
        checker.load_file(&caller, true, &[], true).unwrap();
        let snapshot = checker.analysis.snapshot();
        let caller = checker
            .files
            .iter()
            .copied()
            .find(|file| snapshot.path(*file) == caller)
            .unwrap();
        assert!(snapshot
            .diagnostics(caller)
            .unwrap()
            .iter()
            .any(|diagnostic| diagnostic.id().as_str() == "invalid-argument-type"));
        drop(snapshot);
        *client.mapping_write.lock().unwrap() = Some((nested.join("BUILD.bazel"), String::new()));

        let result = checker.check_files().unwrap();
        let (_, diagnostics) = result
            .diagnostics
            .iter()
            .find(|(file, _)| *file == caller)
            .unwrap();
        assert!(diagnostics.is_empty(), "{diagnostics:?}");
    }

    fn check_removed_load(case: &str, old_source: Option<&str>) {
        let (mut checker, client, external) =
            fetch_checker(&format!("checker-mapping-removed-load-{case}"), true);
        std::fs::create_dir_all(external.join("rules+")).unwrap();
        std::fs::write(external.join("rules+/defs.bzl"), "value = 42\n").unwrap();
        checker.loader.finish_fetch(["rules+".to_owned()], Ok(()));
        let generated = checker.bazel_info.workspace.join("generated.bzl");
        let old = checker.bazel_info.workspace.join("old.bzl");
        if let Some(old_source) = old_source {
            std::fs::write(&old, old_source).unwrap();
        }
        std::fs::write(&generated, "load(':old.bzl', 'value')\nprint(value)\n").unwrap();
        checker.load_file(&generated, true, &[], true).unwrap();
        let snapshot = checker.analysis.snapshot();
        for file in &checker.files {
            snapshot.diagnostics(*file).unwrap();
        }
        let requested = checker.loader.recorded_loads();
        assert!(
            requested.iter().any(|(_, module)| module == ":old.bzl"),
            "old load was not requested: {requested:?}"
        );
        if case == "detached" {
            assert!(
                requested.iter().any(|(file, module)| {
                    snapshot.path(*file) == old && module == ":detached.bzl"
                }),
                "detached child was not requested: {requested:?}"
            );
        }
        drop(snapshot);
        *client.mapping_write.lock().unwrap() =
            Some((generated, "value = 'regenerated source'\n".to_owned()));

        let result = checker
            .check_files()
            .unwrap_or_else(|error| panic!("{case}: {error:#}"));
        assert!(
            result.loads.unresolved.is_empty(),
            "obsolete load remains unresolved: {:?}",
            result.loads.unresolved
        );
        let snapshot = checker.analysis.snapshot();
        let dependencies: Vec<_> = result
            .loads
            .files
            .iter()
            .map(|file| snapshot.path(*file))
            .collect();
        assert!(
            !dependencies.contains(&old.as_path()),
            "obsolete dependency remains loaded: {dependencies:?}"
        );
        let fetches = client.fetch_requests.lock().unwrap();
        assert!(fetches.is_empty(), "unexpected fetches: {fetches:?}");
    }

    #[test]
    fn mapping_commands_remove_missing_loads() {
        check_removed_load("missing", None);
    }

    #[test]
    fn mapping_commands_remove_resolved_loads() {
        check_removed_load("resolved", Some("value = 42\n"));
    }

    #[test]
    fn mapping_commands_remove_detached_loads() {
        check_removed_load(
            "detached",
            Some("load(':detached.bzl', 'child')\nvalue = child\n"),
        );
    }

    #[test]
    fn mapping_commands_audit_new_unused_loads() {
        for audit in [false, true] {
            let (mut checker, client, external) =
                fetch_checker(&format!("checker-mapping-added-load-{audit}"), true);
            if audit {
                checker.load_scope = super::LoadScope::Transitive;
            }
            std::fs::create_dir_all(external.join("rules+")).unwrap();
            std::fs::write(external.join("rules+/defs.bzl"), "value = 42\n").unwrap();
            checker.loader.finish_fetch(["rules+".to_owned()], Ok(()));
            let generated = checker.bazel_info.workspace.join("generated.bzl");
            std::fs::write(&generated, "value = 42\n").unwrap();
            let caller = checker.bazel_info.workspace.join("caller.bzl");
            std::fs::write(&caller, "load(':generated.bzl', 'value')\nprint(value)\n").unwrap();
            checker.load_file(&caller, true, &[], true).unwrap();
            *client.mapping_write.lock().unwrap() = Some((
                generated,
                "load(':new.bzl', 'unused')\nvalue = 42\n".to_owned(),
            ));

            let result = checker.check_files().unwrap();
            let unresolved: Vec<_> = result
                .loads
                .unresolved
                .values()
                .flatten()
                .map(|edge| edge.module.as_ref())
                .collect();
            assert_eq!(unresolved, if audit { vec![":new.bzl"] } else { vec![] });
            let fetches = client.fetch_requests.lock().unwrap();
            assert!(fetches.is_empty(), "unexpected fetches: {fetches:?}");
        }
    }

    #[cfg(unix)]
    #[test]
    fn fetches_surface_package_marker_errors() {
        for (name, scope) in [
            ("requested", super::LoadScope::Requested),
            ("transitive", super::LoadScope::Transitive),
        ] {
            let (mut checker, client, external) =
                fetch_checker(&format!("checker-marker-error-{name}"), true);
            checker.load_scope = scope;
            client.fetch_files.lock().unwrap().insert(
                "rules+".to_owned(),
                (external.join("rules+/defs.bzl"), "value = 42\n".to_owned()),
            );
            let workspace = &checker.bazel_info.workspace;
            std::fs::write(workspace.join("defs.bzl"), "value = 42\n").unwrap();
            let nested = workspace.join("nested");
            std::fs::create_dir(&nested).unwrap();
            let caller = nested.join("caller.bzl");
            std::fs::write(&caller, "load(':defs.bzl', 'value')\nlen(value)\n").unwrap();
            checker.load_file(&caller, true, &[], true).unwrap();
            let snapshot = checker.analysis.snapshot();
            let caller = checker
                .files
                .iter()
                .copied()
                .find(|file| snapshot.path(*file) == caller)
                .unwrap();
            let initial = snapshot.diagnostics(caller).unwrap();
            let [diagnostic] = initial.as_slice() else {
                panic!("{name}: {initial:?}")
            };
            assert_eq!(diagnostic.id().as_str(), "invalid-argument-type", "{name}");
            drop(snapshot);
            let marker = nested.join("BUILD");
            *client.retarget.lock().unwrap() = Some((marker.clone(), marker));

            let result = checker.check_files().unwrap();
            let (_, diagnostics) = result
                .diagnostics
                .iter()
                .find(|(file, _)| *file == caller)
                .unwrap();
            let [diagnostic] = diagnostics.as_slice() else {
                panic!("{name}: {diagnostics:?}")
            };
            assert_eq!(diagnostic.id().as_str(), "load-error", "{name}");
            let unresolved = result.loads.unresolved.get(&caller).unwrap();
            let [edge] = unresolved.as_slice() else {
                panic!("{name}: {unresolved:?}")
            };
            assert!(
                matches!(&edge.resolution, starpls_ide::LoadResolution::Failed(_)),
                "{name}: {edge:?}"
            );
        }
    }

    #[test]
    fn fetches_materialize_transitive_loads_once() {
        let (mut checker, client, external) = fetch_checker("checker-fetch-transitive", true);
        client.fetch_files.lock().unwrap().extend([
            (
                "rules+".to_owned(),
                (
                    external.join("rules+/defs.bzl"),
                    "load('@dep//:child.bzl', child='value')\nvalue = child\n".to_owned(),
                ),
            ),
            (
                "wrong+".to_owned(),
                (external.join("wrong+/child.bzl"), "value = 42\n".to_owned()),
            ),
        ]);
        let report_path = checker.bazel_info.workspace.join("coverage.json");
        assert_eq!(
            checker.report_diagnostics(Some(&report_path)).unwrap(),
            ExitCode::SUCCESS
        );
        assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+", "wrong+"]);
        let report: serde_json::Value =
            serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
        assert_eq!(report["complete"], true);
        assert_eq!(report["checked_files"].as_array().unwrap().len(), 2);
        assert_eq!(report["loaded_dependencies"].as_array().unwrap().len(), 2);
        assert!(report["unresolved_loads"].as_array().unwrap().is_empty());
    }

    #[test]
    fn existing_repositories_are_refreshed_before_inference() {
        for (name, old, new, expected_errors) in [
            ("missing", None, "str", 1),
            ("stale-valid", Some("int"), "str", 1),
            ("stale-invalid", Some("str"), "int", 0),
        ] {
            let (mut checker, client, external) =
                fetch_checker(&format!("checker-refresh-{name}"), true);
            let dependency = external.join("rules+/defs.bzl");
            std::fs::create_dir_all(dependency.parent().unwrap()).unwrap();
            let contents = |annotation| {
                format!("value = 42\ndef consume(value: {annotation}) -> None:\n    print(value)\n")
            };
            if let Some(old) = old {
                std::fs::write(&dependency, contents(old)).unwrap();
            }
            client
                .fetch_files
                .lock()
                .unwrap()
                .insert("rules+".to_owned(), (dependency, contents(new)));
            let caller = checker.bazel_info.workspace.join("caller.bzl");
            std::fs::write(
                &caller,
                "load('@rules//:defs.bzl', 'consume')\nconsume(42)\n",
            )
            .unwrap();
            checker.load_file(&caller, true, &[], true).unwrap();
            for _ in 0..2 {
                let result = checker.check_files().unwrap();
                assert!(result.loads.unresolved.is_empty());
                let diagnostics: Vec<_> = result
                    .diagnostics
                    .iter()
                    .flat_map(|(_, diagnostics)| diagnostics)
                    .collect();
                assert_eq!(
                    diagnostics.len(),
                    expected_errors,
                    "{name}: {diagnostics:?}"
                );
                for diagnostic in diagnostics {
                    assert_eq!(diagnostic.id().as_str(), "invalid-argument-type");
                }
                assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+"]);
            }
        }
    }

    #[test]
    fn failed_validation_rejects_existing_sources() {
        for bzlmod in [false, true] {
            let (mut checker, client, external) =
                fetch_checker(&format!("checker-stale-failure-{bzlmod}"), bzlmod);
            std::fs::create_dir_all(external.join("rules+")).unwrap();
            std::fs::write(external.join("rules+/defs.bzl"), "value = 42\n").unwrap();
            client
                .fetch_failures
                .lock()
                .unwrap()
                .insert("rules+".to_owned(), "validation refused".to_owned());
            for _ in 0..2 {
                let result = checker.check_files().unwrap();
                let unresolved: Vec<_> = result.loads.unresolved.values().flatten().collect();
                assert_eq!(unresolved.len(), 2);
                for edge in unresolved {
                    let starpls_ide::LoadResolution::Failed(message) = &edge.resolution else {
                        panic!("expected fetch failure: {edge:?}")
                    };
                    assert!(message.contains("validation refused"), "{message}");
                }
                assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+"]);
            }
        }
    }

    #[test]
    fn selected_external_inputs_are_refreshed_before_discovery() {
        for (directory, missing, failed) in [
            (false, false, false),
            (true, false, false),
            (false, true, false),
            (false, false, true),
        ] {
            let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap()).join(
                format!("checker-selected-repository-{directory}-{missing}-{failed}"),
            );
            let external = root.join("external");
            let repository = external.join("rules+");
            std::fs::create_dir_all(&external).unwrap();
            let source = repository.join("BUILD.bazel");
            if !missing {
                std::fs::create_dir_all(&repository).unwrap();
                std::fs::write(&source, "value = 'stale'  # type: str\n").unwrap();
            }
            let client = Arc::new(TestBazelClient {
                repository_mappings: [(
                    String::new(),
                    Arc::new([("rules".to_owned(), "rules+".to_owned())].into()),
                )]
                .into(),
                ..Default::default()
            });
            if failed {
                client
                    .fetch_failures
                    .lock()
                    .unwrap()
                    .insert("rules+".to_owned(), "validation refused".to_owned());
            } else {
                client.fetch_files.lock().unwrap().insert(
                    "rules+".to_owned(),
                    (source.clone(), "value = 42  # type: str\n".to_owned()),
                );
            }
            let (sender, receiver) = crossbeam_channel::unbounded();
            let loader =
                DefaultFileLoader::new(client.clone(), root.clone(), None, external, sender, true);
            let info = starpls_bazel::client::BazelInfo {
                workspace: root,
                ..Default::default()
            };
            let options = CheckCommand::default();
            let (analysis, loader) = options
                .prepare_analysis(loader, &info, Default::default())
                .unwrap();
            let selected = if directory {
                "@rules//..."
            } else {
                "@rules//:BUILD.bazel"
            };
            let mut checker = Checker::new(
                analysis,
                info,
                vec![selected.to_owned()],
                &[],
                loader,
                receiver,
                &options,
            )
            .unwrap();
            assert!(super::BazelInput::resolve(&checker.loader, "@absent//:defs.bzl").is_err());
            assert!(
                super::BazelInput::resolve(&checker.loader, "@rules//other:../defs.bzl").is_err()
            );
            if failed {
                let [error] = checker.input_errors.as_slice() else {
                    panic!("expected one failed input")
                };
                assert!(error.message.contains("validation refused"));
                assert!(checker.files.is_empty());
                assert!(checker.report_diagnostics(None).is_err());
                assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+"]);
                continue;
            }
            let result = checker.check_files().unwrap();
            assert!(checker.input_errors.is_empty());
            assert!(result.loads.unresolved.is_empty());
            let [(_, diagnostics)] = result.diagnostics.as_slice() else {
                panic!("expected one source: {:?}", result.diagnostics)
            };
            let [diagnostic] = diagnostics.as_slice() else {
                panic!("expected updated source: {diagnostics:?}")
            };
            assert_eq!(diagnostic.id().as_str(), "invalid-assignment");
            assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+"]);
        }
    }

    #[test]
    fn bazel_input_labels_require_the_named_package_and_kind() {
        let (checker, _, _) = fetch_checker("checker-input-labels", true);
        let root = checker.bazel_info.workspace.clone();
        std::fs::create_dir_all(root.join("tools/lib")).unwrap();
        std::fs::create_dir(root.join("unowned")).unwrap();
        std::fs::write(root.join("tools/BUILD"), "").unwrap();
        std::fs::write(root.join("tools/lib/defs.bzl"), "value: str = 42\n").unwrap();
        std::fs::write(root.join("unowned/defs.bzl"), "").unwrap();
        let mut checker = Checker::new(
            checker.analysis,
            checker.bazel_info,
            [
                "//:tools",
                "//tools/lib/defs.bzl/...",
                "//:tools/lib/defs.bzl",
                "//unowned:defs.bzl",
                "//tools:lib/defs.bzl",
            ]
            .map(String::from)
            .to_vec(),
            &[],
            checker.loader,
            checker.fetch_repo_receiver,
            &CheckCommand::default(),
        )
        .unwrap();
        assert_eq!(checker.input_errors.len(), 4);
        for (error, expected) in checker.input_errors.iter().zip([
            "expected a source file",
            "expected a directory",
            "belongs to Bazel package",
            "has no BUILD file",
        ]) {
            assert!(error.message.contains(expected), "{}", error.message);
        }
        let result = checker.check_files().unwrap();
        let [(file, diagnostics)] = result.diagnostics.as_slice() else {
            panic!("expected only the valid file: {:?}", result.diagnostics);
        };
        assert_eq!(
            checker.analysis.snapshot().path(*file),
            root.join("tools/lib/defs.bzl")
        );
        let [diagnostic] = diagnostics.as_slice() else {
            panic!("expected an error from the valid label: {diagnostics:?}");
        };
        assert_eq!(diagnostic.id().as_str(), "invalid-assignment");
    }

    #[test]
    fn excluded_bazel_labels_are_local_to_the_named_repository() {
        let (checker, client, external) = fetch_checker("checker-ignore-label", true);
        let installed = external.join("rules+");
        std::fs::create_dir(&installed).unwrap();
        std::fs::write(installed.join("BUILD"), "").unwrap();
        let source = installed.join("defs.bzl");
        std::fs::write(&source, "value: str = 42\n").unwrap();
        let ignored = ["@@staging+//:defs.bzl", "@@staging+//old/..."].map(String::from);
        let options = CheckCommand {
            ignore_patterns: ignored.to_vec(),
            ..Default::default()
        };
        let mut inputs = ignored.to_vec();
        inputs.push("@@rules+//:defs.bzl".to_owned());
        let mut checker = Checker::new(
            checker.analysis,
            checker.bazel_info,
            inputs,
            &[],
            checker.loader,
            checker.fetch_repo_receiver,
            &options,
        )
        .unwrap();
        assert!(checker.input_errors.is_empty());
        assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+"]);
        for ignored in ["staging+/defs.bzl", "staging+/old"] {
            assert!(matches!(
                checker.exclusions.get(&external.join(ignored)),
                Some(super::Exclusion::Ignored)
            ));
        }
        let result = checker.check_files().unwrap();
        let [(file, diagnostics)] = result.diagnostics.as_slice() else {
            panic!(
                "expected only the installed source: {:?}",
                result.diagnostics
            )
        };
        assert_eq!(checker.analysis.snapshot().path(*file), source);
        assert_eq!(diagnostics[0].id().as_str(), "invalid-assignment");
    }

    #[test]
    fn file_label_exclusions_respect_package_boundaries() {
        let (checker, _, _) = fetch_checker("checker-ignore-label-package", true);
        let tools = checker.bazel_info.workspace.join("tools");
        std::fs::create_dir(&tools).unwrap();
        std::fs::write(tools.join("BUILD"), "").unwrap();
        let source = tools.join("defs.bzl");
        std::fs::write(&source, "value: str = 42\n").unwrap();
        let options = CheckCommand {
            ignore_patterns: ["//:tools", "//:tools/defs.bzl", "//tools/defs.bzl/..."]
                .map(String::from)
                .to_vec(),
            ..Default::default()
        };
        let mut checker = Checker::new(
            checker.analysis,
            checker.bazel_info,
            vec!["//tools/...".into()],
            &[],
            checker.loader,
            checker.fetch_repo_receiver,
            &options,
        )
        .unwrap();
        assert!(checker.input_errors.is_empty());
        let result = checker.check_files().unwrap();
        let mut diagnostics = result
            .diagnostics
            .iter()
            .flat_map(|(file, errors)| errors.iter().map(|error| (*file, error)));
        let (file, error) = diagnostics
            .next()
            .expect("the bad assignment must still be checked");
        assert_eq!(checker.analysis.snapshot().path(file), source);
        assert_eq!(error.id().as_str(), "invalid-assignment");
        assert!(diagnostics.next().is_none());
    }

    #[test]
    fn label_exclusion_checks_literal_paths_in_the_refreshed_repository() {
        for overlay in [false, true] {
            let name = format!("checker-exclude-refreshed-{overlay}");
            let (checker, client, external) = if overlay {
                let (checker, client) = overlay_checker(
                    &name,
                    &[("rules+/p/defs.bzl", "body.txt", "value: str = 42\n")],
                );
                let external = checker.bazel_info.workspace.join("external");
                (checker, client, external)
            } else {
                fetch_checker(&name, true)
            };
            let repo = external.join("rules+");
            std::fs::create_dir_all(repo.join("p")).unwrap();
            std::fs::write(repo.join("BUILD"), "").unwrap();
            let source = repo.join("p/defs.bzl");
            std::fs::write(&source, "value: str = 42\n").unwrap();
            client
                .fetch_files
                .lock()
                .unwrap()
                .insert("rules+".to_owned(), (repo.join("p/BUILD"), String::new()));
            let mut options = CheckCommand {
                ignore_patterns: vec!["@@rules+//:p/defs.bzl".to_owned()],
                ..Default::default()
            };
            let paths = if overlay {
                options.source_overlay.push(super::SourceOverlay {
                    logical: source.clone(),
                    physical: checker.bazel_info.workspace.join("body.txt"),
                });
                vec![]
            } else {
                vec![source.to_string_lossy().into_owned()]
            };
            let mut checker = Checker::new(
                checker.analysis,
                checker.bazel_info,
                paths,
                &[],
                checker.loader,
                checker.fetch_repo_receiver,
                &options,
            )
            .unwrap();
            assert!(checker.input_errors.is_empty());
            assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+"]);
            let result = checker.check_files().unwrap();
            let [(file, diagnostics)] = result.diagnostics.as_slice() else {
                panic!(
                    "expected the source in its new package: {:?}",
                    result.diagnostics
                )
            };
            assert_eq!(checker.analysis.snapshot().path(*file), source);
            assert_eq!(diagnostics[0].id().as_str(), "invalid-assignment");
        }
    }

    #[test]
    fn outside_workspace_implementations_use_registered_annotations() {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
            .join("checker-outside-interface");
        let workspace = root.join("workspace");
        std::fs::create_dir_all(&workspace).unwrap();
        let source = root.join("source.bzl");
        std::fs::write(&source, "_VALUE = 'wrong'\nvalue = _VALUE\n").unwrap();
        std::fs::write(workspace.join("source.bzli"), "_VALUE: int\nABSENT: str\n").unwrap();
        let (sender, receiver) = crossbeam_channel::unbounded();
        let loader = DefaultFileLoader::new(
            Arc::new(TestBazelClient::default()),
            workspace.clone(),
            None,
            None,
            sender,
            false,
        );
        let info = starpls_bazel::client::BazelInfo {
            workspace,
            output_base: root.join("output"),
            ..Default::default()
        };
        let matches = <CheckCommand as clap::Args>::augment_args(clap::Command::new("check"))
            .try_get_matches_from(["check", "--type_interface", "../source.bzl=source.bzli"])
            .unwrap();
        let options = <CheckCommand as clap::FromArgMatches>::from_arg_matches(&matches).unwrap();
        let (analysis, loader) = options
            .prepare_analysis(loader, &info, Default::default())
            .unwrap();
        let mut checker = Checker::new(
            analysis,
            info,
            vec![source.to_str().unwrap().to_owned()],
            &[],
            loader,
            receiver,
            &options,
        )
        .unwrap();
        assert!(checker.input_errors.is_empty());
        let result = checker.check_files().unwrap();
        assert!(result.loads.unresolved.is_empty());
        let diagnostics: Vec<_> = result
            .diagnostics
            .iter()
            .flat_map(|(_, diagnostics)| diagnostics)
            .collect();
        let mut codes: Vec<_> = diagnostics
            .iter()
            .map(|diagnostic| diagnostic.id().as_str())
            .collect();
        codes.sort_unstable();
        assert_eq!(
            codes,
            ["invalid-assignment", "invalid-value-interface"],
            "{diagnostics:?}"
        );
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn explicit_external_interfaces_are_refreshed_before_installation() {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
            .join("checker-explicit-interface-freshness");
        let external = root.join("external");
        let interface = external.join("stubs+/defs.bzli");
        std::fs::create_dir_all(interface.parent().unwrap()).unwrap();
        std::fs::write(&interface, "value: str\n").unwrap();
        std::fs::write(root.join("defs.bzl"), "value = 'implementation'\n").unwrap();
        let caller = root.join("BUILD");
        std::fs::write(&caller, "load(':defs.bzl', 'value')\nlen(value)\n").unwrap();
        let client = Arc::new(TestBazelClient::default());
        client
            .fetch_files
            .lock()
            .unwrap()
            .insert("stubs+".to_owned(), (interface, "value: int\n".to_owned()));
        let (sender, receiver) = crossbeam_channel::unbounded();
        let loader =
            DefaultFileLoader::new(client.clone(), root.clone(), None, external, sender, true);
        let info = starpls_bazel::client::BazelInfo {
            workspace: root,
            ..Default::default()
        };
        let matches = <CheckCommand as clap::Args>::augment_args(clap::Command::new("check"))
            .try_get_matches_from([
                "check",
                "--type_interface",
                "defs.bzl=external/stubs+/defs.bzli",
            ])
            .unwrap();
        let options = <CheckCommand as clap::FromArgMatches>::from_arg_matches(&matches).unwrap();
        let (analysis, loader) = options
            .prepare_analysis(loader, &info, Default::default())
            .unwrap();
        let mut checker = Checker::new(
            analysis,
            info,
            vec![caller.to_str().unwrap().to_owned()],
            &[],
            loader,
            receiver,
            &options,
        )
        .unwrap();
        let result = checker.check_files().unwrap();
        assert!(result.loads.unresolved.is_empty());
        let diagnostics: Vec<_> = result
            .diagnostics
            .iter()
            .flat_map(|(_, diagnostics)| diagnostics)
            .collect();
        let [diagnostic] = diagnostics.as_slice() else {
            panic!("expected fresh interface type: {diagnostics:?}")
        };
        assert_eq!(diagnostic.id().as_str(), "invalid-argument-type");
        assert_eq!(*client.fetch_requests.lock().unwrap(), ["stubs+"]);
    }

    #[test]
    fn failed_or_incomplete_fetches_terminate_with_load_errors() {
        for mode in ["failed", "partial", "empty", "existing"] {
            let (mut checker, client, external) =
                fetch_checker(&format!("checker-fetch-{mode}"), true);
            if mode == "existing" {
                std::fs::create_dir_all(external.join("rules+")).unwrap();
            }
            if mode == "partial" {
                client.fetch_files.lock().unwrap().insert(
                    "rules+".to_owned(),
                    (external.join("rules+/defs.bzl"), "value = 42\n".to_owned()),
                );
            }
            if matches!(mode, "failed" | "partial") {
                client.fetch_failures.lock().unwrap().insert(
                    "rules+".to_owned(),
                    "download refused by test server".to_owned(),
                );
            }
            let report_path = checker.bazel_info.workspace.join("coverage.json");
            for _ in 0..2 {
                assert!(checker.report_diagnostics(Some(&report_path)).is_err());
                let requests = client.fetch_requests.lock().unwrap();
                assert_eq!(requests.len(), 1, "{mode}: {requests:?}");
                let report: serde_json::Value =
                    serde_json::from_slice(&std::fs::read(&report_path).unwrap()).unwrap();
                assert_eq!(report["complete"], false);
                let loads = report["unresolved_loads"].as_array().unwrap();
                assert_eq!(loads.len(), 2, "{mode}: {loads:?}");
                for load in loads {
                    let message = load["message"].as_str().unwrap();
                    if matches!(mode, "failed" | "partial") {
                        assert!(
                            message.contains("failed to fetch repository @@rules+"),
                            "{mode}: {message}"
                        );
                        assert!(
                            message.contains("download refused by test server"),
                            "{mode}: {message}"
                        );
                    } else {
                        assert!(message.contains("Not found"), "{mode}: {message}");
                    }
                }
            }
        }
    }

    #[test]
    fn fetch_batches_preserve_individual_results_and_do_not_repeat() {
        for failed in [false, true] {
            let (mut checker, client, external) =
                fetch_checker(&format!("checker-fetch-batch-{failed}"), true);
            checker.loader.resolve_repository_mappings(&[String::new()]);
            let extra = checker.bazel_info.workspace.join("extra.bzl");
            std::fs::write(
                &extra,
                "load('@@good+//:defs.bzl', 'good')\nload('@@bad+//:defs.bzl', 'bad')\nprint(good, bad)\n",
            )
            .unwrap();
            checker.load_file(&extra, true, &[], true).unwrap();
            client.fetch_files.lock().unwrap().extend([
                (
                    "rules+".to_owned(),
                    (external.join("rules+/defs.bzl"), "value = 42\n".to_owned()),
                ),
                (
                    "good+".to_owned(),
                    (external.join("good+/defs.bzl"), "good = 42\n".to_owned()),
                ),
                (
                    "bad+".to_owned(),
                    (external.join("bad+/defs.bzl"), "bad = 42\n".to_owned()),
                ),
            ]);
            if failed {
                client.fetch_failures.lock().unwrap().insert(
                    "bad+".to_owned(),
                    "repository authentication failed".to_owned(),
                );
            }
            let report_path = checker.bazel_info.workspace.join("coverage.json");
            for _ in 0..2 {
                let result = checker.report_diagnostics(Some(&report_path));
                assert_eq!(result.ok(), (!failed).then_some(ExitCode::SUCCESS));
                let requests = client.fetch_requests.lock().unwrap();
                assert_eq!(requests.len(), if failed { 6 } else { 3 });
                let batches = client.fetch_batches.lock().unwrap();
                assert_eq!(batches.len(), if failed { 4 } else { 1 });
                assert_eq!(batches[0].len(), 3);
                if failed {
                    assert!(batches[1..].iter().all(|batch| batch.len() == 1));
                }
                let report: serde_json::Value =
                    serde_json::from_slice(&std::fs::read(&report_path).unwrap()).unwrap();
                assert_eq!(report["complete"], !failed);
                let unresolved = report["unresolved_loads"].as_array().unwrap();
                assert_eq!(unresolved.len(), usize::from(failed));
                if failed {
                    assert_eq!(unresolved[0]["module"], "@@bad+//:defs.bzl");
                    assert!(unresolved[0]["message"]
                        .as_str()
                        .unwrap()
                        .contains("repository authentication failed"));
                }
            }
        }
    }

    #[test]
    fn failed_legacy_queries_reject_materialized_sources() {
        let (mut checker, client, external) = fetch_checker("checker-fetch-legacy", false);
        client.fetch_files.lock().unwrap().insert(
            "rules+".to_owned(),
            (external.join("rules+/defs.bzl"), "value = 42\n".to_owned()),
        );
        client.fetch_failures.lock().unwrap().insert(
            "rules+".to_owned(),
            "unrelated package failed to load".to_owned(),
        );
        let report_path = checker.bazel_info.workspace.join("coverage.json");
        for _ in 0..2 {
            assert!(checker.report_diagnostics(Some(&report_path)).is_err());
            assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+"]);
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(&report_path).unwrap()).unwrap();
            assert_eq!(report["complete"], false);
            assert_eq!(report["loaded_dependencies"].as_array().unwrap().len(), 0);
        }
    }

    #[test]
    #[cfg(unix)]
    fn fetched_symlinks_preserve_repository_context() {
        let (mut checker, client, external) = fetch_checker("checker-fetch-symlink", true);
        let physical = checker.bazel_info.workspace.join("physical");
        std::fs::create_dir_all(&physical).unwrap();
        std::fs::write(
            physical.join("defs.bzl"),
            "load('//:helper.bzl', 'value')\n",
        )
        .unwrap();
        std::fs::write(physical.join("helper.bzl"), "value = 42\n").unwrap();
        *client.retarget.lock().unwrap() = Some((external.join("rules+"), physical.clone()));
        checker.load_scope = super::LoadScope::Transitive;
        let graph = checker.check_files().unwrap().loads;
        let snapshot = checker.analysis.snapshot();
        let report = checker
            .coverage_report(&snapshot, &graph, &checker.files, Default::default())
            .unwrap();
        assert!(report.complete);
        assert_eq!(*client.fetch_requests.lock().unwrap(), ["rules+"]);
        assert_eq!(report.loaded_dependencies.len(), 2);
        for file in report.loaded_dependencies {
            assert_eq!(file.repository.as_deref(), Some("rules+"));
            assert!(file.path.starts_with(external.join("rules+")));
        }
    }

    #[test]
    fn file_inventories_preserve_spaces_and_accept_crlf() {
        let mut paths = vec!["BUILD".to_owned()];
        super::read_file_list(
            b"dir with spaces/rules.bzl\r\n\nlast.bzl\n".as_slice(),
            &mut paths,
        )
        .unwrap();
        assert_eq!(paths, ["BUILD", "dir with spaces/rules.bzl", "last.bzl"]);
    }

    #[test]
    fn exclusions_agree_across_recursive_explicit_and_inventory_inputs() {
        let sources = [
            (
                "BUILD",
                "load('//project/sky/repos:defs.bzl', 'value')\nlen(value)\n",
            ),
            ("project/sky/BUILD.bazel", ""),
            ("project/sky/repos/defs.bzl", "value = 42\n"),
            ("project/sky/repos/deep/bad.bzl", "excluded_name\n"),
            ("project/sky/repos_extra/bad.bzl", "selected_name\n"),
            ("other/repos/bad.bzl", "def broken(:\n"),
            ("project/fragment.BUILD.bazel", "excluded_name\n"),
            ("other/fragment.BUILD.bazel", "selected_name\n"),
            ("cache/deep/bad.bzl", "excluded_name\n"),
            ("other/cache/deep/bad.bzl", "excluded_name\n"),
            ("only.bzl", "excluded_name\n"),
            ("other/only.bzl", "selected_name\n"),
        ];
        for mode in ["recursive", "explicit", "inventory"] {
            let inventory = sources
                .iter()
                .map(|(path, _)| *path)
                .collect::<Vec<_>>()
                .join("\n");
            let mut inputs = sources.to_vec();
            inputs.push(("inputs.txt", &inventory));
            let mut options = CheckCommand {
                ignore_patterns: [
                    "project/sky/unused/../repos/",
                    "./project/fragment.BUILD.bazel",
                    "cache",
                    "./only.bzl",
                ]
                .map(str::to_owned)
                .to_vec(),
                ..Default::default()
            };
            match mode {
                "recursive" => options.paths.push(".".to_owned()),
                "explicit" => {
                    options.paths = sources.iter().map(|(path, _)| (*path).to_owned()).collect();
                    // Input normalization must not turn the lexical parent into an exclusion.
                    options
                        .paths
                        .push("project/sky/repos/../BUILD.bazel".to_owned());
                }
                "inventory" => options.files_from = Some("inputs.txt".into()),
                _ => unreachable!(),
            }
            let mut checker =
                local_checker_with_options(&format!("checker-exclusions-{mode}"), &inputs, options);
            let root = checker.bazel_info.workspace.clone();
            let report_path = root.join("coverage.json");
            assert_eq!(
                checker.report_diagnostics(Some(&report_path)).unwrap(),
                ExitCode::FAILURE
            );
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
            let selected: std::collections::BTreeSet<_> = report["selected_files"]
                .as_array()
                .unwrap()
                .iter()
                .map(|file| file["path"].as_str().unwrap().to_owned())
                .collect();
            let expected = [
                "BUILD",
                "project/sky/BUILD.bazel",
                "project/sky/repos_extra/bad.bzl",
                "other/repos/bad.bzl",
                "other/fragment.BUILD.bazel",
                "other/only.bzl",
            ]
            .map(|path| root.join(path).to_str().unwrap().to_owned())
            .into_iter()
            .collect();
            assert_eq!(selected, expected, "{mode}: {report}");
            assert_eq!(
                report["checked_files"].as_array().unwrap().len(),
                selected.len()
            );
            assert_eq!(report["complete"], true, "{report}");
            assert_eq!(report["loaded_dependencies"].as_array().unwrap().len(), 1);
            assert_eq!(
                report["loaded_dependencies"][0]["path"],
                root.join("project/sky/repos/defs.bzl").to_str().unwrap()
            );
            let excluded = if mode == "recursive" {
                "project/sky/repos"
            } else {
                "project/sky/repos/deep/bad.bzl"
            };
            assert_eq!(
                report["excluded_inputs"][root.join(excluded).to_str().unwrap()],
                "ignored"
            );
            let checked = checker.check_files().unwrap();
            let snapshot = checker.analysis.snapshot();
            for (file, diagnostics) in &checked.diagnostics {
                if snapshot.path(*file) == root.join("project/sky/BUILD.bazel") {
                    assert!(diagnostics.is_empty(), "{diagnostics:?}");
                } else {
                    assert!(
                        !diagnostics.is_empty(),
                        "missing diagnostics for {}",
                        snapshot.path(*file).display()
                    );
                }
                if snapshot.path(*file) == root.join("BUILD") {
                    assert!(
                        diagnostics
                            .iter()
                            .any(|d| d.id().as_str() == "invalid-argument-type"),
                        "{diagnostics:?}"
                    );
                }
            }
            drop(snapshot);
            std::fs::remove_dir_all(root).unwrap();
        }
    }

    #[test]
    fn exclusions_preserve_stub_contracts() {
        let matches = <CheckCommand as clap::Args>::augment_args(clap::Command::new("check"))
            .try_get_matches_from([
                "check",
                "BUILD",
                "--type_interface",
                "impl/hidden.bzl=types/hidden.bzli",
                "--type_interface",
                "other/hidden.bzl=types/other.bzli",
                "--type_interface",
                "impl/unused.bzl=types/unused.bzli",
                "--ignore_pattern",
                "impl/",
                "--ignore_pattern",
                "types/",
                "--audit-loads",
            ])
            .unwrap();
        let options = <CheckCommand as clap::FromArgMatches>::from_arg_matches(&matches).unwrap();
        let mut checker = local_checker_with_options(
            "checker-excluded-stub-contracts",
            &[
                ("BUILD", "load('//impl:hidden.bzl', 'value')\nlen(value)\n"),
                ("impl/hidden.bzl", "value = 'wrong'\n"),
                (
                    "impl/unused.bzl",
                    "load(':missing.bzl', 'unused')\nvalue = 'wrong'\n",
                ),
                ("types/unused.bzli", "value: int\n"),
                (
                    "types/hidden.bzli",
                    "load('//:types/helper.bzli', 'Value')\nvalue: Value\nunrelated = missing\n",
                ),
                (
                    "types/helper.bzli",
                    "class Value(Protocol):\n    def marker(self) -> int: ...\n",
                ),
                ("other/hidden.bzl", "value = 'wrong'\n"),
                ("types/other.bzli", "value: int\n"),
            ],
            options,
        );
        let root = checker.bazel_info.workspace.clone();
        assert_eq!(checker.files.len(), 1);
        checker.load_scope = super::LoadScope::Requested;
        let checked = checker.check_files().unwrap();
        let [(file, diagnostics)] = checked.diagnostics.as_slice() else {
            panic!("expected only selected caller diagnostics");
        };
        let snapshot = checker.analysis.snapshot();
        assert_eq!(snapshot.path(*file), root.join("BUILD"));
        let requested = checker.loader.recorded_loads();
        assert!(
            requested.iter().any(|(file, module)| {
                snapshot.path(*file) == root.join("types/hidden.bzli")
                    && module == "//:types/helper.bzli"
            }),
            "interface helper was not requested: {requested:?}"
        );
        assert!(
            checked.loads.unresolved.is_empty(),
            "{:?}",
            checked.loads.unresolved
        );
        assert!(
            diagnostics
                .iter()
                .any(|d| d.id().as_str() == "invalid-argument-type"),
            "{diagnostics:?}"
        );
        let dependencies: Vec<_> = checked
            .loads
            .files
            .iter()
            .map(|file| snapshot.path(*file))
            .collect();
        assert!(
            dependencies.contains(&root.join("types/helper.bzli").as_path()),
            "excluded interface helper was not loaded: {dependencies:?}"
        );
        drop(snapshot);
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn interface_load_graph_visits_all_requested_sources() {
        let mut checker = local_checker_with_options(
            "checker-interface-requested-sources",
            &[
                (
                    "sty.toml",
                    "[type-interfaces]\n'a.bzl'='shared.bzli'\n'b.bzl'='shared.bzli'\n",
                ),
                ("shared.bzli", "value: int\n"),
                (
                    "a.bzl",
                    "load(':missing-a.bzl', 'loaded')\nvalue = loaded\n",
                ),
                (
                    "b.bzl",
                    "load(':missing-b.bzl', 'loaded')\nvalue = loaded\n",
                ),
            ],
            CheckCommand::default(),
        );
        assert_eq!(checker.files.len(), 1);
        let pairs = checker.analysis.type_interface_pairs();
        let snapshot = checker.analysis.snapshot();
        for (source, _) in &pairs {
            snapshot.diagnostics(*source).unwrap();
        }
        drop(snapshot);

        let graph = checker.load_graph([]).unwrap();
        let expected: Vec<_> = checker
            .files
            .iter()
            .copied()
            .chain(pairs.iter().map(|(source, _)| *source))
            .collect();
        assert_eq!(graph.files.into_iter().collect::<Vec<_>>(), expected);
        assert_eq!(graph.unresolved.len(), 2);
        std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
    }

    #[test]
    fn repository_proxy_dependencies_follow_active_source_revision() {
        let source = concat!(
            "selected = use_repo_rule('//:rules.bzl', 'ordinary')\n",
            "selected(name='example')\n",
            "missing = use_repo_rule('//:missing.bzl', 'ordinary')\n",
            "missing(name='missing')\n",
        );
        let mut checker = local_checker_with_options(
            "checker-repository-proxy-dependencies",
            &[
                ("BUILD", ""),
                ("MODULE.bazel", source),
                ("rules.bzl", "def ordinary(name): pass\n"),
            ],
            CheckCommand {
                paths: vec!["MODULE.bazel".to_owned()],
                ..Default::default()
            },
        );
        let checked = checker.check_files().unwrap();
        let [(module, diagnostics)] = checked.diagnostics.as_slice() else {
            panic!("expected one selected MODULE file");
        };
        assert_eq!(
            diagnostics
                .iter()
                .map(|diagnostic| diagnostic.id().as_str())
                .collect::<Vec<_>>(),
            ["invalid-argument-type", "load-error"],
        );
        let [unresolved] = checked.loads.unresolved[module].as_slice() else {
            panic!("expected the active missing repository rule source");
        };
        assert_eq!(unresolved.module.as_ref(), "//:missing.bzl");
        assert_eq!(
            &source[unresolved.range],
            "use_repo_rule('//:missing.bzl', 'ordinary')"
        );
        let snapshot = checker.analysis.snapshot();
        assert!(checked
            .loads
            .files
            .iter()
            .any(|file| snapshot.path(*file) == checker.bazel_info.workspace.join("rules.bzl")));
        drop(snapshot);

        let module = *module;
        checker.analysis.update_file(module, String::new());
        let checked = checker.check_files().unwrap();
        assert!(checked.diagnostics[0].1.is_empty());
        assert_eq!(
            checked.loads.files.into_iter().collect::<Vec<_>>(),
            [module]
        );
        assert!(checked.loads.unresolved.is_empty());
        std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
    }

    #[test]
    fn repository_proxy_report_preserves_distinct_missing_selector_sites() {
        let source = concat!(
            "choose = use_repo_rule\n",
            "first = use_repo_rule('//:missing.bzl', 'first')\n",
            "first(name='first')\n",
            "first(name='repeated')\n",
            "second = choose('//:missing.bzl', 'second')\n",
            "alias = second\n",
            "alias(name='second')\n",
            "inactive = choose('//:missing.bzl', 'inactive')\n",
            "inactive(name='dev', dev_dependency=True)\n",
            "if False:\n    inactive(name='unreachable')\n",
            "value = inactive(name='skipped') if False else None\n",
        );
        let mut checker = local_checker_with_options(
            "checker-repository-proxy-distinct-sites",
            &[("MODULE.bazel", source)],
            CheckCommand {
                paths: vec!["MODULE.bazel".to_owned()],
                ..Default::default()
            },
        );
        for _ in 0..2 {
            let checked = checker.check_files().unwrap();
            let [(module, _)] = checked.diagnostics.as_slice() else {
                panic!("expected one selected MODULE file");
            };
            assert_eq!(
                checked.loads.unresolved[module]
                    .iter()
                    .map(|edge| &source[edge.range])
                    .collect::<Vec<_>>(),
                [
                    "use_repo_rule('//:missing.bzl', 'first')",
                    "choose('//:missing.bzl', 'second')",
                ]
            );
        }
        std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
    }

    #[test]
    fn repository_proxy_report_refreshes_resolved_dependencies() {
        let mut checker = local_checker_with_options(
            "checker-repository-proxy-resolved-dependency",
            &[(
                "MODULE.bazel",
                "selected = use_repo_rule('//:missing.bzl', 'selected')\nselected(name='example')\n",
            )],
            CheckCommand {
                paths: vec!["MODULE.bazel".to_owned()],
                ..Default::default()
            },
        );
        let checked = checker.check_files().unwrap();
        assert_eq!(checked.loads.unresolved.len(), 1);
        let dependency = checker.bazel_info.workspace.join("missing.bzl");
        std::fs::write(&dependency, "def selected(name): pass\n").unwrap();
        checker.analysis.invalidate_loads();
        let checked = checker.check_files().unwrap();
        assert!(
            checked.loads.unresolved.is_empty(),
            "{:?}",
            checked.loads.unresolved
        );
        let snapshot = checker.analysis.snapshot();
        assert!(checked
            .loads
            .files
            .iter()
            .any(|file| snapshot.path(*file) == dependency));
        assert_eq!(
            checked.diagnostics[0].1[0].id().as_str(),
            "invalid-argument-type"
        );
        drop(snapshot);
        std::fs::remove_dir_all(checker.bazel_info.workspace).unwrap();
    }

    #[test]
    fn exclusion_paths_must_stay_workspace_relative() {
        let workspace = std::env::current_dir().unwrap();
        for pattern in [
            "../outside",
            "nested/../../outside",
            workspace.to_str().unwrap(),
        ] {
            assert!(
                super::IgnoredPaths::default()
                    .add_workspace_path(&workspace, pattern)
                    .is_err(),
                "{pattern}"
            );
        }
    }

    #[test]
    fn excluded_dependencies_still_report_requested_load_failures() {
        let mut checker = local_checker_with_options(
            "checker-excluded-load-failure",
            &[
                (
                    "BUILD",
                    "load('//ignored:defs.bzl', 'value')\nprint(value)\n",
                ),
                (
                    "ignored/defs.bzl",
                    "load(':missing.bzl', 'imported')\nvalue = imported\n",
                ),
            ],
            CheckCommand {
                paths: vec!["BUILD".to_owned(), "ignored/defs.bzl".to_owned()],
                ignore_patterns: vec!["./ignored".to_owned()],
                ..Default::default()
            },
        );
        let root = checker.bazel_info.workspace.clone();
        let report_path = root.join("coverage.json");
        assert!(checker.report_diagnostics(Some(&report_path)).is_err());
        let report: serde_json::Value =
            serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
        assert_eq!(report["complete"], false);
        assert_eq!(report["unresolved_loads"][0]["module"], ":missing.bzl");
        assert_eq!(
            report["excluded_inputs"][root.join("ignored/defs.bzl").to_str().unwrap()],
            "ignored"
        );
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn coverage_reports_transitive_failures_and_completed_roots() {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
            .join("checker-coverage");
        std::fs::create_dir_all(&root).unwrap();
        std::fs::write(root.join("BUILD"), "load(':dep.bzl')\n").unwrap();
        std::fs::write(root.join("dep.bzl"), "load(':missing.bzl')\n").unwrap();
        std::fs::write(root.join("deploy.star"), "fail('excluded')\n").unwrap();
        std::fs::write(root.join("template.bzl.in"), "@@template@@\n").unwrap();
        let (sender, receiver) = crossbeam_channel::unbounded();
        let loader = DefaultFileLoader::new(
            Arc::new(TestBazelClient::default()),
            root.clone(),
            None,
            None,
            sender,
            false,
        );
        let info = starpls_bazel::client::BazelInfo {
            workspace: root.clone(),
            ..Default::default()
        };
        let options = CheckCommand {
            bazel_only: true,
            audit_loads: true,
            ..Default::default()
        };
        let (analysis, loader) = options
            .prepare_analysis(loader, &info, Default::default())
            .unwrap();
        let paths = [
            "BUILD",
            "BUILD",
            "deploy.star",
            "template.bzl.in",
            "absent.bzl",
        ]
        .map(|path| root.join(path).to_str().unwrap().to_owned())
        .to_vec();
        let mut checker =
            Checker::new(analysis, info, paths, &["star"], loader, receiver, &options).unwrap();
        let report_path = root.join("coverage.json");
        assert!(checker.report_diagnostics(Some(&report_path)).is_err());
        let report: serde_json::Value =
            serde_json::from_slice(&std::fs::read(report_path).unwrap()).unwrap();
        assert_eq!(report["complete"], false);
        assert_eq!(report["selected_files"].as_array().unwrap().len(), 1);
        assert_eq!(report["checked_files"].as_array().unwrap().len(), 1);
        assert_eq!(report["loaded_dependencies"].as_array().unwrap().len(), 1);
        assert_eq!(report["input_errors"].as_array().unwrap().len(), 1);
        let loads = report["unresolved_loads"].as_array().unwrap();
        let [load] = loads.as_slice() else {
            panic!("expected transitive failure: {loads:?}");
        };
        assert_eq!(load["module"], ":missing.bzl");
        assert!(load["source"]["path"]
            .as_str()
            .unwrap()
            .ends_with("/dep.bzl"));
        assert_eq!(
            report["excluded_inputs"][root.join("deploy.star").to_str().unwrap()],
            "not_bazel"
        );
        assert_eq!(
            report["excluded_inputs"][root.join("template.bzl.in").to_str().unwrap()],
            "unsupported_file"
        );
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn recursive_bazel_inputs_follow_package_boundaries() {
        let discovered = [
            "BUILD.bazel",
            "BUILD.bzli",
            "MODULE.bazel",
            "pkg/BUILD",
            ".github/rules/BUILD",
            ".buildkite/rules.bzl",
            "embedded/BUILD.bazel",
            "embedded/rules.bzl",
            "loose/defs.bzl",
            "loose/tools/BUILD",
            "vendor/cache2/kept.bzl",
            "other/vendor/cache/kept.bzl",
            "parts/deps.MODULE.bazel",
        ];
        let named = [
            "BUILD",
            "vendor/cache/ignored.bzl",
            "archive/pkg.BUILD",
            "archive/pkg.BUILD.bazel",
        ];
        let invalid = [
            ".buildkite/rules.bzl",
            "embedded/rules.bzl",
            "loose/defs.bzl",
        ];
        let sources: Vec<_> = discovered
            .iter()
            .map(|path| {
                (
                    *path,
                    if invalid.contains(path) {
                        "def f() -> int:\n    return 'wrong'\n"
                    } else {
                        ""
                    },
                )
            })
            .chain(named.iter().map(|path| (*path, "undefined_name\n")))
            .chain([(".bazelignore", "# generated sources\r\nvendor/cache\r\n")])
            .chain([
                ("embedded/REPO.bazel", ""),
                ("embedded/MODULE.bazel", ""),
                ("loose/MODULE.bazel", ""),
                (".cache/downloaded.bzl", "undefined_name\n"),
                ("vendor/cache/MODULE.bazel", ""),
                ("vendor/cache/BUILD.bazel", ""),
            ])
            .collect();
        for (case, paths, expected) in [
            ("recursive", vec!["."], discovered.to_vec()),
            ("explicit", named.to_vec(), named.to_vec()),
            (
                "mixed",
                [&["."][..], &named].concat(),
                [&discovered[..], &named].concat(),
            ),
        ] {
            let mut checker = local_checker_with_options(
                &format!("bazel-package-inputs-{case}"),
                &sources,
                CheckCommand {
                    bazel_only: true,
                    paths: paths.iter().map(|path| (*path).to_owned()).collect(),
                    ..Default::default()
                },
            );
            let checked = checker.check_files().unwrap();
            let snapshot = checker.analysis.snapshot();
            let root = &checker.bazel_info.workspace;
            let mut actual = std::collections::BTreeSet::new();
            for (file, diagnostics) in checked.diagnostics {
                let path = snapshot
                    .path(file)
                    .strip_prefix(root)
                    .unwrap()
                    .to_str()
                    .unwrap();
                assert_eq!(
                    diagnostics.is_empty(),
                    discovered.contains(&path) && !invalid.contains(&path),
                    "{path}: {diagnostics:?}"
                );
                assert!(
                    !checker.exclusions.contains_key(&root.join(path)),
                    "{path} was checked"
                );
                actual.insert(path.to_owned());
            }
            assert_eq!(
                actual,
                expected.into_iter().map(str::to_owned).collect(),
                "{case}"
            );
        }
    }

    #[test]
    fn tracked_bzl_checks_new_sources_in_their_own_workspace() {
        let name = "tracked-bzl-workspaces";
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap()).join(name);
        let sources = [
            ("MODULE.bazel", ""),
            (".bazelignore", "vendor/\n"),
            ("lib/macros with spaces.bzl", ""),
            ("vendor/macro.bzl", ""),
            ("gazelle/WORKSPACE", ""),
            ("gazelle/setup.bzl", ""),
            ("gazelle/testdata/REPO.bazel", ""),
            ("gazelle/testdata/parser.bzl", ""),
        ];
        for (name, contents) in sources {
            let path = root.join(name);
            std::fs::create_dir_all(path.parent().unwrap()).unwrap();
            std::fs::write(path, contents).unwrap();
        }
        let git = |args: &[&str]| {
            let output = std::process::Command::new("git")
                .current_dir(&root)
                .args(args)
                .output()
                .unwrap();
            assert!(
                output.status.success(),
                "{}",
                String::from_utf8_lossy(&output.stderr)
            );
        };
        git(&["init", "-q"]);
        git(&["add", "."]);
        std::fs::write(root.join("new.bzl"), "def f() -> int: return 'wrong'\n").unwrap();
        assert_eq!(
            super::tracked_bzl_paths(&root).unwrap(),
            [root.join("lib/macros with spaces.bzl").to_str().unwrap()]
        );
        assert_eq!(
            super::tracked_bzl_paths(&root.join("gazelle")).unwrap(),
            [root.join("gazelle/setup.bzl").to_str().unwrap()]
        );
        git(&["add", "new.bzl"]);
        let mut checker = local_checker_with_options(
            name,
            &[],
            CheckCommand {
                tracked_bzl: true,
                ..Default::default()
            },
        );
        let mut output = Vec::new();
        let status = checker
            .report_diagnostics_to(None, &mut output, &mut Vec::new())
            .unwrap();
        assert_eq!(status, std::process::ExitCode::FAILURE);
        let output = String::from_utf8(output).unwrap();
        assert!(
            output.contains("new.bzl") && output.contains("invalid-explicit-return"),
            "{output}"
        );
    }

    #[test]
    fn recursive_selection_records_nested_repository_boundaries() {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
            .join("checker-selection");
        std::fs::create_dir_all(root.join("nested")).unwrap();
        std::fs::write(root.join("BUILD"), "").unwrap();
        std::fs::write(root.join("nested/MODULE.bazel"), "").unwrap();
        std::fs::write(root.join("nested/defs.bzl"), "").unwrap();
        let (sender, receiver) = crossbeam_channel::unbounded();
        let loader = DefaultFileLoader::new(
            Arc::new(TestBazelClient::default()),
            root.clone(),
            None,
            None,
            sender,
            false,
        );
        let info = starpls_bazel::client::BazelInfo {
            workspace: root.clone(),
            ..Default::default()
        };
        let options = CheckCommand::default();
        let (analysis, loader) = options
            .prepare_analysis(loader, &info, Default::default())
            .unwrap();
        let checker = Checker::new(
            analysis,
            info,
            vec![root.to_str().unwrap().to_owned()],
            &[],
            loader,
            receiver,
            &options,
        )
        .unwrap();
        assert_eq!(checker.files.len(), 1);
        assert!(matches!(
            checker.exclusions.get(&root.join("nested")),
            Some(super::Exclusion::NestedRepository)
        ));
        std::fs::remove_dir_all(root).unwrap();
    }

    #[cfg(unix)]
    #[test]
    fn recursive_bazel_inputs_check_an_installed_directory_symlink() {
        let (checker, _, external) = fetch_checker("installed-directory-symlink", true);
        let root = checker.bazel_info.workspace.clone();
        std::fs::write(root.join("MODULE.bazel"), "").unwrap();
        let source = root.join("archive");
        std::fs::create_dir_all(source.join("shared")).unwrap();
        std::fs::write(source.join("BUILD.bazel"), "").unwrap();
        std::fs::write(
            source.join("defs.bzl"),
            "def f() -> int:\n    return 'wrong'\n",
        )
        .unwrap();
        std::fs::write(source.join("shared/rust.MODULE.bazel"), "undefined_name\n").unwrap();
        std::fs::write(source.join("named.MODULE.bazel"), "undefined_name\n").unwrap();
        std::fs::write(source.join(".bazelignore"), "generated\n").unwrap();
        std::fs::create_dir(source.join("generated")).unwrap();
        std::fs::write(source.join("generated/defs.bzl"), "undefined_name\n").unwrap();
        let link = external.join("rules+");
        std::os::unix::fs::symlink(&source, &link).unwrap();
        std::os::unix::fs::symlink(&source, source.join("loop")).unwrap();
        let options = CheckCommand {
            bazel_only: true,
            ..Default::default()
        };
        let mut checker = Checker::new(
            checker.analysis,
            checker.bazel_info,
            vec![
                link.to_str().unwrap().to_owned(),
                link.join("named.MODULE.bazel").to_str().unwrap().to_owned(),
            ],
            &[],
            checker.loader,
            checker.fetch_repo_receiver,
            &options,
        )
        .unwrap();
        assert!(checker.input_errors.is_empty());
        assert!(matches!(
            checker
                .exclusions
                .get(&link.join("shared/rust.MODULE.bazel")),
            Some(super::Exclusion::InactiveRepositoryFile)
        ));
        let checked = checker.check_files().unwrap();
        let snapshot = checker.analysis.snapshot();
        let files: std::collections::BTreeMap<_, _> = checked
            .diagnostics
            .into_iter()
            .map(|(file, diagnostics)| (snapshot.path(file).to_path_buf(), diagnostics))
            .collect();
        assert_eq!(files.len(), 3, "{files:?}");
        assert!(!files[&link.join("named.MODULE.bazel")].is_empty());
        assert!(files[&link.join("defs.bzl")]
            .iter()
            .any(|diagnostic| diagnostic.id().as_str() == "invalid-explicit-return"));
        std::fs::remove_dir_all(root).unwrap();
    }

    #[cfg(unix)]
    #[test]
    fn recursive_bazel_inputs_check_file_symlinks() {
        let name = "recursive-source-symlinks";
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap()).join(name);
        std::fs::create_dir_all(root.join(".git")).unwrap();
        for (target, link) in [
            (".git/build", "BUILD.bazel"),
            (".git/implementation", "defs.bzl"),
            (".git", "linked-directory"),
        ] {
            std::os::unix::fs::symlink(target, root.join(link)).unwrap();
        }
        let mut checker = local_checker_with_options(
            name,
            &[
                (".git/build", ""),
                (
                    ".git/implementation",
                    "def f() -> int:\n    return 'wrong'\n",
                ),
                (".git/not_selected.bzl", "undefined_name\n"),
                ("BUILD", "undefined_name\n"),
            ],
            CheckCommand {
                paths: vec![".".to_owned()],
                bazel_only: true,
                check_interface_sources: true,
                ..Default::default()
            },
        );
        let checked = checker.check_files().unwrap();
        let snapshot = checker.analysis.snapshot();
        let files: std::collections::BTreeMap<_, _> = checked
            .diagnostics
            .into_iter()
            .map(|(file, diagnostics)| (snapshot.path(file).to_path_buf(), diagnostics))
            .collect();
        assert_eq!(files.len(), 2, "{files:?}");
        assert!(files[&root.join("BUILD.bazel")].is_empty());
        assert!(files[&root.join("defs.bzl")]
            .iter()
            .any(|diagnostic| diagnostic.id().as_str() == "invalid-explicit-return"));
    }

    #[cfg(unix)]
    #[test]
    fn explicit_source_symlinks_are_checked_and_unsupported_paths_fail() {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
            .join("checker-explicit-paths");
        std::fs::create_dir_all(&root).unwrap();
        std::fs::write(root.join("overlay.txt"), "value = 1\n").unwrap();
        std::fs::write(root.join("unsupported.py"), "value = 1\n").unwrap();
        std::os::unix::fs::symlink(root.join("overlay.txt"), root.join("BUILD.bazel")).unwrap();
        std::os::unix::fs::symlink("missing", root.join("broken.bzl")).unwrap();
        let (sender, receiver) = crossbeam_channel::unbounded();
        let loader = DefaultFileLoader::new(
            Arc::new(TestBazelClient::default()),
            root.clone(),
            None,
            None,
            sender,
            false,
        );
        let info = starpls_bazel::client::BazelInfo {
            workspace: root.clone(),
            ..Default::default()
        };
        let options = CheckCommand::default();
        let (analysis, loader) = options
            .prepare_analysis(loader, &info, Default::default())
            .unwrap();
        let paths = ["BUILD.bazel", "unsupported.py", "broken.bzl"]
            .map(|name| root.join(name).to_str().unwrap().to_owned())
            .to_vec();
        let mut checker =
            Checker::new(analysis, info, paths, &[], loader, receiver, &options).unwrap();
        assert_eq!(checker.files.len(), 1);
        assert_eq!(
            checker.files.iter().next().unwrap().api_context(),
            Some(starpls_bazel::APIContext::Build)
        );
        assert_eq!(checker.input_errors.len(), 2);
        assert!(checker
            .input_errors
            .iter()
            .any(|error| error.path == root.join("broken.bzl")));
        checker.load_scope = super::LoadScope::Transitive;
        let graph = checker.check_files().unwrap().loads;
        let snapshot = checker.analysis.snapshot();
        let report = checker
            .coverage_report(&snapshot, &graph, &checker.files, Default::default())
            .unwrap();
        assert!(!report.complete);
        assert_eq!(
            report.checked_files.first().unwrap().path,
            root.join("BUILD.bazel")
        );
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn unavailable_repository_context_remains_incomplete_without_queued_work() {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
            .join("checker-pending");
        std::fs::create_dir_all(&root).unwrap();
        std::fs::write(root.join("BUILD"), "load('@unknown//:defs.bzl')\n").unwrap();
        let (sender, receiver) = crossbeam_channel::unbounded();
        let loader = DefaultFileLoader::new(
            Arc::new(TestBazelClient::default()),
            root.clone(),
            None,
            None,
            sender,
            true,
        );
        let info = starpls_bazel::client::BazelInfo {
            workspace: root.clone(),
            ..Default::default()
        };
        let options = CheckCommand::default();
        let (analysis, loader) = options
            .prepare_analysis(loader, &info, Default::default())
            .unwrap();
        let mut checker = Checker::new(
            analysis,
            info,
            vec![root.join("BUILD").to_str().unwrap().to_owned()],
            &[],
            loader,
            receiver,
            &options,
        )
        .unwrap();
        let graph = checker.check_files().unwrap().loads;
        assert!(checker.loader.pending_repository_mappings().is_empty());
        let report = checker
            .coverage_report(
                &checker.analysis.snapshot(),
                &graph,
                &checker.files,
                Default::default(),
            )
            .unwrap();
        assert!(!report.complete);
        let [load] = report.unresolved_loads.as_slice() else {
            panic!("expected unresolved load");
        };
        assert_eq!(load.module.as_ref(), "@unknown//:defs.bzl");
        assert_eq!(load.message, "load resolution is still pending");
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn local_stub_checks_its_installed_declarations() {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
            .join("checker-owned-stub");
        let workspace = root.join("workspace");
        let external = root.join("external");
        let repository = external.join("rules+");
        std::fs::create_dir_all(&workspace).unwrap();
        std::fs::create_dir_all(&repository).unwrap();
        std::fs::write(repository.join("BUILD.bazel"), "").unwrap();
        std::fs::write(
            workspace.join("sty.toml"),
            "[[stub-packages]]\nmanifest='stubs.toml'\n[rules]\nstrict='error'\n",
        )
        .unwrap();
        std::fs::write(
            workspace.join("stubs.toml"),
            r#"format-version = 1
[source]
repository = "@rules"
module = "rules"
versions = ["1"]
[files]
"impl.bzl" = "impl.bzli"
"#,
        )
        .unwrap();
        std::fs::write(
            workspace.join("impl.bzli"),
            "\
type Text = str
ACTUAL: Text
RE_EXPORTED: Text
PACKED: Text
FUNCTION: str
LOADED_ONLY: str
MISSING: str
def good(value: str) -> str: ...
def bad(value: str) -> str: ...
def calls(value: str) -> str: ...
def dynamic(value: str) -> str: ...
def alias(value: str) -> str: ...
def removed() -> str: ...
",
        )
        .unwrap();
        std::fs::write(
            repository.join("helper.bzl"),
            "VALUE = 'value'\nLOADED_ONLY = 'local to the importing file'\ndef untyped(value): return value\n",
        )
        .unwrap();
        std::fs::write(
            repository.join("impl.bzl"),
            r#"load(":helper.bzl", "LOADED_ONLY", "untyped", _value = "VALUE")
ACTUAL = "text"
RE_EXPORTED = _value
PACKED, _unused = ("text", None)
def FUNCTION(): return "text"
def unrelated(): return 42 + "private"
def good(value):
    untyped(0)
    return value
def bad(value): return 42
def calls(value): return good(42)
def dynamic(value): return untyped(value)
alias = untyped
"#,
        )
        .unwrap();
        let caller = workspace.join("caller.bzl");
        std::fs::write(
            &caller,
            "load('@rules//:impl.bzl', 'good')\nvalue = good(42)\n",
        )
        .unwrap();
        let mut client = TestBazelClient::default();
        client.selected_modules.insert(
            "rules+".into(),
            starpls_bazel::client::SelectedModule {
                name: "rules".into(),
                version: Some("1".into()),
            },
        );
        let client = Arc::new(client);
        let mut implicit_diagnostics = Vec::new();
        for (local, all, explicit) in [
            (true, false, false),
            (false, true, false),
            (true, false, true),
            (false, false, true),
        ] {
            let (sender, receiver) = crossbeam_channel::unbounded();
            let loader = DefaultFileLoader::new(
                client.clone(),
                workspace.clone(),
                None,
                external.clone(),
                sender,
                true,
            );
            let info = starpls_bazel::client::BazelInfo {
                workspace: workspace.clone(),
                ..Default::default()
            };
            let mut paths = vec![caller.to_str().unwrap().to_owned()];
            if explicit {
                paths.push("@@rules+//:impl.bzl".into());
            }
            let options = CheckCommand {
                check_local_interface_sources: local,
                check_interface_sources: all,
                ..Default::default()
            };
            let (analysis, loader) = options
                .prepare_analysis(loader, &info, Default::default())
                .unwrap();
            let mut checker =
                Checker::new(analysis, info, paths, &[], loader, receiver, &options).unwrap();
            assert!(
                checker.input_errors.is_empty(),
                "local={local} all={all} explicit={explicit}: {}",
                serde_json::to_string(&checker.input_errors).unwrap()
            );
            let result = checker.check_files().unwrap();
            let snapshot = checker.analysis.snapshot();
            let mut diagnostics: Vec<_> = result
                .diagnostics
                .iter()
                .flat_map(|(file, diagnostics)| {
                    let path = snapshot.path(*file).file_name().unwrap();
                    diagnostics.iter().map(move |diagnostic| {
                        (
                            path.to_str().unwrap().to_owned(),
                            diagnostic.id().as_str().to_owned(),
                            diagnostic.headline_message().to_string(),
                        )
                    })
                })
                .collect();
            diagnostics.sort();
            if all || explicit {
                assert!(
                    implicit_diagnostics
                        .iter()
                        .all(|diagnostic| diagnostics.contains(diagnostic)),
                    "local={local} all={all} explicit={explicit}: {diagnostics:?}"
                );
                assert!(
                    diagnostics
                        .iter()
                        .any(|(_, id, _)| id == "unsupported-operator"),
                    "local={local} all={all} explicit={explicit}: {diagnostics:?}"
                );
                continue;
            }
            let codes: Vec<_> = diagnostics
                .iter()
                .map(|(path, id, _)| (path.as_str(), id.as_str()))
                .collect();
            assert_eq!(
                codes,
                [
                    ("caller.bzl", "invalid-argument-type"),
                    ("impl.bzl", "invalid-argument-type"),
                    ("impl.bzl", "invalid-explicit-return"),
                    ("impl.bzl", "invalid-function-interface"),
                    ("impl.bzl", "invalid-function-interface"),
                    ("impl.bzl", "invalid-value-interface"),
                    ("impl.bzl", "invalid-value-interface"),
                    ("impl.bzl", "invalid-value-interface"),
                    ("impl.bzl", "unsound-return"),
                ],
                "local={local} all={all} explicit={explicit}: {diagnostics:?}"
            );
            for name in ["FUNCTION", "LOADED_ONLY", "MISSING"] {
                assert!(
                    diagnostics
                        .iter()
                        .any(|(_, id, message)| *id == "invalid-value-interface"
                            && message.contains(name)),
                    "local={local} all={all} explicit={explicit}: {diagnostics:?}"
                );
            }
            implicit_diagnostics = diagnostics;
        }
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn interface_sources_select_external_package_implementations() {
        let root = std::path::PathBuf::from(std::env::var_os("TEST_TMPDIR").unwrap())
            .join("checker-stub-graph");
        let workspace = root.join("workspace");
        let external = root.join("external");
        for path in [
            &workspace,
            &external.join("stubs+"),
            &external.join("rules+"),
        ] {
            std::fs::create_dir_all(path).unwrap();
        }
        std::fs::write(
            workspace.join("sty.toml"),
            "[[stub-packages]]\nmanifest='@stubs//:package.toml'\nallow-unversioned=true\n",
        )
        .unwrap();
        std::fs::write(external.join("stubs+/package.toml"),
            "format-version=1\n[source]\nrepository='@dep'\nmodule='rules'\nversions=['1']\n[files]\n'defs.bzl'='defs.bzli'\n'good.bzl'='defs.bzli'\n").unwrap();
        std::fs::write(
            external.join("stubs+/defs.bzli"),
            "def value() -> int: ...\n",
        )
        .unwrap();
        std::fs::write(
            external.join("rules+/defs.bzl"),
            "load('@dep//:value.bzl', 'helper')\ndef value(): return str(helper)\n",
        )
        .unwrap();
        std::fs::write(external.join("rules+/good.bzl"), "def value(): return 1\n").unwrap();
        let client = Arc::new(TestBazelClient::default());
        client.fetch_files.lock().unwrap().insert(
            "wrong+".to_owned(),
            (
                external.join("wrong+/value.bzl"),
                "helper = 42\n".to_owned(),
            ),
        );
        let (sender, receiver) = crossbeam_channel::unbounded();
        let loader = DefaultFileLoader::new(
            client.clone(),
            workspace.clone(),
            None,
            external,
            sender,
            true,
        );
        let info = starpls_bazel::client::BazelInfo {
            workspace: workspace.clone(),
            ..Default::default()
        };
        let options = CheckCommand {
            check_local_interface_sources: true,
            ..Default::default()
        };
        let (analysis, loader) = options
            .prepare_analysis(loader, &info, Default::default())
            .unwrap();
        assert_eq!(
            client.mapping_requests.lock().unwrap().as_slice(),
            &[vec![String::new()], vec!["stubs+".to_owned()]]
        );
        let mut checker =
            Checker::new(analysis, info, Vec::new(), &[], loader, receiver, &options).unwrap();
        let report_path = root.join("coverage.json");
        assert!(checker
            .report_diagnostics_to(Some(&report_path), &mut Vec::new(), &mut Vec::new())
            .is_err());
        let report: serde_json::Value =
            serde_json::from_slice(&std::fs::read(&report_path).unwrap()).unwrap();
        assert_eq!(report["complete"], false, "{report}");
        assert_eq!(report["diagnostics"]["errors"], 0, "{report}");
        assert_eq!(report["input_errors"].as_array().unwrap().len(), 1);
        assert_eq!(*client.fetch_requests.lock().unwrap(), ["stubs+", "rules+"]);
        let snapshot = checker.analysis.snapshot();
        assert_eq!(checker.files.len(), 1);
        assert_eq!(
            snapshot.path(*checker.files.first().unwrap()),
            root.join("external/stubs+/defs.bzli")
        );
        drop(snapshot);
        for ignored in [true, false] {
            let options = CheckCommand {
                check_interface_sources: true,
                ignore_patterns: if ignored {
                    vec!["defs.bzl".to_owned()]
                } else {
                    Vec::new()
                },
                ..Default::default()
            };
            checker = Checker::new(
                checker.analysis,
                checker.bazel_info,
                Vec::new(),
                &[],
                checker.loader,
                checker.fetch_repo_receiver,
                &options,
            )
            .unwrap();
            let result =
                checker.report_diagnostics_to(Some(&report_path), &mut Vec::new(), &mut Vec::new());
            assert_eq!(result.ok(), (!ignored).then_some(ExitCode::FAILURE));
            let report: serde_json::Value =
                serde_json::from_slice(&std::fs::read(&report_path).unwrap()).unwrap();
            assert_eq!(report["complete"], !ignored, "{report}");
            assert_eq!(
                report["diagnostics"]["errors"],
                usize::from(!ignored),
                "{report}"
            );
            assert_eq!(
                report["input_errors"].as_array().unwrap().len(),
                usize::from(ignored)
            );
            let mut expected = vec!["external/stubs+/defs.bzli", "external/rules+/good.bzl"];
            if !ignored {
                expected.push("external/rules+/defs.bzl");
            }
            let expected: std::collections::BTreeSet<_> =
                expected.iter().map(|path| root.join(path)).collect();
            for key in ["selected_files", "checked_files"] {
                let actual: std::collections::BTreeSet<_> = report[key]
                    .as_array()
                    .unwrap()
                    .iter()
                    .map(|file| std::path::PathBuf::from(file["path"].as_str().unwrap()))
                    .collect();
                assert_eq!(actual, expected, "{report}");
            }
        }
        assert_eq!(
            *client.fetch_requests.lock().unwrap(),
            ["stubs+", "rules+", "wrong+"]
        );
        std::fs::remove_dir_all(root).unwrap();
    }
}

impl CheckCommand {
    fn input_paths(&self) -> anyhow::Result<Vec<String>> {
        let mut paths = self.paths.clone();
        if let Some(path) = &self.files_from {
            if path == Path::new("-") {
                read_file_list(std::io::stdin().lock(), &mut paths)?;
            } else {
                let file = std::fs::File::open(path)
                    .with_context(|| format!("cannot open file inventory {}", path.display()))?;
                read_file_list(std::io::BufReader::new(file), &mut paths)?;
            }
        }
        Ok(paths)
    }

    pub(crate) fn run(self) -> anyhow::Result<ExitCode> {
        let started = Instant::now();
        let paths = self.input_paths()?;
        let context_started = Instant::now();
        if self.progress {
            let host = match self.host {
                Host::Bazel => "Bazel",
                Host::Buck2 => "Buck2",
            };
            eprintln!("Initializing {host} context");
        }
        let bazel_client = Arc::new(BazelCLI::default());
        let (fetch_repo_sender, fetch_repo_receiver) = crossbeam_channel::unbounded();
        let (info, rules, loader) = match self.host {
            Host::Bazel => {
                let context = BazelContext::new(&*bazel_client)
                    .map_err(|err| anyhow!("failed to initialize Bazel context: {}", err))?;
                let loads = if self.bazel_load_context.is_empty() {
                    Vec::new()
                } else {
                    bazel_client
                        .query_load_context(&self.bazel_load_context)
                        .context("cannot determine Bazel load context")?
                };
                let loader = DefaultFileLoader::new(
                    bazel_client,
                    context.info.workspace.clone(),
                    context.info.workspace_name.clone(),
                    context.info.output_base.join("external"),
                    fetch_repo_sender,
                    context.bzlmod_enabled,
                )
                .with_bazel_installation(&context.info)
                .with_bundled_builtins(context.has_bundled_builtins())
                .with_bazel_load_context(loads, &self.required_bazel_load_context)?;
                loader.finish_mapping(String::new(), Ok(context.main_repo_mapping));
                (context.info, context.rules, loader)
            }
            Host::Buck2 => {
                anyhow::ensure!(
                    !self.bazel_only
                        && self.bazel_load_context.is_empty()
                        && !self.tracked_bzl
                        && self.source_overlay.is_empty(),
                    "Bazel source selection is unavailable for --host buck2"
                );
                let cells = crate::buck2::Cells::discover(&std::env::current_dir()?)?;
                let workspace = cells.workspace.clone();
                let loader = DefaultFileLoader::new(
                    bazel_client,
                    workspace.clone(),
                    None,
                    None,
                    fetch_repo_sender,
                    false,
                );
                let loader = loader.with_buck2(Arc::new(cells));
                (
                    BazelInfo {
                        workspace,
                        ..Default::default()
                    },
                    Default::default(),
                    loader,
                )
            }
        };
        log::debug!(target: "sty::timing", "Initialized host context: {:?}", context_started.elapsed());
        let prepared = Instant::now();
        let (analysis, loader) = self.prepare_analysis(loader, &info, rules)?;
        log::debug!(target: "sty::timing", "Prepared analysis: {:?}", prepared.elapsed());

        // Strip off the leading "." from each of the specified extensions.
        // This works better when filtering against files with .extension().
        let extensions = self
            .extensions
            .iter()
            .map(|ext| match ext.strip_prefix('.') {
                Some(ext) => ext,
                None => ext,
            })
            .chain(["star", "sky"])
            .collect::<Vec<_>>();

        let selected = Instant::now();
        let mut checker = Checker::new(
            analysis,
            info,
            paths,
            &extensions,
            loader,
            fetch_repo_receiver,
            &self,
        )?;
        log::debug!(
            target: "sty::timing",
            "Selected files: {:?}; files={}",
            selected.elapsed(),
            checker.files.len(),
        );
        let result = checker.report_diagnostics(self.report.as_deref());
        log::debug!(target: "sty::timing", "Completed check: {:?}", started.elapsed());
        result
    }

    fn prepare_analysis(
        &self,
        loader: DefaultFileLoader,
        info: &BazelInfo,
        rules: starpls_bazel::build::BuildLanguage,
    ) -> anyhow::Result<(Analysis, Arc<DefaultFileLoader>)> {
        let mut overlays = HashSet::new();
        for SourceOverlay {
            logical,
            physical: _,
        } in &self.source_overlay
        {
            let logical = starpls_common::absolute_path(logical)?;
            let logical = loader.selected_bazel_path(&logical).to_owned();
            anyhow::ensure!(
                overlays.insert(logical.clone()),
                "duplicate source overlay for {}",
                logical.display()
            );
        }
        let loader = loader.for_check(overlays);
        // Package manifests can resolve source repositories relative to an
        // external annotation repository. Finish those synchronous queries
        // before deferring mappings discovered through the source graph.
        let prepared =
            self.type_interfaces
                .prepare_with_overrides(&loader, &info.workspace, &self.config)?;
        loader.fetch_source_repositories(prepared.paths(), |message| {
            if self.progress {
                eprintln!("{message}");
            }
        })?;
        for path in prepared.paths() {
            loader.ensure_repository_for_path(path)?;
        }
        let loader = Arc::new(loader.with_deferred_mappings().with_load_recording());
        let mut analysis = Analysis::new(
            loader.clone(),
            starpls_ide::InferenceOptions {
                infer_ctx_attributes: self.inference_options.infer_ctx_attributes,
                use_code_flow_analysis: self.inference_options.use_code_flow_analysis,
                skip_load_cycle_checks: !self.audit_loads,
                ..Default::default()
            },
        )?;
        if self.host == Host::Bazel {
            analysis.set_builtin_defs_with_info(
                load_bazel_builtins(Some(&info.release)),
                rules,
                info,
            )?;
        }
        for SourceOverlay { logical, physical } in &self.source_overlay {
            let logical = starpls_common::absolute_path(logical)?;
            let logical = loader.selected_bazel_path(&logical).to_owned();
            let Some((Dialect::Bazel, context)) =
                document::source_kind(&info.workspace, &logical, &[])
            else {
                anyhow::bail!(
                    "source overlay requires a Bazel path: {}",
                    logical.display()
                );
            };
            let contents = std::fs::read_to_string(physical)
                .with_context(|| format!("cannot read source overlay {}", physical.display()))?;
            let file_info = context.map(|api_context| FileInfo::Bazel {
                api_context,
                is_external: false,
                bundled_cc_common: false,
            });
            if let Some(document) = analysis.document(&logical) {
                anyhow::ensure!(
                    document.contents == contents,
                    "conflicting source overlays for {} and {}",
                    document.path,
                    logical.display()
                );
                analysis.file(&logical, Dialect::Bazel, file_info)?;
            } else {
                analysis.open_document(&logical, Dialect::Bazel, file_info, contents, 0)?;
            }
        }
        prepared.install(&mut analysis, &info.workspace)?;
        Ok((analysis, loader))
    }
}

fn read_file_list(reader: impl BufRead, paths: &mut Vec<String>) -> anyhow::Result<()> {
    for line in reader.lines() {
        let line = line?;
        if !line.is_empty() {
            paths.push(line);
        }
    }
    Ok(())
}

fn tracked_bzl_paths(workspace: &Path) -> anyhow::Result<Vec<String>> {
    let git = std::process::Command::new("git")
        .current_dir(workspace)
        .args(["ls-files", "-z", "--", "*.bzl"])
        .output()
        .context("listing tracked .bzl files with Git")?;
    anyhow::ensure!(
        git.status.success(),
        "git ls-files: {}",
        String::from_utf8_lossy(&git.stderr).trim_end()
    );
    let ignored = bazel_ignored_directories(workspace)?;
    let mut roots = HashMap::new();
    let mut paths = Vec::new();
    for name in std::str::from_utf8(&git.stdout)?.split_terminator('\0') {
        let path = workspace.join(name);
        if ignored.iter().any(|dir| path.starts_with(dir))
            || path
                .ancestors()
                .skip(1)
                .take_while(|dir| *dir != workspace)
                .any(|dir| {
                    *roots
                        .entry(dir.to_owned())
                        .or_insert_with(|| document::is_repository_root(dir))
                })
        {
            continue;
        }
        paths.push(
            path.to_str()
                .context("workspace path must be UTF-8")?
                .to_owned(),
        );
    }
    Ok(paths)
}

/// Bazel interprets .bazelignore entries as repository-relative directory prefixes.
fn bazel_ignored_directories(workspace: &Path) -> anyhow::Result<Vec<PathBuf>> {
    let path = workspace.join(".bazelignore");
    let contents = match std::fs::read_to_string(&path) {
        Ok(contents) => contents,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(Vec::new()),
        Err(error) => return Err(error).with_context(|| format!("reading {}", path.display())),
    };
    let mut directories = Vec::new();
    for entry in contents
        .lines()
        .filter(|line| !line.is_empty() && !line.starts_with('#'))
    {
        anyhow::ensure!(
            !Path::new(entry).is_absolute() && !entry.contains('\0'),
            "invalid path in {}: {entry:?}",
            path.display()
        );
        let directory = starpls_common::absolute_path(&workspace.join(entry))?;
        if directory.starts_with(workspace) {
            directories.push(directory);
        }
    }
    Ok(directories)
}

#[derive(Clone, Copy, Serialize)]
#[serde(rename_all = "snake_case")]
enum Exclusion {
    UnsupportedFile,
    NotBazel,
    Ignored,
    NestedRepository,
    InactiveBuild,
    InactiveRepositoryFile,
}

#[derive(Serialize)]
struct InputError {
    path: PathBuf,
    message: String,
}

#[derive(Serialize)]
struct ReportFile {
    path: PathBuf,
    repository: Option<String>,
}

#[derive(Clone, Copy, Serialize)]
#[serde(rename_all = "snake_case")]
enum InterfaceSourceMode {
    Local,
    All,
}

#[derive(Serialize)]
struct InterfaceSources<T> {
    mode: InterfaceSourceMode,
    files: Vec<T>,
}

#[derive(Serialize)]
struct UnresolvedLoad {
    source: ReportFile,
    module: Box<str>,
    start: u32,
    end: u32,
    message: String,
}

#[derive(Default, Serialize)]
struct DiagnosticCounts {
    errors: usize,
    warnings: usize,
    infos: usize,
}

#[derive(Serialize)]
struct CoverageReport<'a> {
    version: u32,
    load_scope: LoadScope,
    workspace: &'a Path,
    #[serde(skip_serializing_if = "Option::is_none")]
    output_base: Option<&'a Path>,
    #[serde(skip_serializing_if = "Option::is_none")]
    bazel_release: Option<&'a str>,
    selected_files: Vec<ReportFile>,
    checked_files: Vec<ReportFile>,
    #[serde(skip_serializing_if = "BTreeMap::is_empty")]
    bazel_load_context: BTreeMap<&'a Path, &'a Path>,
    #[serde(skip_serializing_if = "Option::is_none")]
    checked_interface_sources: Option<InterfaceSources<ReportFile>>,
    loaded_dependencies: Vec<ReportFile>,
    excluded_inputs: &'a BTreeMap<PathBuf, Exclusion>,
    input_errors: &'a [InputError],
    unresolved_loads: Vec<UnresolvedLoad>,
    diagnostics: DiagnosticCounts,
    complete: bool,
}

struct Checker {
    buck2_rule_schemas: BTreeMap<PathBuf, Vec<serde_json::Value>>,
    analysis: Analysis,
    bazel_info: BazelInfo,
    files: indexmap::IndexSet<File>,
    selected_interface_sources: Option<InterfaceSources<File>>,
    exclusions: BTreeMap<PathBuf, Exclusion>,
    input_errors: Vec<InputError>,
    ignored_paths: IgnoredPaths,
    loader: Arc<DefaultFileLoader>,
    fetch_repo_receiver: crossbeam_channel::Receiver<Task>,
    progress: bool,
    load_scope: LoadScope,
    output_format: OutputFormat,
    exit_zero: bool,
}

/// CLI selection only: dependencies can still load excluded source paths.
#[derive(Default)]
struct IgnoredPaths {
    names: Vec<String>,
    paths: Vec<PathBuf>,
    labels: Vec<(PathBuf, BazelInput)>,
}

impl IgnoredPaths {
    fn add_workspace_path(&mut self, workspace: &Path, pattern: &str) -> anyhow::Result<()> {
        let path = Path::new(pattern);
        if path.file_name().is_some_and(|name| name == pattern) {
            self.names.push(pattern.to_owned());
            return Ok(());
        }
        anyhow::ensure!(
            !pattern.is_empty() && path.is_relative(),
            "ignore pattern {pattern:?} must be a basename or a workspace-relative path"
        );
        let workspace = starpls_common::absolute_path(workspace)?;
        let path = starpls_common::absolute_path(&workspace.join(path))?;
        anyhow::ensure!(
            path.starts_with(&workspace),
            "ignore pattern {pattern:?} resolves outside workspace {}",
            workspace.display()
        );
        self.paths.push(path);
        Ok(())
    }

    fn matches_operand(&self, path: &Path, operand: Option<&BazelInput>) -> bool {
        self.matches(path, |label| Some(label) == operand)
    }

    fn contains(&self, path: &Path, analysis: &Analysis) -> bool {
        self.matches(path, |label| label.validate(path, analysis).is_ok())
    }

    fn matches(&self, path: &Path, exact: impl Fn(&BazelInput) -> bool) -> bool {
        path.components()
            .any(|component| is_ignored_name(component.as_os_str(), &self.names))
            || self.paths.iter().any(|ignored| path.starts_with(ignored))
            || self.labels.iter().any(|(ignored, label)| {
                if path == ignored {
                    exact(label)
                } else {
                    matches!(label, BazelInput::Directory) && path.starts_with(ignored)
                }
            })
    }
}

#[derive(Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
enum LoadScope {
    Requested,
    Transitive,
}

struct CheckResult {
    loads: LoadGraph,
    diagnostics: Vec<(File, Vec<Diagnostic>)>,
}

#[derive(Default)]
struct LoadGraph {
    files: indexmap::IndexSet<File>,
    unresolved: indexmap::IndexMap<File, Vec<LoadDependency>>,
}

#[derive(Debug, PartialEq, Eq)]
pub(super) enum BazelInput {
    Directory,
    File { package: PathBuf },
}

impl BazelInput {
    pub(super) fn validate(&self, path: &Path, analysis: &Analysis) -> anyhow::Result<()> {
        let metadata =
            std::fs::metadata(path).with_context(|| format!("reading {}", path.display()))?;
        match self {
            Self::Directory => {
                anyhow::ensure!(
                    metadata.is_dir(),
                    "expected a directory: {}",
                    path.display()
                );
                Ok(())
            }
            Self::File { package } => {
                anyhow::ensure!(
                    metadata.is_file(),
                    "expected a source file: {}",
                    path.display()
                );
                for directory in path
                    .ancestors()
                    .skip(1)
                    .take_while(|dir| dir.starts_with(package))
                {
                    if analysis.bazel_build_file(directory)?.is_some() {
                        anyhow::ensure!(
                            directory == package,
                            "{} belongs to Bazel package {}, not {}",
                            path.display(),
                            directory.display(),
                            package.display()
                        );
                        return Ok(());
                    }
                }
                anyhow::bail!("Bazel package {} has no BUILD file", package.display())
            }
        }
    }

    pub(super) fn resolve(
        loader: &DefaultFileLoader,
        value: &str,
    ) -> anyhow::Result<Option<(PathBuf, Self)>> {
        let Some((_, relative)) = value
            .split_once("//")
            .filter(|(repo, _)| repo.is_empty() || repo.starts_with('@'))
        else {
            return Ok(None);
        };
        anyhow::ensure!(
            loader.buck2.is_none(),
            "pass a filesystem path to --host buck2, got {value:?}"
        );
        let label = Label::parse(value)
            .map_err(|error| error.err)
            .with_context(|| format!("invalid Bazel source label {value}"))?;
        anyhow::ensure!(
            !matches!(label.repo(), "." | "..")
                && relative
                    .split(['/', ':'])
                    .all(|part| !matches!(part, "." | ".."))
                && !relative.starts_with('/')
                && !relative.contains("//")
                && !label.target().starts_with('/'),
            "invalid Bazel source label {value}"
        );
        let repository = loader.resolve_repository(&label, &loader.main_repository())?;
        if relative == "..." {
            return Ok(Some((repository.root, BazelInput::Directory)));
        }
        if let Some(directory) = relative
            .strip_suffix("/...")
            .filter(|_| !relative.contains(':'))
        {
            return Ok(Some((
                repository.root.join(directory),
                BazelInput::Directory,
            )));
        }
        anyhow::ensure!(
            relative.contains(':'),
            "expected a source file label or directory pattern, got {value}"
        );
        let package = repository.root.join(label.package());
        Ok(Some((
            package.join(label.target()),
            BazelInput::File { package },
        )))
    }
}

impl Checker {
    fn new(
        analysis: Analysis,
        bazel_info: BazelInfo,
        paths: Vec<String>,
        extensions: &[&str],
        loader: Arc<DefaultFileLoader>,
        fetch_repo_receiver: crossbeam_channel::Receiver<Task>,
        options: &CheckCommand,
    ) -> anyhow::Result<Self> {
        let mut paths = paths;
        if options.tracked_bzl {
            paths.extend(tracked_bzl_paths(&bazel_info.workspace)?);
        }
        let interface_source_mode = if options.check_interface_sources {
            Some(InterfaceSourceMode::All)
        } else if options.check_local_interface_sources {
            Some(InterfaceSourceMode::Local)
        } else {
            None
        };
        let mut buck2_rule_schemas = BTreeMap::<_, Vec<_>>::new();
        for mapping in &options.buck2_rule_schema {
            anyhow::ensure!(
                loader.buck2.is_some(),
                "--buck2-rule-schema requires --host buck2"
            );
            let source = starpls_common::absolute_path(&mapping.logical)?;
            let json = std::fs::read(&mapping.physical)
                .with_context(|| format!("Reading {}", mapping.physical.display()))?;
            let rule = serde_json::from_slice(&json)
                .with_context(|| format!("Reading {}", mapping.physical.display()))?;
            paths.push(source.to_string_lossy().into_owned());
            buck2_rule_schemas.entry(source).or_default().push(rule);
        }
        for registration in &options.buck2_rule {
            let cells = loader
                .buck2
                .as_ref()
                .context("--buck2-rule requires --host buck2")?;
            let source = starpls_common::absolute_path(&registration.source)?;
            let rule = cells.audit_rule(&registration.module, &registration.rule)?;
            let implementation = rule["implementation"]["file"]
                .as_str()
                .context("Buck2 did not report the rule's callback file")?;
            let implementation = cells.workspace.join(implementation);
            anyhow::ensure!(
                implementation == source,
                "Buck2 reported callback {} for {}#{}, expected {}",
                implementation.display(),
                registration.module,
                registration.rule,
                source.display()
            );
            paths.push(source.to_string_lossy().into_owned());
            buck2_rule_schemas.entry(source).or_default().push(rule);
        }
        let mut checker = Self {
            buck2_rule_schemas,
            analysis,
            bazel_info,
            files: Default::default(),
            selected_interface_sources: interface_source_mode.map(|mode| InterfaceSources {
                mode,
                files: Vec::new(),
            }),
            exclusions: Default::default(),
            input_errors: Vec::new(),
            ignored_paths: IgnoredPaths::default(),
            loader,
            fetch_repo_receiver,
            progress: options.progress,
            output_format: options.output_format,
            exit_zero: options.exit_zero,
            load_scope: if options.audit_loads {
                LoadScope::Transitive
            } else {
                LoadScope::Requested
            },
        };

        let interfaces = checker.analysis.type_interface_files();
        if paths.is_empty()
            && interfaces.is_empty()
            && options.source_overlay.is_empty()
            && !options.check_local_interface_sources
        {
            checker.input_errors.push(InputError {
                path: checker.bazel_info.workspace.clone(),
                message: "no input paths or configured interfaces were selected".to_owned(),
            });
        }
        if checker.loader.buck2.is_none()
            && paths
                .iter()
                .chain(&options.ignore_patterns)
                .any(|path| path.starts_with('@') && !path.starts_with("@@") && path.contains("//"))
        {
            // Resolve command-line labels before walking inputs. Lookups discovered
            // later, by inference, are batched by the checker's load loop.
            checker.loader.prepare_repository_mappings(&[String::new()]);
        }
        for pattern in &options.ignore_patterns {
            if let Some(label) = BazelInput::resolve(&checker.loader, pattern)? {
                checker.ignored_paths.labels.push(label);
            } else {
                checker
                    .ignored_paths
                    .add_workspace_path(&checker.bazel_info.workspace, pattern)?;
            }
        }
        let mut inputs = paths
            .iter()
            .map(|path| match BazelInput::resolve(&checker.loader, path)? {
                Some((path, input)) => Ok((path, Some(input))),
                None => Ok((starpls_common::absolute_path(Path::new(path))?, None)),
            })
            .collect::<anyhow::Result<Vec<_>>>()?;
        let mut overlay_repository_inputs = indexmap::IndexSet::new();
        for SourceOverlay {
            logical,
            physical: _,
        } in &options.source_overlay
        {
            let logical = starpls_common::absolute_path(logical)?;
            if checker.ignored_paths.matches_operand(&logical, None) {
                checker.exclusions.insert(logical, Exclusion::Ignored);
            } else if checker
                .ignored_paths
                .labels
                .iter()
                .any(|(path, _)| *path == logical)
            {
                // Overlaid files need no fetch, but their package boundaries do.
                if let Some(parent) = logical.parent() {
                    overlay_repository_inputs.insert(parent.to_owned());
                }
                inputs.push((logical, None));
            } else if let Some(file) =
                checker.input_file(&logical, true, extensions, options.bazel_only)?
            {
                if let Some(interface) = checker
                    .analysis
                    .adjacent_interface_path(file)
                    .filter(|path| path.is_file())
                {
                    overlay_repository_inputs.insert(interface);
                }
                checker.files.insert(file);
            }
        }
        // Validate all selected external repositories in one batch before
        // walking their directories or admitting cached source files. An overlaid
        // source is already trusted, but its physical interface still belongs to
        // the installed repository.
        let fetches = checker.loader.fetch_source_repositories(
            inputs
                .iter()
                .filter(|(path, operand)| {
                    !checker
                        .ignored_paths
                        .matches_operand(path, operand.as_ref())
                })
                .map(|(path, _)| path)
                .chain(overlay_repository_inputs.iter())
                .map(|path| checker.loader.selected_bazel_path(path)),
            |message| {
                if checker.progress {
                    eprintln!("{message}");
                }
            },
        )?;
        if !fetches.is_empty() {
            checker.analysis.invalidate_loads();
        }
        let mut paths = indexmap::IndexSet::new();
        for (path, expected) in inputs {
            if checker
                .ignored_paths
                .matches_operand(&path, expected.as_ref())
            {
                checker.exclusions.insert(path, Exclusion::Ignored);
                continue;
            }
            if let Some(expected) = expected {
                let result = checker
                    .loader
                    .ensure_repository_for_path(&path)
                    .and_then(|()| expected.validate(&path, &checker.analysis));
                if let Err(error) = result {
                    checker.input_errors.push(InputError {
                        path,
                        message: format!("{error:#}"),
                    });
                    continue;
                }
            }
            paths.insert(path);
        }
        for path in overlay_repository_inputs {
            if let Err(error) = checker.loader.ensure_repository_for_path(&path) {
                checker.input_errors.push(InputError {
                    path,
                    message: format!("{error:#}"),
                });
            }
        }
        // The local implementation audit also owns unreferenced companion pairs. Reuse
        // ordinary directory selection for paths the caller already asked us to walk.
        let workspace = checker.bazel_info.workspace.clone();
        let buck_out = checker
            .loader
            .buck2
            .as_ref()
            .map(|_| workspace.join("buck-out"));
        let directories: HashSet<_> = paths.iter().filter(|path| path.is_dir()).cloned().collect();
        let census = options.check_local_interface_sources && !directories.contains(&workspace);
        let mut ignores_by_repository = HashMap::new();
        let selections = paths
            .iter()
            .cloned()
            .map(|path| (path, false))
            .chain(census.then_some((workspace, true)));
        for (path, companions_only) in selections {
            if let Err(error) = checker.loader.ensure_repository_for_path(&path) {
                checker.input_errors.push(InputError {
                    path,
                    message: format!("{error:#}"),
                });
                continue;
            }
            if checker.ignored_paths.contains(&path, &checker.analysis) {
                checker.exclusions.insert(path, Exclusion::Ignored);
                continue;
            }
            if checker.analysis.document(&path).is_some() {
                checker.load_file(&path, true, extensions, options.bazel_only)?;
                continue;
            }
            let repository = if options.bazel_only && path.is_dir() {
                checker
                    .loader
                    .repository_for_path(&path)?
                    .map(|repository| repository.root)
            } else {
                None
            };
            let (has_module, bazel_ignores) = if let Some(root) = &repository {
                let ignores = match ignores_by_repository.entry(root.clone()) {
                    std::collections::hash_map::Entry::Occupied(entry) => entry.into_mut(),
                    std::collections::hash_map::Entry::Vacant(entry) => {
                        entry.insert(bazel_ignored_directories(root)?)
                    }
                };
                let module = root.join("MODULE.bazel");
                let has_module = module
                    .try_exists()
                    .with_context(|| format!("checking {}", module.display()))?;
                (Some(has_module), ignores.as_slice())
            } else {
                (None, [].as_slice())
            };
            let mut walk = WalkDir::new(&path).into_iter();
            while let Some(entry) = walk.next() {
                let entry = match entry {
                    Ok(entry) => entry,
                    Err(error) => {
                        checker.input_errors.push(InputError {
                            path: error.path().unwrap_or(&path).to_path_buf(),
                            message: error.to_string(),
                        });
                        continue;
                    }
                };
                let skip_entry = if options.bazel_only {
                    entry.file_type().is_dir()
                        && (matches!(
                            entry.file_name().to_str(),
                            Some(
                                ".git"
                                    | ".hg"
                                    | ".svn"
                                    | ".cache"
                                    | ".mypy_cache"
                                    | ".pytest_cache"
                                    | ".ruff_cache"
                                    | ".venv"
                                    | ".tox"
                                    | ".nox"
                            )
                        ) || entry.path() == checker.bazel_info.output_base
                            || entry
                                .file_name()
                                .to_str()
                                .is_some_and(|name| name.starts_with('.'))
                                && entry.path().join("DO_NOT_BUILD_HERE").is_file())
                } else {
                    !document::visit_source_entry(&entry, &[])
                        || buck_out.as_deref() == Some(entry.path())
                };
                if skip_entry
                    || checker
                        .ignored_paths
                        .contains(entry.path(), &checker.analysis)
                    || entry.file_type().is_dir()
                        && bazel_ignores
                            .iter()
                            .any(|prefix| entry.path().starts_with(prefix))
                {
                    checker
                        .exclusions
                        .insert(entry.path().to_path_buf(), Exclusion::Ignored);
                    if entry.file_type().is_dir() {
                        walk.skip_current_dir();
                    }
                    continue;
                }
                if companions_only
                    && entry.depth() > 0
                    && (directories.contains(entry.path()) || entry.file_name() == ".git")
                {
                    walk.skip_current_dir();
                    continue;
                }
                if !options.bazel_only
                    && checker.loader.buck2.is_none()
                    && entry.depth() > 0
                    && entry.file_type().is_dir()
                    && document::is_repository_root(entry.path())
                {
                    checker
                        .exclusions
                        .insert(entry.path().to_path_buf(), Exclusion::NestedRepository);
                    walk.skip_current_dir();
                    continue;
                }
                let name = entry.file_name().to_str();
                if entry.file_type().is_file() || entry.path_is_symlink() && entry.path().is_file()
                {
                    if companions_only && !Self::has_adjacent_source_candidate(entry.path()) {
                        continue;
                    }
                    if options.bazel_only && entry.depth() > 0 {
                        let inactive_repository_file = match name {
                            Some(
                                "MODULE.bazel" | "REPO.bazel" | "WORKSPACE" | "WORKSPACE.bazel",
                            ) => repository
                                .as_deref()
                                .is_some_and(|root| entry.path().parent() != Some(root)),
                            Some(name) if name.ends_with(".MODULE.bazel") => {
                                has_module == Some(false)
                            }
                            _ => false,
                        };
                        if inactive_repository_file && !paths.contains(entry.path()) {
                            checker
                                .exclusions
                                .insert(entry.path().to_owned(), Exclusion::InactiveRepositoryFile);
                            continue;
                        }
                        // Only BUILD.bazel or BUILD can define this package. A differently
                        // named BUILD template is checked at its installed or explicit path.
                        let inactive = match name {
                            Some("BUILD") => {
                                let directory = entry.path().parent().unwrap();
                                checker.analysis.bazel_build_file(directory)?.as_deref()
                                    != Some(entry.path())
                            }
                            Some(name) => document::is_build_template(name),
                            None => false,
                        };
                        if inactive && !paths.contains(entry.path()) {
                            checker
                                .exclusions
                                .insert(entry.path().to_owned(), Exclusion::InactiveBuild);
                            continue;
                        }
                    }
                    match checker.input_file(
                        entry.path(),
                        entry.depth() == 0,
                        extensions,
                        options.bazel_only,
                    ) {
                        Ok(file) => {
                            let Some(file) = file else { continue };
                            if !companions_only
                                || checker
                                    .analysis
                                    .snapshot()
                                    .adjacent_interface_pair(file)
                                    .is_some()
                            {
                                checker.files.insert(file);
                            }
                        }
                        Err(error) => checker.input_errors.push(InputError {
                            path: entry.path().to_path_buf(),
                            message: format!("{error:#}"),
                        }),
                    }
                } else if entry.depth() == 0 && !entry.path().is_dir() {
                    checker.input_errors.push(InputError {
                        path: entry.path().to_path_buf(),
                        message: "input is not a regular source file or directory".to_owned(),
                    });
                }
            }
        }

        let snapshot = checker.analysis.snapshot();
        let mut pairs: indexmap::IndexSet<_> = checker
            .analysis
            .type_interface_pairs()
            .into_iter()
            .collect();
        let adjacent: indexmap::IndexSet<_> = checker
            .files
            .iter()
            .filter_map(|file| snapshot.adjacent_interface_pair(*file))
            .collect();
        let builtin_extension = checker.analysis.bazel_builtin_extension_file();
        let mut interfaces: indexmap::IndexSet<_> = interfaces.into_iter().collect();
        interfaces.extend(
            adjacent
                .iter()
                .filter_map(|(source, stub)| checker.files.contains(source).then_some(*stub)),
        );
        for file in interfaces {
            let path = snapshot.path(file);
            if checker.ignored_paths.contains(path, &checker.analysis) {
                checker
                    .exclusions
                    .insert(path.to_path_buf(), Exclusion::Ignored);
                if Some(file) == builtin_extension {
                    checker.input_errors.push(InputError {
                        path: path.to_path_buf(),
                        message: "configured Bazel builtins are excluded by --ignore_pattern; remove the exclusion to check the declarations".to_owned(),
                    });
                } else if matches!(interface_source_mode, Some(InterfaceSourceMode::All)) {
                    checker.input_errors.push(InputError {
                        path: path.to_path_buf(),
                        message: "configured interface is excluded by --ignore_pattern; remove the exclusion to check the declarations".to_owned(),
                    });
                }
            } else {
                checker.files.insert(file);
            }
        }
        pairs.extend(adjacent);
        let mut external_contracts = Vec::new();
        let main_repository = checker.loader.main_repository();
        for (source, interface) in pairs {
            let explicit = checker.files.contains(&source);
            if interface_source_mode.is_none() && !explicit {
                continue;
            }
            let path = snapshot.path(source);
            let repository = checker.loader.repository_for_path(path)?;
            // A filesystem operand can name a registered source outside every
            // Bazel repository. Automatic selection still requires an owner.
            if repository.is_none() && !explicit {
                checker.input_errors.push(InputError {
                    path: path.to_path_buf(),
                    message: "cannot determine the repository of a configured interface source"
                        .to_owned(),
                });
                continue;
            }
            let in_workspace = repository.as_ref() == Some(&main_repository);
            if in_workspace {
                if interface_source_mode.is_none() {
                    continue;
                }
                let physical = snapshot.source_path(path)?;
                // Workspace edits use both logical and physical ownership,
                // including nested repositories reached through file symlinks.
                if !checker.loader.is_editable(path, &physical)? {
                    checker.input_errors.push(InputError {
                            path: path.to_path_buf(),
                            message: "configured interface source is outside the checked workspace or in a nested repository; check it from its own workspace instead"
                                .to_owned(),
                        });
                    continue;
                }
            } else {
                let interface_path = snapshot.path(interface);
                let physical = snapshot.source_path(interface_path)?;
                if checker.loader.is_editable(interface_path, &physical)? {
                    let scope = if explicit
                        || matches!(interface_source_mode, Some(InterfaceSourceMode::All))
                    {
                        starpls_ide::ExternalContractScope::WholeFile
                    } else {
                        starpls_ide::ExternalContractScope::Declarations
                    };
                    external_contracts.push((source, scope));
                } else if matches!(interface_source_mode, Some(InterfaceSourceMode::Local)) {
                    continue;
                }
            }
            let Some(selected) = &mut checker.selected_interface_sources else {
                continue;
            };
            if checker.ignored_paths.contains(path, &checker.analysis) {
                checker
                    .exclusions
                    .insert(path.to_path_buf(), Exclusion::Ignored);
                checker.input_errors.push(InputError {
                        path: path.to_path_buf(),
                        message: if in_workspace {
                            "configured local interface source is excluded by --ignore_pattern; remove the exclusion to check its implementation"
                        } else {
                            "configured interface source is excluded by --ignore_pattern; remove the exclusion to check its implementation"
                        }
                        .to_owned(),
                    });
            } else {
                checker.files.insert(source);
                selected.files.push(source);
            }
        }
        drop(snapshot);
        checker
            .analysis
            .set_external_contract_sources(external_contracts);
        if let Some(InterfaceSources { mode, files }) = &checker.selected_interface_sources {
            let missing_implementation = checker.input_errors.is_empty()
                && match mode {
                    InterfaceSourceMode::All => files.is_empty(),
                    InterfaceSourceMode::Local => {
                        let snapshot = checker.analysis.snapshot();
                        checker.files.iter().all(|file| {
                            snapshot
                                .path(*file)
                                .extension()
                                .is_some_and(|extension| extension == "bzli")
                        })
                    }
                };
            if missing_implementation {
                checker.input_errors.push(InputError {
                    path: checker.bazel_info.workspace.clone(),
                    message: match mode {
                        InterfaceSourceMode::Local => {
                            "no implementations were selected; configure a local type interface or select a source file"
                        }
                        InterfaceSourceMode::All => {
                            "no configured interface implementation sources were selected; configure a type interface"
                        }
                    }
                    .to_owned(),
                });
            }
        }
        let mut required: HashSet<_> = checker.loader.bazel_load_context_paths().collect();
        if !required.is_empty() {
            let snapshot = checker.analysis.snapshot();
            for file in &checker.files {
                required.remove(snapshot.path(*file));
            }
            if let Some(path) = required.into_iter().min() {
                anyhow::bail!(
                    "required Bazel load-context source {} is not selected for checking",
                    path.display()
                );
            }
        }
        Ok(checker)
    }

    fn load_file(
        &mut self,
        path: &Path,
        is_explicit: bool,
        extensions: &[&str],
        bazel_only: bool,
    ) -> anyhow::Result<()> {
        if let Some(file) = self.input_file(path, is_explicit, extensions, bazel_only)? {
            self.files.insert(file);
        }
        Ok(())
    }

    fn has_adjacent_source_candidate(path: &Path) -> bool {
        if !path
            .extension()
            .is_some_and(|extension| extension == "bzli")
        {
            return false;
        }
        let bzlmod = path.with_extension("bazel");
        path.with_extension("bzl").is_file()
            || starpls_common::is_bazel_module_file(&bzlmod) && bzlmod.is_file()
            || path.file_name().is_some_and(|name| name == "BUILD.bzli")
                && starpls_common::BAZEL_BUILD_FILE_NAMES
                    .iter()
                    .any(|name| path.with_file_name(name).is_file())
    }

    fn input_file(
        &mut self,
        path: &Path,
        is_explicit: bool,
        extensions: &[&str],
        bazel_only: bool,
    ) -> anyhow::Result<Option<File>> {
        let path = starpls_common::absolute_path(path)?;
        let path = self.loader.selected_bazel_path(&path);

        let kind = if let Some(cells) = &self.loader.buck2 {
            cells.is_source(path)?.then_some((Dialect::Buck2, None))
        } else {
            document::source_kind(&self.bazel_info.workspace, path, extensions)
        };
        let Some((dialect, api_context)) = kind else {
            if is_explicit {
                if !bazel_only {
                    anyhow::bail!("unsupported Starlark source file {}", path.display());
                }
                self.exclusions
                    .insert(path.to_owned(), Exclusion::UnsupportedFile);
            }
            return Ok(None);
        };

        if bazel_only && dialect != Dialect::Bazel {
            self.exclusions.insert(path.to_owned(), Exclusion::NotBazel);
            return Ok(None);
        }
        self.loader.ensure_repository_for_path(path)?;

        let info = api_context.map(|api_context| FileInfo::Bazel {
            api_context,
            is_external: !path.starts_with(&self.bazel_info.workspace),
            bundled_cc_common: false,
        });

        self.analysis.file(path, dialect, info).map(Some)
    }

    fn load_graph(&mut self, checked: impl IntoIterator<Item = File>) -> anyhow::Result<LoadGraph> {
        let mut graph = LoadGraph {
            files: self.files.clone(),
            unresolved: Default::default(),
        };
        let snapshot = self.analysis.snapshot();
        let mut observed_loads = HashMap::<File, indexmap::IndexMap<_, _>>::new();
        for file in checked {
            graph.files.insert(file);
            if file.api_context() == Some(starpls_bazel::APIContext::Module) {
                for (from, dependency) in snapshot.diagnostic_loads(file)? {
                    observed_loads
                        .entry(from)
                        .or_default()
                        .insert(dependency.range, dependency);
                }
            }
        }
        // Requests survive cached queries. Current roots and load statements
        // determine which of those requests still belong to this check.
        let mut requests: HashMap<File, HashSet<String>> = Default::default();
        for (file, module) in self.loader.recorded_loads() {
            requests.entry(file).or_default().insert(module);
        }
        let mut requested_counterparts: HashMap<File, Vec<File>> = HashMap::new();
        for (source, interface) in self.analysis.type_interface_pairs() {
            if self.load_scope == LoadScope::Transitive {
                let path = snapshot.path(source);
                if self.ignored_paths.contains(path, &self.analysis) {
                    self.exclusions
                        .insert(path.to_path_buf(), Exclusion::Ignored);
                } else {
                    graph.files.insert(source);
                }
            }
            // Trusted interfaces and implementations can consult each other's
            // declarations without a load statement, including excluded files.
            if requests.contains_key(&interface) {
                requested_counterparts
                    .entry(source)
                    .or_default()
                    .push(interface);
            }
            if requests.contains_key(&source) {
                requested_counterparts
                    .entry(interface)
                    .or_default()
                    .push(source);
            }
        }
        let mut frontier: Vec<_> = graph.files.iter().copied().collect();
        let progress = self.progress && self.load_scope == LoadScope::Transitive;
        if progress {
            eprintln!("Discovering loads from {} source files", frontier.len());
        }
        let mut visited = 0;
        while let Some(file) = frontier.pop() {
            visited += 1;
            if progress && (visited == 1 || visited % 100 == 0) {
                eprintln!(
                    "Discovering loads: {visited} files visited, {} discovered; {}",
                    graph.files.len(),
                    snapshot.path(file).display()
                );
            }
            if let Some((source, interface)) = snapshot.adjacent_interface_pair(file) {
                let counterpart = if source == file { interface } else { source };
                if (self.load_scope == LoadScope::Transitive || requests.contains_key(&counterpart))
                    && graph.files.insert(counterpart)
                {
                    frontier.push(counterpart);
                }
            }
            if let Some(counterparts) = requested_counterparts.get(&file) {
                for &counterpart in counterparts {
                    if graph.files.insert(counterpart) {
                        frontier.push(counterpart);
                    }
                }
            }
            let mut dependencies = match self.load_scope {
                LoadScope::Transitive => snapshot.load_dependencies(file)?,
                LoadScope::Requested => {
                    let modules = requests.get(&file);
                    let mut dependencies = Vec::new();
                    for mut edge in snapshot.load_statement_locations(file)? {
                        if edge.resolution == LoadResolution::Pending {
                            if !modules
                                .is_some_and(|modules| modules.contains(edge.module.as_ref()))
                            {
                                continue;
                            }
                            edge.resolution = snapshot.resolve_load(file, &edge.module)?;
                        }
                        dependencies.push(edge);
                    }
                    dependencies
                }
            };
            if let Some(modules) = requests.get(&file) {
                for mut edge in snapshot.module_extension_locations(file)? {
                    if modules.contains(edge.module.as_ref()) {
                        edge.resolution = snapshot.resolve_load(file, &edge.module)?;
                        dependencies.push(edge);
                    }
                }
            }
            if let Some(observed) = observed_loads.remove(&file) {
                dependencies.extend(observed.into_values());
            }
            let mut unresolved = Vec::new();
            for edge in dependencies {
                match &edge.resolution {
                    LoadResolution::Resolved(loaded) => {
                        if graph.files.insert(*loaded) {
                            frontier.push(*loaded);
                        }
                    }
                    LoadResolution::Pending => unresolved.push(edge),
                    LoadResolution::Failed(_) => unresolved.push(edge),
                }
            }
            if !unresolved.is_empty() {
                graph.unresolved.insert(file, unresolved);
            }
        }
        Ok(graph)
    }

    /// Finish native work after all snapshots have drained, then refresh files
    /// before retrying pending queries. Mapping queries can regenerate files too.
    fn resolve_pending_loads(&mut self) -> bool {
        let repositories = self.loader.pending_repository_mappings();
        let mut fetches: Vec<_> = self
            .fetch_repo_receiver
            .try_iter()
            .map(|task| {
                let Task::FetchExternalRepoRequest(FetchExternalRepoRequest { repo, revision: _ }) =
                    task
                else {
                    unreachable!("CLI loader only sends repository fetch requests");
                };
                repo
            })
            .filter(|repo| self.loader.begin_fetch(repo.clone()))
            .collect();
        fetches.sort_unstable();
        if repositories.is_empty() && fetches.is_empty() {
            return false;
        }
        let started = Instant::now();
        if !repositories.is_empty() {
            if self.progress {
                eprintln!(
                    "Resolving repository mappings: {} repositories",
                    repositories.len()
                );
            }
            self.loader.resolve_repository_mappings(&repositories);
        }
        if !fetches.is_empty() {
            let results = self.loader.fetch_repositories(&fetches, |message| {
                if self.progress {
                    eprintln!("{message}");
                }
            });
            for document::RepositoryFetchResult { name: repo, result } in results {
                if let Err(error) = result {
                    eprintln!("Failed to fetch repository @@{repo}: {error:#}");
                }
            }
        }
        self.analysis.refresh_loads_after_settlement();
        log::debug!(
            target: "sty::timing",
            "Settled loads: {:?}; mappings={}; fetches={}",
            started.elapsed(),
            repositories.len(),
            fetches.len(),
        );
        true
    }

    fn check_files(&mut self) -> anyhow::Result<CheckResult> {
        let mut pass = 0;
        loop {
            pass += 1;
            let started = Instant::now();
            let Self {
                analysis,
                bazel_info: _,
                files,
                selected_interface_sources: _,
                buck2_rule_schemas,
                exclusions: _,
                input_errors: _,
                ignored_paths: _,
                loader: _,
                fetch_repo_receiver: _,
                progress,
                load_scope: _,
                output_format: _,
                exit_zero: _,
            } = &*self;
            let files: Vec<_> = files.iter().copied().collect();
            let file_count = files.len();
            let completed = Mutex::new(0_usize);
            // Indexed collection preserves selection order. Every job's snapshot
            // drains before repository work can change analysis inputs below.
            let diagnostics = files
                .into_par_iter()
                .map_with(analysis.snapshot(), |snapshot, file| {
                    let mut diagnostics = snapshot.diagnostics(file)?;
                    if let Some(schemas) = buck2_rule_schemas.get(snapshot.path(file)) {
                        for schema in schemas {
                            let evaluated =
                                snapshot.evaluated_buck2_rule_diagnostics(file, schema)?;
                            let evaluated = evaluated.map_err(|reason| {
                                anyhow::anyhow!(
                                    "Cannot check the evaluated Buck2 callback in {}: {reason}",
                                    snapshot.path(file).display()
                                )
                            })?;
                            diagnostics.extend(evaluated);
                        }
                    }
                    if *progress {
                        let mut completed = completed.lock().expect("check progress poisoned");
                        *completed += 1;
                        if *completed == 1
                            || completed.is_multiple_of(100)
                            || *completed == file_count
                        {
                            eprintln!(
                                "Checked {}/{file_count}: {}",
                                *completed,
                                snapshot.path(file).display()
                            );
                        }
                    }
                    Ok((file, diagnostics))
                })
                .collect::<anyhow::Result<Vec<_>>>()?;
            log::debug!(
                target: "sty::timing",
                "Collected diagnostics: {:?}; pass={pass}; files={}; diagnostics={}",
                started.elapsed(),
                diagnostics.len(),
                diagnostics.iter().map(|(_, diagnostics)| diagnostics.len()).sum::<usize>(),
            );
            // Requested-load coverage resolves loads already requested by
            // analysis. Settle those before constructing a graph we'd discard.
            if self.load_scope == LoadScope::Requested && self.resolve_pending_loads() {
                continue;
            }
            let started = Instant::now();
            let graph = self.load_graph(diagnostics.iter().map(|(file, _)| *file))?;
            log::debug!(
                target: "sty::timing",
                "Traversed load graph: {:?}; pass={pass}; files={}",
                started.elapsed(),
                graph.files.len(),
            );
            if !self.resolve_pending_loads() {
                return Ok(CheckResult {
                    loads: graph,
                    diagnostics,
                });
            }
        }
    }

    fn report_diagnostics(&mut self, report_path: Option<&Path>) -> anyhow::Result<ExitCode> {
        self.report_diagnostics_to(
            report_path,
            &mut anstream::stdout(),
            &mut anstream::stderr(),
        )
    }

    fn report_diagnostics_to(
        &mut self,
        report_path: Option<&Path>,
        output: &mut dyn Write,
        stderr: &mut dyn Write,
    ) -> anyhow::Result<ExitCode> {
        let CheckResult {
            loads: graph,
            diagnostics,
        } = self.check_files()?;
        let started = Instant::now();
        let snapshot = self.analysis.snapshot();
        let mut counts = DiagnosticCounts::default();
        let mut checked = indexmap::IndexSet::new();
        let config = self.output_format.diagnostic_config();
        let mut junit_failures = Vec::new();
        for InputError { path, message } in &self.input_errors {
            writeln!(stderr, "Cannot select {}: {message}", path.display())?;
        }
        for (file, diagnostics) in diagnostics {
            checked.insert(file);
            for diagnostic in &diagnostics {
                match diagnostic.severity() {
                    Severity::Hint => counts.infos += 1,
                    Severity::Info => counts.infos += 1,
                    Severity::Warning => counts.warnings += 1,
                    Severity::Error => counts.errors += 1,
                    Severity::Fatal => counts.errors += 1,
                }
            }
            match self.output_format {
                OutputFormat::Full => {
                    let rendered = OutputFormat::Full.render(&snapshot, &diagnostics, &config)?;
                    write!(output, "{rendered}")?;
                }
                OutputFormat::JsonLines => {
                    let rendered =
                        OutputFormat::JsonLines.render(&snapshot, &diagnostics, &config)?;
                    write!(output, "{rendered}")?;
                }
                OutputFormat::Junit => {
                    // Ruff represents each diagnostic as a failed test. Warnings and
                    // informational diagnostics do not fail a sty check.
                    let (failures, notices): (Vec<_>, Vec<_>) = diagnostics
                        .into_iter()
                        .partition(|d| matches!(d.severity(), Severity::Error | Severity::Fatal));
                    junit_failures.extend(failures);
                    if !notices.is_empty() {
                        let rendered = OutputFormat::Full.render(
                            &snapshot,
                            &notices,
                            &DisplayDiagnosticConfig::new("sty"),
                        )?;
                        write!(stderr, "{rendered}")?;
                    }
                }
            }
        }
        output.flush()?;

        let report = self.coverage_report(&snapshot, &graph, &checked, counts)?;
        for load in &report.unresolved_loads {
            writeln!(
                stderr,
                "Unresolved load in {}: {:?}: {}",
                load.source.path.display(),
                load.module,
                load.message
            )?;
        }
        if let Some(path) = report_path {
            let file = std::fs::File::create(path)
                .with_context(|| format!("cannot write coverage report {}", path.display()))?;
            let mut writer = std::io::BufWriter::new(file);
            serde_json::to_writer_pretty(&mut writer, &report)?;
            writeln!(writer)?;
            writer.flush()?;
        }
        if report.complete && matches!(self.output_format, OutputFormat::Junit) {
            let rendered = self
                .output_format
                .render(&snapshot, &junit_failures, &config)?;
            write!(output, "{rendered}")?;
            output.flush()?;
        }
        let status: &mut dyn Write = match self.output_format {
            OutputFormat::Full => &mut *output,
            OutputFormat::JsonLines => &mut *stderr,
            OutputFormat::Junit => &mut *stderr,
        };
        writeln!(
            status,
            "Checked {} files; discovered {} dependencies; excluded {} inputs",
            report.checked_files.len(),
            report.loaded_dependencies.len(),
            report.excluded_inputs.len()
        )?;
        log::debug!(
            target: "sty::timing",
            "Reported diagnostics: {:?}; files={}; dependencies={}",
            started.elapsed(),
            report.checked_files.len(),
            report.loaded_dependencies.len(),
        );
        if !report.complete {
            anyhow::bail!(
                "coverage incomplete: {} input failures and {} unresolved loads",
                report.input_errors.len(),
                report.unresolved_loads.len()
            );
        }
        if self.exit_zero {
            writeln!(
                status,
                "Errors: {}, warnings: {}, infos: {}",
                report.diagnostics.errors, report.diagnostics.warnings, report.diagnostics.infos
            )?;
            return Ok(ExitCode::SUCCESS);
        }
        if report.diagnostics.errors > 0 {
            if report_path.is_none() || matches!(self.output_format, OutputFormat::Full) {
                writeln!(
                    stderr,
                    "Error: failed with {} errors and {} warnings",
                    report.diagnostics.errors, report.diagnostics.warnings
                )?;
            }
            return Ok(ExitCode::FAILURE);
        }
        if report.diagnostics.warnings > 0 {
            writeln!(
                status,
                "{}",
                Renderer::styled().render(Level::Warning.title(&format!(
                    "passed with {} warnings",
                    report.diagnostics.warnings
                )))
            )?;
        }
        Ok(ExitCode::SUCCESS)
    }

    fn report_file(&self, snapshot: &AnalysisSnapshot, file: File) -> anyhow::Result<ReportFile> {
        let path = snapshot.path(file).to_path_buf();
        let repository = match file.dialect {
            Dialect::Standard | Dialect::Buck2 => None,
            Dialect::Bazel => self
                .loader
                .repository_for_path(&path)?
                .map(|repository| repository.name),
        };
        Ok(ReportFile { path, repository })
    }

    fn coverage_report<'a>(
        &'a self,
        snapshot: &AnalysisSnapshot,
        graph: &LoadGraph,
        checked: &indexmap::IndexSet<File>,
        diagnostics: DiagnosticCounts,
    ) -> anyhow::Result<CoverageReport<'a>> {
        let mut unresolved_loads = Vec::new();
        for (file, edges) in &graph.unresolved {
            for LoadDependency {
                module,
                range,
                resolution,
            } in edges
            {
                let message = match resolution {
                    LoadResolution::Resolved(_) => {
                        unreachable!("resolved loads have no coverage failure")
                    }
                    LoadResolution::Pending => "load resolution is still pending".to_owned(),
                    LoadResolution::Failed(error) => error.clone(),
                };
                unresolved_loads.push(UnresolvedLoad {
                    source: self.report_file(snapshot, *file)?,
                    module: module.clone(),
                    start: range.start().to_u32(),
                    end: range.end().to_u32(),
                    message,
                });
            }
        }
        let checked_interface_sources = match &self.selected_interface_sources {
            Some(InterfaceSources { mode, files }) => {
                let files = files
                    .iter()
                    .copied()
                    .filter(|file| checked.contains(file))
                    .map(|file| self.report_file(snapshot, file))
                    .collect::<anyhow::Result<_>>()?;
                Some(InterfaceSources { mode: *mode, files })
            }
            None => None,
        };
        Ok(CoverageReport {
            version: 2,
            load_scope: self.load_scope,
            workspace: &self.bazel_info.workspace,
            output_base: self
                .loader
                .buck2
                .is_none()
                .then_some(&self.bazel_info.output_base),
            bazel_release: self
                .loader
                .buck2
                .is_none()
                .then_some(&self.bazel_info.release),
            selected_files: self
                .files
                .iter()
                .map(|file| self.report_file(snapshot, *file))
                .collect::<anyhow::Result<_>>()?,
            checked_files: checked
                .iter()
                .map(|file| self.report_file(snapshot, *file))
                .collect::<anyhow::Result<_>>()?,
            bazel_load_context: self.loader.remapped_bazel_paths().collect(),
            checked_interface_sources,
            loaded_dependencies: graph
                .files
                .difference(checked)
                .filter(|file| !self.files.contains(*file))
                .map(|file| self.report_file(snapshot, *file))
                .collect::<anyhow::Result<_>>()?,
            excluded_inputs: &self.exclusions,
            input_errors: &self.input_errors,
            diagnostics,
            complete: self.input_errors.is_empty()
                && unresolved_loads.is_empty()
                && self.files.is_subset(checked),
            unresolved_loads,
        })
    }
}
