use std::fmt::Debug;
use std::panic;
use std::path::PathBuf;
use std::sync::Arc;

#[cfg(test)]
use dashmap::DashMap;
use ruff_db::diagnostic::render::FileResolver;
use ruff_db::system::System;
use ruff_db::system::SystemPath;
use salsa::Setter;
use starpls_bazel::Builtins;
use starpls_common::Db;
use starpls_common::Diagnostic;
use starpls_common::Dialect;
use starpls_common::File;
use starpls_common::FileInfo;
use starpls_common::LoadItemCandidate;
use starpls_common::ResolvedPath;
use starpls_common::Source;
use starpls_hir::BuiltinDefs;
pub use starpls_hir::Cancelled;
use starpls_hir::Db as _;
use starpls_hir::Environment;
#[cfg(test)]
use starpls_hir::Fixture;
pub use starpls_hir::InferenceOptions;
use starpls_syntax::TextRange;
use starpls_syntax::TextSize;
pub use ty_ide::FoldingRange;
pub use ty_ide::FoldingRangeKind;
pub use ty_ide::InlayHint;
pub use ty_ide::InlayHintKind;
pub use ty_ide::ReferenceKind;
pub use ty_ide::ReferenceTarget;
pub use ty_ide::SemanticToken;
pub use ty_ide::SemanticTokenModifier;
pub use ty_ide::SemanticTokenType;
pub use ty_ide::SemanticTokens;

pub use crate::completions::CompletionItem;
pub use crate::completions::CompletionItemKind;
pub use crate::completions::CompletionMode;
pub use crate::completions::Edit;
pub use crate::completions::InsertReplaceEdit;
pub use crate::completions::TextEdit;
pub use crate::document_symbols::DocumentSymbol;
pub use crate::document_symbols::SymbolKind;
pub use crate::document_symbols::SymbolTag;
pub use crate::find_references::Rename;
pub use crate::hover::Hover;
pub use crate::hover::Markup;
pub use crate::signature_help::ParameterInfo;
pub use crate::signature_help::SignatureHelp;
pub use crate::signature_help::SignatureInfo;
pub use crate::ty::load::LoadDependency;
pub use crate::ty::load::LoadResolution;
pub use crate::ty::DiagnosticRules;
pub use crate::ty::FileRuleOverrides;
pub use crate::ty::RulePath;

mod build_targets;
mod completions;
mod diagnostics;
mod document_symbols;
mod find_references;
mod goto_definition;
mod hover;
mod inlay_hints;
mod selection;
mod semantic_tokens;
mod show_hir;
mod show_syntax_tree;
mod signature_help;
#[cfg(test)]
mod source;
mod ty;
mod util;

#[cfg(test)]
mod incremental;

pub type Cancellable<T> = Result<T, Cancelled>;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum ExternalContractScope {
    /// Check the declarations covered by a workspace stub for an installed dependency.
    Declarations,
    /// Check those declarations and the rest of the explicitly selected source file.
    WholeFile,
}

#[salsa::db]
#[derive(Clone)]
pub(crate) struct Database {
    files: ruff_db::files::Files,
    system: Arc<starpls_common::SourceSystem>,
    vendored: ruff_db::vendored::VendoredFileSystem,
    loader: Arc<dyn FileLoader>,
    environment: Option<Environment>,
    semantic: Arc<ty::SemanticSettings>,
    check_settings: Option<ty::CheckSettings>,
    #[cfg(test)]
    executions: Arc<std::sync::atomic::AtomicUsize>,
    // Drop shared source ownership before Salsa wakes a cancelled writer.
    // That writer requires unique access to `system` after snapshots drain.
    storage: salsa::Storage<Self>,
}

impl Database {
    fn file(
        &self,
        path: &std::path::Path,
        dialect: Dialect,
        info: Option<FileInfo>,
    ) -> anyhow::Result<File> {
        let system_path = starpls_common::system_path(path)?;
        let path = SystemPath::absolute(system_path, self.system.current_directory());
        let info = self.loader.file_info(path.as_std_path(), dialect, info)?;
        File::from_path(self, path.as_std_path(), dialect, info)
    }
}

#[salsa::db]
impl salsa::Database for Database {}

