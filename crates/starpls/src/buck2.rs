use std::collections::HashMap;
use std::path::Path;
use std::path::PathBuf;
use std::process::Command;

use anyhow::ensure;
use anyhow::Context;
use parking_lot::Mutex;

/// Cell aliases are local to the importing cell. Ask Buck2 for its effective
/// configuration so includes, command defaults and external cells agree with the build.
pub(crate) struct Cells {
    pub(crate) workspace: PathBuf,
    roots: Vec<PathBuf>,
    aliases: Mutex<HashMap<PathBuf, HashMap<String, PathBuf>>>,
    buildfiles: Mutex<HashMap<PathBuf, Vec<String>>>,
    relative_dirs: Mutex<Option<Vec<PathBuf>>>,
}

impl Cells {
    pub(crate) fn discover(cwd: &Path) -> anyhow::Result<Self> {
        let project = buck2(cwd, &["root", "--kind", "project"])?;
        let workspace =
            PathBuf::from(std::str::from_utf8(&project)?.trim_end_matches(['\n', '\r']));
        ensure!(
            workspace.is_absolute(),
            "buck2 root returned a relative project root"
        );
        let mut roots: Vec<_> = audit(cwd, false)?.into_values().collect();
        roots.sort_by_key(|path| std::cmp::Reverse(path.components().count()));
        roots.dedup();
        Ok(Self {
            workspace,
            roots,
            aliases: Mutex::new(HashMap::new()),
            buildfiles: Mutex::new(HashMap::new()),
            relative_dirs: Mutex::default(),
        })
    }

    pub(crate) fn audit_rule(&self, module: &str, rule: &str) -> anyhow::Result<serde_json::Value> {
        let output = buck2(
            &self.workspace,
            &["audit", "starlark", "module", module, "--rule", rule],
        )?;
        serde_json::from_slice(&output)
            .with_context(|| format!("Invalid Buck2 rule metadata for {module}#{rule}"))
    }

    pub(crate) fn roots(&self) -> &[PathBuf] {
        &self.roots
    }

    fn cell(&self, path: &Path) -> anyhow::Result<&Path> {
        self.roots
            .iter()
            .find(|root| path.starts_with(root))
            .map(PathBuf::as_path)
            .with_context(|| format!("{} is outside the Buck2 cells", path.display()))
    }

    pub(crate) fn is_source(&self, path: &Path) -> anyhow::Result<bool> {
        let cell = self.cell(path)?;
        let mut names = self.buildfiles.lock();
        if !names.contains_key(cell) {
            let config: HashMap<String, String> =
                serde_json::from_slice(&buck2(cell, &["audit", "config", "--json", "buildfile"])?)
                    .context("invalid buck2 audit config response")?;
            let configured = config
                .get("buildfile.name_v2")
                .or_else(|| config.get("buildfile.name"));
            let mut candidates = configured.map_or_else(
                || vec!["BUCK.v2".to_owned(), "BUCK".to_owned()],
                |names| names.split(',').map(str::to_owned).collect(),
            );
            if let Some(extra) = config.get("buildfile.extra_for_test") {
                candidates.push(extra.clone());
            }
            for name in &candidates {
                ensure!(
                    Path::new(name)
                        .file_name()
                        .is_some_and(|part| part == name.as_str())
                        && !name.contains('\\'),
                    "invalid Buck2 buildfile name {name:?}"
                );
            }
            names.insert(cell.to_owned(), candidates);
        }
        let candidates = &names[cell];
        if let Some(index) = candidates
            .iter()
            .position(|name| path.file_name().is_some_and(|part| part == name.as_str()))
        {
            // Buck2 evaluates the first configured buildfile present in each directory.
            return Ok(!candidates[..index]
                .iter()
                .any(|name| path.with_file_name(name).is_file()));
        }
        Ok(path.extension().is_some_and(|ext| ext == "bzl"))
    }

