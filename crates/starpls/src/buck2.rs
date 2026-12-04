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
        })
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
        let (base, relative) = if let Some((name, rest)) = import.split_once("//") {
            let base = if matches!(name, "" | "@") {
                cell.to_owned()
            } else {
                let alias = name
                    .strip_prefix('@')
                    .context("a Buck2 cell import begins with @")?;
                let mut aliases = self.aliases.lock();
                if !aliases.contains_key(cell) {
                    aliases.insert(cell.to_owned(), audit(cell, true)?);
                }
                aliases[cell]
                    .get(alias)
                    .with_context(|| {
                        format!("unknown Buck2 cell alias {alias:?} in {}", cell.display())
                    })?
                    .clone()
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

        let (dir, filename) = if let Some((dir, filename)) = relative.split_once(':') {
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
        // Backward relative imports depend on the module's allowed import directory.
        // Without that Buck2 input, resolving them against the cell root is unsafe.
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