#[salsa::db]
impl ruff_db::Db for Database {
    fn vendored(&self) -> &ruff_db::vendored::VendoredFileSystem {
        let Self {
            storage: _,
            files: _,
            system: _,
            vendored,
            loader: _,
            environment: _,
            semantic: _,
            check_settings: _,
            #[cfg(test)]
                executions: _,
        } = self;
        vendored
    }
    fn system(&self) -> &dyn ruff_db::system::System {
        let Self {
            storage: _,
            files: _,
            system,
            vendored: _,
            loader: _,
            environment: _,
            semantic: _,
            check_settings: _,
            #[cfg(test)]
                executions: _,
        } = self;
        system.as_ref()
    }
    fn files(&self) -> &ruff_db::files::Files {
        let Self {
            storage: _,
            files,
            system: _,
            vendored: _,
            loader: _,
            environment: _,
            semantic: _,
            check_settings: _,
            #[cfg(test)]
                executions: _,
        } = self;
        files
    }
    fn string_literal_decoder(
        &self,
        namespace: &'static str,
    ) -> Option<ruff_db::StringLiteralDecoder> {
        starpls_common::string_literal_decoder(namespace)
    }

    fn module_parser(&self, namespace: &'static str) -> Option<ruff_db::ModuleParser> {
        starpls_common::module_parser(namespace)
    }

    fn annotation_parser(&self, namespace: &'static str) -> Option<ruff_db::AnnotationParser> {
        starpls_common::annotation_parser(namespace)
    }
}
#[salsa::db]
impl starpls_common::Db for Database {
    fn source_system_mut(&mut self) -> &mut starpls_common::SourceSystem {
        salsa::Database::trigger_cancellation(self);
        let Self {
            storage: _,
            files: _,
            system,
            vendored: _,
            loader: _,
            environment: _,
            semantic: _,
            check_settings: _,
            #[cfg(test)]
                executions: _,
        } = self;
        Arc::get_mut(system).expect("snapshots have drained")
    }

    fn load_file(&self, path: &str, dialect: Dialect, from: File) -> anyhow::Result<Option<File>> {
        self.environment().load_revision(self);
        let result = self.loader.load_file(self, path, dialect, from);
        if !matches!(result, Ok(Some(_))) {
            self.depend_on_load_settlement();
        }
        result
    }
    fn depend_on_load_settlement(&self) {
        self.environment().load_settlement_revision(self);
    }
    fn list_load_candidates(
        &self,
        path: &str,
        from: File,
    ) -> anyhow::Result<Option<Vec<LoadItemCandidate>>> {
        self.loader
            .list_load_candidates(self, path, from.dialect, from)
    }
    fn resolve_path(
        &self,
        path: &str,
        dialect: Dialect,
        from: File,
    ) -> anyhow::Result<Option<ResolvedPath>> {
        self.environment().load_revision(self);
        self.loader.resolve_path(self, path, dialect, from)
    }
    fn resolve_build_file(&self, file: File) -> Option<String> {
        self.loader.resolve_build_file(self, file)
    }
}

#[salsa::db]
impl starpls_hir::Db for Database {
    fn environment(&self) -> Environment {
        self.environment
            .expect("database initialization is complete")
    }

    fn set_builtin_defs(
        &mut self,
        dialect: Dialect,
        builtins: Builtins,
        rules: starpls_bazel::build::BuildLanguage,
    ) -> anyhow::Result<()> {
        self.set_native_metadata(dialect, &builtins, &rules)?;
        let defs = self.environment().builtin_defs(self, dialect);
        defs.set_builtins(self).to(builtins);
        defs.set_rules(self).to(rules);
        defs.set_extension(self).to(None);
        defs.set_bazel_version(self).to(None);
        defs.set_configured_members(self).to(Vec::new());
        Ok(())
    }

    fn get_builtin_defs(&self, dialect: &Dialect) -> BuiltinDefs {
        self.environment().builtin_defs(self, *dialect)
    }

    fn set_bazel_prelude_file(&mut self, file_id: File) {
        self.environment().set_prelude_file(self).to(Some(file_id));
    }

    fn get_bazel_prelude_file(&self) -> Option<File> {
        self.environment().prelude_file(self)
    }

    fn set_all_workspace_targets(&mut self, targets: Vec<String>) {
        self.environment()
            .set_all_workspace_targets(self)
            .to(Arc::new(targets));
    }