    pub(crate) fn resolve(&self, from: &Path, import: &str) -> anyhow::Result<PathBuf> {
        let cell = self.cell(from)?;
        let (mut base, relative) = if let Some((name, rest)) = import.split_once("//") {
            let base = if matches!(name, "" | "@") {
                cell.to_owned()
            } else {
                let alias = name
                    .strip_prefix('@')
                    .context("a Buck2 cell import begins with @")?;
                self.cell_alias(cell, alias)?
            };
            (base, rest)
        } else {
            (
                from.parent()
                    .context("Buck2 source has no parent directory")?
                    .to_owned(),
                import,
            )
        };

        let (mut dir, filename) = if let Some((dir, filename)) = relative.split_once(':') {
            ensure!(
                !filename.is_empty()
                    && !filename.contains(['/', ':', '\\'])
                    && !matches!(filename, "." | ".."),
                "invalid filename in Buck2 import {import:?}"
            );
            ensure!(
                dir.is_empty() || import.contains("//"),
                "invalid relative Buck2 import {import:?}"
            );
            (dir, Some(filename))
        } else {
            (relative, None)
        };
        if dir.starts_with("../") && !import.contains("//") {
            let mut dirs = self.relative_dirs.lock();
            if dirs.is_none() {
                *dirs = Some(self.relative_import_dirs()?);
            }
            let mut matching = dirs
                .iter()
                .flatten()
                .filter(|d| d.starts_with(cell) && base.starts_with(d));
            let limit = matching
                .next()
                .context("no Buck2 setting allows parent loads here")?;
            ensure!(
                matching.next().is_none(),
                "overlapping Buck2 relative import directories"
            );
            for ancestor in base.ancestors() {
                ensure!(
                    !ancestor.symlink_metadata()?.is_symlink(),
                    "symlink in relative Buck2 import directory"
                );
                if ancestor == limit {
                    break;
                }
            }
            while let Some(rest) = dir.strip_prefix("../") {
                ensure!(
                    base != *limit,
                    "Buck2 import {import:?} leaves its allowed directory"
                );
                base.pop();
                dir = rest;
            }
            ensure!(
                !dir.is_empty(),
                "missing filename in Buck2 import {import:?}"
            );
        }
        ensure!(
            dir.is_empty()
                || dir
                    .split('/')
                    .all(|part| !matches!(part, "" | "." | "..") && !part.contains('\\')),
            "unsupported Buck2 import path {import:?}"
        );
        let mut path = base.join(dir);
        if let Some(filename) = filename {
            path.push(filename);
        }
        ensure!(
            matches!(
                path.extension().and_then(|ext| ext.to_str()),
                Some("bzl" | "json" | "toml")
            ),
            "unsupported Buck2 load {import:?}"
        );
        ensure!(
            self.cell(&path)? == self.cell(&base)?,
            "Buck2 import {import:?} crosses a cell boundary; use the destination cell's name"
        );
        Ok(path)
    }

    fn cell_alias(&self, cell: &Path, alias: &str) -> anyhow::Result<PathBuf> {
        let mut aliases = self.aliases.lock();
        if !aliases.contains_key(cell) {
            aliases.insert(cell.to_owned(), audit(cell, true)?);
        }
        aliases[cell]
            .get(alias)
            .cloned()
            .with_context(|| format!("unknown Buck2 cell alias {alias:?} in {}", cell.display()))
    }

    fn relative_import_dirs(&self) -> anyhow::Result<Vec<PathBuf>> {
        let report: serde_json::Value =
            serde_json::from_slice(&buck2(&self.workspace, &["audit", "settings", "--json"])?)?;
        let value = report["sections"]
            .as_array()
            .into_iter()
            .flatten()
            .find(|section| section["name"] == "paths")
            .and_then(|section| section["settings"].as_array())
            .and_then(|settings| {
                settings
                    .iter()
                    .find(|setting| setting["name"] == "allow_relative_in")
            })
            .and_then(|setting| setting.get("value"))
            .context("buck2 audit settings omitted paths.allow_relative_in")?;
        let names: Option<Vec<String>> = serde_json::from_value(value.clone())?;
        let mut dirs = Vec::new();
        for name in names.unwrap_or_default() {
            let (alias, dir) = name
                .trim()
                .split_once("//")
                .context("invalid Buck2 relative import directory")?;
            let alias = alias.strip_prefix('@').unwrap_or(alias);
            let root = if alias.is_empty() {
                self.workspace.clone()
            } else {
                self.cell_alias(&self.workspace, alias)?
            };
            ensure!(
                dir.is_empty()
                    || dir
                        .split('/')
                        .all(|part| !matches!(part, "" | "." | "..") && !part.contains('\\')),
                "invalid Buck2 relative import directory {dir:?}"
            );
            let path = root.join(dir);
            if self.cell(&path)? == root {
                dirs.push(path);
            }
        }
        Ok(dirs)
    }
}

fn audit(cwd: &Path, aliases: bool) -> anyhow::Result<HashMap<String, PathBuf>> {
    let args: &[&str] = if aliases {
        &["audit", "cell", "--json", "--aliases"]
    } else {
        &["audit", "cell", "--json"]
    };
    serde_json::from_slice(&buck2(cwd, args)?).context("invalid buck2 audit cell response")
}

fn buck2(cwd: &Path, args: &[&str]) -> anyhow::Result<Vec<u8>> {
    let output = Command::new("buck2")
        .current_dir(cwd)
        .args(args)
        .output()
        .context("could not start buck2")?;
    ensure!(
        output.status.success(),
        "buck2 {} in {}: {}",
        args.join(" "),
        cwd.display(),
        String::from_utf8_lossy(&output.stderr).trim_end()
    );
    Ok(output.stdout)
}