    fn get_all_workspace_targets(&self) -> Arc<Vec<String>> {
        self.environment().all_workspace_targets(self)
    }
}

/// Provides the main API for querying facts about the source code. This wraps the main `Database` struct.
pub struct Analysis {
    db: Database,
}

impl Analysis {
    pub fn set_analysis_options(
        &mut self,
        strict_generic_narrowing: Option<bool>,
        widen_singleton_collection_elements: Option<bool>,
    ) {
        let settings = self
            .db
            .check_settings
            .expect("database initialization is complete");
        let mut support = ty_python_semantic::AnalysisSettings::default();
        if let Some(enabled) = strict_generic_narrowing {
            support.strict_generic_narrowing = enabled;
        }
        let mut analysis = ty::FileAnalysisSettings::new(support);
        if let Some(enabled) = widen_singleton_collection_elements {
            analysis.source.widen_singleton_collection_elements = enabled;
        }
        settings.set_analysis(&mut self.db).to(analysis);
    }

    pub fn set_rules(&mut self, rules: DiagnosticRules) {
        self.db
            .check_settings
            .expect("database initialization is complete")
            .set_rules(&mut self.db)
            .to(rules);
    }

    pub fn set_file_rules(&mut self, rules: FileRuleOverrides) {
        self.db
            .check_settings
            .expect("database initialization is complete")
            .set_file_rules(&mut self.db)
            .to(rules);
    }

    pub fn set_external_contract_sources(
        &mut self,
        files: impl IntoIterator<Item = (File, ExternalContractScope)>,
    ) {
        self.db
            .check_settings
            .expect("database initialization is complete")
            .set_external_contract_sources(&mut self.db)
            .to(files
                .into_iter()
                .map(|(file, scope)| (file.source, scope))
                .collect());
    }

    pub fn set_static_json_decode(&mut self, enabled: bool) {
        self.db
            .check_settings
            .expect("database initialization is complete")
            .set_static_json_decode(&mut self.db)
            .to(enabled);
    }

    pub fn new(loader: Arc<dyn FileLoader>, options: InferenceOptions) -> anyhow::Result<Self> {
        let cwd = std::env::current_dir()?;
        let cwd = starpls_common::system_path(&cwd)?;
        Ok(Self::with_system(
            loader,
            options,
            ruff_db::system::OsSystem::new(cwd),
        ))
    }

    pub fn with_system(
        loader: Arc<dyn FileLoader>,
        options: InferenceOptions,
        system: impl ruff_db::system::System + 'static,
    ) -> Self {
        let vendored = ty::file_system().clone();
        let semantic = Arc::new(ty::SemanticSettings::new(&vendored));
        let mut db = Database {
            files: Default::default(),
            system: Arc::new(starpls_common::SourceSystem::new(system)),
            vendored,
            storage: Default::default(),
            loader,
            environment: None,
            semantic,
            check_settings: None,
            #[cfg(test)]
            executions: Default::default(),
        };
        #[cfg(test)]
        {
            let executions = db.executions.clone();
            db.storage = salsa::Storage::new(Some(Box::new(move |event| {
                if matches!(event.kind, salsa::EventKind::WillExecute { .. }) {
                    executions.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
                }
            })));
        }
        db.environment = Some(Environment::initialize(&db, options));
        db.check_settings = Some(ty::CheckSettings::new(
            &db,
            DiagnosticRules::default(),
            FileRuleOverrides::default(),
            ty::FileAnalysisSettings::default(),
            false,
            Default::default(),
        ));
        for dialect in [Dialect::Standard, Dialect::Bazel] {
            db.set_builtin_defs(dialect, Builtins::default(), Default::default())
                .expect("bundled native declarations are valid");
        }
        Self { db }
    }

    pub fn file(
        &self,
        path: &std::path::Path,
        dialect: Dialect,
        info: Option<FileInfo>,
    ) -> anyhow::Result<File> {
        let Self { db } = self;
        db.file(path, dialect, info)
    }

    /// Compute a candidate path without opening the interface.
    pub fn adjacent_interface_path(&self, file: File) -> Option<PathBuf> {
        let Self { db } = self;
        ty::interface::adjacent_interface_path(db, file)
    }

    pub fn bazel_build_file(&self, directory: &std::path::Path) -> anyhow::Result<Option<PathBuf>> {
        starpls_common::bazel_build_file(&self.db, directory)
    }

    pub fn open_document(
        &mut self,
        path: &std::path::Path,
        dialect: Dialect,
        info: Option<FileInfo>,
        contents: String,
        version: i32,
    ) -> anyhow::Result<File> {
        let Self { db } = self;
        let system_path = starpls_common::system_path(path)?;
        let path = SystemPath::absolute(system_path, db.system.current_directory());
        let info = db.loader.file_info(path.as_std_path(), dialect, info)?;
        starpls_common::open_document(db, path.as_std_path(), dialect, info, contents, version)
    }

    pub fn close_document(&mut self, path: &std::path::Path) -> anyhow::Result<Option<File>> {
        let Self { db } = self;
        salsa::Database::trigger_cancellation(db);
        let path = starpls_common::system_path(path)?;
        let Some(document) = db.system.document(path) else {
            return Ok(None);
        };
        let file = File::from_path(
            db,
            document.path.as_std_path(),
            document.dialect,
            document.info,
        )?;
        let affected = db.system.paths_for_change(path)?;
        db.source_system_mut().close(path);
        for path in affected {
            ruff_db::files::File::sync_path(db, &path);
        }
        Ok(Some(file))
    }

    pub fn document(&self, path: &std::path::Path) -> Option<&starpls_common::OpenDocument> {
        let Self { db } = self;
        db.system.document(starpls_common::system_path(path).ok()?)
    }

    pub fn validate_document(&self, path: &std::path::Path) -> anyhow::Result<()> {
        let Self { db } = self;
        let path = starpls_common::system_path(path)?;
        db.system.validate_document(path)
    }

    pub fn open_files(&self) -> Vec<File> {
        let Self { db } = self;
        db.system
            .documents()
            .map(|(_, document)| {
                File::from_path(
                    db,
                    document.path.as_std_path(),
                    document.dialect,
                    document.info,
                )
                .expect("open documents have readable source text")
            })
            .collect()
    }

    /// Open documents, their companions, and explicitly configured contracts are diagnostic roots.
    pub fn diagnostic_files(&self) -> Vec<File> {
        let mut files = self.open_files();
        let companions: Vec<_> = files
            .iter()
            .filter_map(|file| ty::interface::adjacent_pair(&self.db, *file).map(|(_, stub)| stub))
            .collect();
        for interface in self.type_interface_files().into_iter().chain(companions) {
            if !files.iter().any(|file| file.source == interface.source) {
                files.push(interface);
            }
        }
        files
    }

    /// Refresh only paths named by the host's filesystem notifications.
    pub fn sync_files(&mut self, paths: &[PathBuf]) -> anyhow::Result<()> {
        let Self { db } = self;
        salsa::Database::trigger_cancellation(db);
        for path in paths {
            let path = starpls_common::system_path(path)?;
            for path in db.system.paths_for_change(path)? {
                ruff_db::files::File::sync_path(db, &path);
            }
        }
        let environment = db.environment();
        let revision = environment.load_revision(db) + 1;
        environment.set_load_revision(db).to(revision);
        Ok(())
    }

    pub fn update_file(&mut self, file: File, contents: String) {
        let Self { db } = self;
        starpls_common::update_file(db, file, contents);
    }

    /// Drain snapshots and invalidate cached host load resolution.
    pub fn invalidate_load_resolution(&mut self) {
        let Self { db } = self;
        salsa::Database::trigger_cancellation(db);
        let environment = db.environment();
        let revision = environment.load_revision(db) + 1;
        environment.set_load_revision(db).to(revision);
    }

    /// Refresh filesystem metadata and host load resolution after repository commands.
    pub fn invalidate_loads(&mut self) {
        self.invalidate_load_resolution();
        ruff_db::files::Files::sync_all(&mut self.db);
    }

    /// Refresh files and retry queries affected by settled host load work.
    /// Successful resolutions must record each input that can change or call
    /// [`Db::depend_on_load_settlement`].
    pub fn refresh_loads_after_settlement(&mut self) {
        let Self { db } = self;
        salsa::Database::trigger_cancellation(db);
        let environment = db.environment();
        let revision = environment.load_settlement_revision(db) + 1;
        environment.set_load_settlement_revision(db).to(revision);
        let started = std::time::Instant::now();
        ruff_db::files::Files::sync_all(db);
        log::debug!(
            target: "sty::timing",
            "Synchronized files: {:?}; {:?}",
            started.elapsed(),
            ruff_db::Db::files(db),
        );
    }

    /// Replace host resolution only after all snapshots using the old host drain.
    pub fn replace_loader(&mut self, loader: Arc<dyn FileLoader>) -> anyhow::Result<()> {
        let Self { db } = self;
        salsa::Database::trigger_cancellation(db);
        db.loader = loader;
        let mut error = None;
        let mut contexts = Vec::new();
        for (source, document) in db.system.documents() {
            match db
                .loader
                .file_info(document.path.as_std_path(), document.dialect, document.info)
            {
                Ok(info) => {
                    if info != document.info {
                        contexts.push((source.to_path_buf(), info));
                    }
                }
                Err(admission) => {
                    error.get_or_insert(admission);
                }
            }
        }
        for (source, info) in contexts {
            db.source_system_mut().set_document_info(&source, info);
        }
        self.invalidate_loads();
        match error {
            Some(error) => Err(error),
            None => Ok(()),
        }
    }

    pub fn snapshot(&self) -> AnalysisSnapshot {
        let Self { db } = self;
        AnalysisSnapshot { db: db.clone() }
    }

    pub fn set_builtin_defs(
        &mut self,
        builtins: Builtins,
        rules: starpls_bazel::build::BuildLanguage,
    ) -> anyhow::Result<()> {
        let Self { db } = self;
        db.set_builtin_defs(Dialect::Bazel, builtins, rules)
    }

    pub fn set_builtin_defs_with_release(
        &mut self,
        builtins: Builtins,
        rules: starpls_bazel::build::BuildLanguage,
        release: &str,
    ) -> anyhow::Result<()> {
        self.set_builtin_defs(builtins, rules)?;
        let defs = self.db.get_builtin_defs(&Dialect::Bazel);
        defs.set_bazel_version(&mut self.db)
            .to(starpls_bazel::env::BazelVersion::parse_release(release));
        Ok(())
    }

    pub fn set_builtin_defs_with_info(
        &mut self,
        mut builtins: Builtins,
        rules: starpls_bazel::build::BuildLanguage,
        info: &starpls_bazel::client::BazelInfo,
    ) -> anyhow::Result<()> {
        let member = starpls_bazel::env::configure_attr_license(&mut builtins, info);
        self.set_builtin_defs_with_release(builtins, rules, &info.release)?;
        let defs = self.db.get_builtin_defs(&Dialect::Bazel);
        defs.set_configured_members(&mut self.db)
            .to(member.into_iter().collect());
        Ok(())
    }

    pub fn set_bazel_prelude_file(&mut self, file_id: File) {
        let Self { db } = self;
        db.set_bazel_prelude_file(file_id);
    }

    pub fn set_all_workspace_targets(&mut self, targets: Vec<String>) {
        let Self { db } = self;
        db.set_all_workspace_targets(targets);
    }

    #[cfg(test)]
    pub(crate) fn new_for_test() -> (Analysis, Arc<SimpleFileLoader>) {
        let loader = Arc::new(SimpleFileLoader::default());
        let analysis = Analysis::with_system(
            loader.clone(),
            Default::default(),
            ruff_db::system::InMemorySystem::default(),
        );
        (analysis, loader)
    }

    #[cfg(test)]
    pub(crate) fn from_single_file_fixture(fixture: &str) -> (Analysis, Fixture) {
        let (mut analysis, loader) = Self::new_for_test();
        let (fixture, _) = Fixture::from_single_file(&mut analysis.db, fixture);
        loader.add_files_from_fixture(&fixture);
        (analysis, fixture)
    }
}

#[derive(Clone)]
pub struct AnalysisSnapshot {
    db: Database,
}

impl AnalysisSnapshot {
    pub fn source_aliases(&self, path: &std::path::Path) -> anyhow::Result<Vec<PathBuf>> {
        let Self { db } = self;
        let path = starpls_common::system_path(path)?;
        let aliases = db.system.source_aliases(path)?;
        Ok(aliases
            .into_iter()
            .map(|path| path.into_std_path_buf())
            .collect())
    }

    pub fn source_path(&self, path: &std::path::Path) -> anyhow::Result<PathBuf> {
        let Self { db } = self;
        let path = starpls_common::system_path(path)?;
        let source = db.system.source_path(path)?;
        Ok(source.into_std_path_buf())
    }

    pub fn path(&self, file: impl Into<ruff_db::files::File>) -> &std::path::Path {
        self.system_path(file)
            .expect("navigation targets have system paths")
    }

    pub fn system_path(&self, file: impl Into<ruff_db::files::File>) -> Option<&std::path::Path> {
        let Self { db } = self;
        file.into()
            .path(db)
            .as_system_path()
            .map(|path| path.as_std_path())
    }

    pub fn document(&self, path: &std::path::Path) -> Option<&starpls_common::OpenDocument> {
        let Self { db } = self;
        db.system.document(starpls_common::system_path(path).ok()?)
    }

    pub fn open_file(&self, path: &std::path::Path) -> Cancellable<Option<File>> {
        self.query(|db| {
            let path = starpls_common::system_path(path).ok()?;
            let path = SystemPath::absolute(path, db.system.current_directory());
            let document = db.system.document(&path)?;
            // Sharing bytes does not change the requested semantic context.
            if document.path != path {
                return None;
            }
            File::from_path(db, path.as_std_path(), document.dialect, document.info).ok()
        })
    }

    /// The implicit companion for this logical source or interface, if no explicit mapping wins.
    pub fn adjacent_interface_pair(&self, file: File) -> Option<(File, File)> {
        ty::interface::adjacent_pair(&self.db, file)
    }

    pub fn is_type_interface_root(&self, file: File) -> bool {
        let Self { db } = self;
        file.is_type_interface(db)
            && (db
                .environment()
                .type_interfaces(db)
                .values()
                .any(|(_, interface)| interface.source == file.source)
                || self
                    .adjacent_interface_pair(file)
                    .is_some_and(|(source, _)| self.document(source.path(db)).is_some()))
    }

    pub fn file_revision(&self, file: File) -> Cancellable<ruff_db::file_revision::FileRevision> {
        self.query(|db| file.source.revision(db))
    }

    pub fn completions(
        &self,
        pos: FilePosition,
        trigger_character: Option<String>,
    ) -> Cancellable<Option<Vec<CompletionItem>>> {
        self.query(|db| completions::completions(db, pos, trigger_character))
    }

    pub fn diagnostics(&self, file_id: File) -> Cancellable<Vec<Diagnostic>> {
        self.query(|db| diagnostics::diagnostics(db, file_id))
    }

    /// Check a saved Buck2 callback against the schema of an evaluated rule.
    pub fn evaluated_buck2_rule_diagnostics(
        &self,
        file: File,
        rule: &serde_json::Value,
    ) -> Cancellable<Result<Vec<Diagnostic>, &'static str>> {
        self.query(|db| ty::context::evaluated_buck2_rule_diagnostics(db, file, rule))
    }

    /// Sources selected by active repository rule calls in this MODULE file.
    pub fn diagnostic_loads(&self, file: File) -> Cancellable<Vec<(File, LoadDependency)>> {
        self.query(|db| ty::repository_rule_dependencies(db, file))
    }

    pub fn load_dependencies(&self, file: File) -> Cancellable<Vec<LoadDependency>> {
        self.query(|db| ty::load::dependencies(db, file).to_vec())
    }

    /// Resolve one requested load without walking its dependencies.
    pub fn resolve_load(&self, file: File, module: &str) -> Cancellable<LoadResolution> {
        self.query(|db| ty::load::resolve_dependency(db, file, module))
    }

    /// Return syntactic load edges without resolving their paths.
    pub fn load_statement_locations(&self, file: File) -> Cancellable<Vec<LoadDependency>> {
        self.query(|db| ty::load::statement_locations(db, file).to_vec())
    }

    /// Return possible module-extension dependency sites without resolving their paths.
    pub fn module_extension_locations(&self, file: File) -> Cancellable<Vec<LoadDependency>> {
        self.query(|db| ty::load::module_extension_locations(db, file))
    }

    /// Renders diagnostics obtained from this snapshot using its captured source.
    pub fn render_diagnostics(
        &self,
        render: impl FnOnce(&dyn FileResolver) -> String + panic::UnwindSafe,
    ) -> Cancellable<String> {
        self.query(|db| render(db))
    }

    pub fn document_symbols(&self, file_id: File) -> Cancellable<Option<Vec<DocumentSymbol>>> {
        self.query(|db| document_symbols::document_symbols(db, file_id))
    }

    pub fn reference_name(&self, pos: FilePosition) -> Cancellable<Option<String>> {
        self.query(|db| find_references::reference_name(db, pos))
    }

    pub fn find_references(
        &self,
        pos: FilePosition,
        include_declaration: bool,
    ) -> Cancellable<Option<Vec<Location>>> {
        let file = pos.file_id;
        self.workspace_references(pos, &[file], include_declaration)
    }

    pub fn workspace_references(
        &self,
        pos: FilePosition,
        candidates: &[File],
        include_declaration: bool,
    ) -> Cancellable<Option<Vec<Location>>> {
        self.query(|db| {
            find_references::workspace_references(db, pos, candidates, include_declaration)
        })
    }

    pub fn rename(
        &self,
        pos: FilePosition,
        candidates: &[File],
        new_name: Option<&str>,
    ) -> Cancellable<anyhow::Result<Option<Rename>>> {
        self.query(|db| find_references::rename(db, pos, candidates, new_name))
    }

    /// Candidate discovery checks cancellation even while walking non-source directories.
    pub fn check_cancelled(&self) -> Cancellable<()> {
        self.query(salsa::Database::unwind_if_revision_cancelled)
    }

    pub fn file(
        &self,
        path: &std::path::Path,
        dialect: Dialect,
        info: Option<FileInfo>,
    ) -> Cancellable<anyhow::Result<File>> {
        self.query(|db| db.file(path, dialect, info))
    }

    pub fn reference_files(&self) -> Cancellable<Vec<File>> {
        self.query(|db| {
            let mut files: Vec<_> = db
                .system
                .documents()
                .filter_map(|(_, document)| {
                    File::from_path(
                        db,
                        document.path.as_std_path(),
                        document.dialect,
                        document.info,
                    )
                    .ok()
                })
                .collect();
            let companions: Vec<_> = files
                .iter()
                .filter_map(|file| ty::interface::adjacent_pair(db, *file))
                .flat_map(|(source, stub)| [source, stub])
                .collect();
            files.extend(companions);
            for (source, stub) in db.environment().type_interfaces(db).values() {
                files.extend([*source, *stub]);
            }
            files
        })
    }

    pub fn document_highlights(
        &self,
        pos: FilePosition,
    ) -> Cancellable<Option<Vec<ReferenceTarget>>> {
        self.query(|db| find_references::find_references(db, pos, true))
    }

    pub fn goto_definition(
        &self,
        pos: FilePosition,
        skip_re_exports: bool,
    ) -> Cancellable<Option<Vec<LocationLink>>> {
        self.query(|db| goto_definition::goto_definition(db, pos, skip_re_exports))
    }

    pub fn hover(&self, pos: FilePosition) -> Cancellable<Option<Hover>> {
        self.query(|db| hover::hover(db, pos))
    }

    pub fn source(&self, file: impl Into<ruff_db::files::File>) -> Cancellable<Source> {
        let file = file.into();
        self.query(move |db| starpls_common::source(db, file))
    }

    pub fn show_hir(&self, file_id: File) -> Cancellable<Option<String>> {
        self.query(|db| show_hir::show_hir(db, file_id))
    }

    pub fn show_syntax_tree(&self, file_id: File) -> Cancellable<Option<String>> {
        self.query(|db| show_syntax_tree::show_syntax_tree(db, file_id))
    }

    pub fn signature_help(&self, pos: FilePosition) -> Cancellable<Option<SignatureHelp>> {
        self.query(|db| signature_help::signature_help(db, pos))
    }

    pub fn semantic_tokens(
        &self,
        file: File,
        range: Option<TextRange>,
    ) -> Cancellable<SemanticTokens> {
        self.query(|db| semantic_tokens::semantic_tokens(db, file, range))
    }

    pub fn selection_ranges(&self, pos: FilePosition) -> Cancellable<Vec<TextRange>> {
        self.query(|db| {
            let file = db.starlark_program_file(pos.file_id).python_file(db);
            ty_ide::selection_range(db, file, u32::from(pos.pos).into())
                .into_iter()
                .map(util::text_range)
                .collect()
        })
    }

    pub fn folding_ranges(&self, file: File) -> Cancellable<Vec<FoldingRange>> {
        self.query(|db| {
            ty_ide::folding_ranges(db, db.starlark_program_file(file).python_file(db), None)
        })
    }

    pub fn inlay_hints(&self, file: File, range: TextRange) -> Cancellable<Vec<InlayHint>> {
        self.query(|db| inlay_hints::inlay_hints(db, file, range))
    }

    /// Helper method to handle Salsa cancellations.
    fn query<'a, F, T>(&'a self, f: F) -> Cancellable<T>
    where
        F: FnOnce(&'a Database) -> T + panic::UnwindSafe,
    {
        starpls_hir::Cancelled::catch(|| {
            let Self { db } = self;
            f(db)
        })
    }
}

impl panic::RefUnwindSafe for AnalysisSnapshot {}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Location {
    pub file_id: File,
    pub range: TextRange,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum LocationLink {
    Local {
        origin_selection_range: Option<TextRange>,
        target_range: TextRange,
        target_selection_range: TextRange,
        target_file_id: ruff_db::files::File,
    },
    External {
        origin_selection_range: Option<TextRange>,
        target_path: PathBuf,
    },
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct FilePosition {
    pub file_id: File,
    pub pos: TextSize,
}

/// A trait for loading a path and listing its exported symbols.
pub trait FileLoader: Send + Sync + 'static {
    /// Validate the logical path before using an implicit interface or its source.
    fn prepare_adjacent_file(&self, _path: &std::path::Path) -> anyhow::Result<()> {
        Ok(())
    }

    /// Establish host context before a file enters semantic analysis.
    fn file_info(
        &self,
        _path: &std::path::Path,
        _dialect: Dialect,
        info: Option<FileInfo>,
    ) -> anyhow::Result<Option<FileInfo>> {
        Ok(info)
    }

    fn resolve_path(
        &self,
        db: &dyn Db,
        path: &str,
        dialect: Dialect,
        from: File,
    ) -> anyhow::Result<Option<ResolvedPath>>;

    /// Open the Starlark file corresponding to the given `path` and of the given `Dialect`.
    fn load_file(
        &self,
        db: &dyn Db,
        path: &str,
        dialect: Dialect,
        from: File,
    ) -> anyhow::Result<Option<File>>;

    /// Returns a list of Starlark modules that can be loaded from the given `path`.
    fn list_load_candidates(
        &self,
        db: &dyn Db,
        path: &str,
        dialect: Dialect,
        from: File,
    ) -> anyhow::Result<Option<Vec<LoadItemCandidate>>>;

    /// If the specified file is a BUILD file, returns its package.
    fn resolve_build_file(&self, db: &dyn Db, file_id: File) -> Option<String>;
}

/// Simple implementation of [`FileLoader`] backed by a HashMap.
#[cfg(test)]
#[derive(Default)]
pub(crate) struct SimpleFileLoader {
    files: DashMap<String, File>,
    requests: std::sync::Mutex<Vec<String>>,
}

#[cfg(test)]
impl SimpleFileLoader {
    pub(crate) fn add_files_from_fixture(&self, fixture: &Fixture) {
        for (path, file) in &fixture.path_to_file_id {
            self.files.insert(path.to_string_lossy().to_string(), *file);
        }
    }
}

#[cfg(test)]
impl FileLoader for SimpleFileLoader {
    fn resolve_path(
        &self,
        _db: &dyn Db,
        _path: &str,
        _dialect: Dialect,
        _from: File,
    ) -> anyhow::Result<Option<ResolvedPath>> {
        Ok(None)
    }

    fn load_file(
        &self,
        db: &dyn Db,
        path: &str,
        dialect: Dialect,
        _from: File,
    ) -> anyhow::Result<Option<File>> {
        self.requests.lock().unwrap().push(path.to_owned());
        let result = if let Some(file) = self.files.get(path) {
            File::from_path(db, file.path(db), file.dialect, file.info)
        } else {
            File::from_path(db, std::path::Path::new(path), dialect, None)
        };
        result.map(Some)
    }

    fn list_load_candidates(
        &self,
        _db: &dyn Db,
        _path: &str,
        _dialect: Dialect,
        _from: File,
    ) -> anyhow::Result<Option<Vec<LoadItemCandidate>>> {
        Ok(None)
    }

    fn resolve_build_file(&self, _db: &dyn Db, _file_id: File) -> Option<String> {
        None
    }
}
