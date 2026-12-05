use ruff_db::diagnostic::Diagnostic;
use ruff_db::files::File;
use ruff_db::vendored::VendoredFileSystem;
use ruff_python_ast::name::Name;
use starpls_bazel::APIContext;
use starpls_common::Dialect;
use starpls_common::FileInfo;
use starpls_hir::Db as _;
use ty_python_core::definition::Definition;
use ty_python_core::definition::ProvidedStatement;
use ty_python_core::program::Program;
use ty_python_core::program::ProgramSettings;
use ty_python_core::ProgramFile;
use ty_python_semantic::dependency::DependencyMetadata;
use ty_python_semantic::lint::LintRegistry;
use ty_python_semantic::lint::RuleSelection;
use ty_python_semantic::provided::BuiltinUsage;
use ty_python_semantic::provided::ProvidedBindingResolution;
use ty_python_semantic::provided::ProvidedBindingValue;
use ty_python_semantic::types::KnownClass;
use ty_python_semantic::types::KnownInstanceType;
use ty_python_semantic::types::Type;
use ty_python_semantic::types::TypedDictType;
use ty_python_semantic::types::UnionType;
use ty_python_semantic::AnalysisSettings;
use ty_python_semantic::Db as _;
use ty_python_semantic::ProgramEnvironment;
use ty_python_semantic::ReturnTypeInference;
use ty_site_packages::PythonVersionWithSource;

use crate::Database;

mod annotations;
mod buck2_data;
pub(super) mod context;
mod diagnostics;
mod factory;
mod forwarded_rule;
mod host;
pub(crate) mod interface;
mod keywords;
pub(crate) mod load;
mod module_extension;
mod native;
mod providers;
mod reflection;
mod reflection_origins;
mod repository_rule;
mod shapes;
mod strictness;
mod support;

pub(crate) use diagnostics::check;
pub(crate) use diagnostics::CheckSettings;
pub use diagnostics::DiagnosticRules;
pub use diagnostics::FileRuleOverrides;
pub use diagnostics::RulePath;
pub(crate) use factory::Documentation;
pub(crate) use repository_rule::dependencies as repository_rule_dependencies;
pub(crate) use support::file_system;

pub(crate) struct SemanticSettings {
    program: ProgramSettings,
}

/// Source-specific inference settings and the Python settings used for support declarations.
#[derive(Clone, Debug, Eq, PartialEq)]
pub(crate) struct FileAnalysisSettings {
    pub source: AnalysisSettings,
    pub support: AnalysisSettings,
}

impl FileAnalysisSettings {
    pub(crate) fn new(support: AnalysisSettings) -> Self {
        let source = AnalysisSettings {
            return_type_inference: ReturnTypeInference::Always,
            ..support.clone()
        };
        Self { source, support }
    }
}

impl Default for FileAnalysisSettings {
    fn default() -> Self {
        Self::new(AnalysisSettings::default())
    }
}

impl SemanticSettings {
    pub(crate) fn new(vendored: &VendoredFileSystem) -> Self {
        let mut program = ProgramSettings::empty(vendored);
        // Semantic node identities must use the same parse as starpls_common::parsed_module.
        program.python_version.version = starpls_common::PARSER_VERSION;
        Self { program }
    }
}

// Reading only stable inputs keeps interned file identities independent of loader revisions.
#[salsa::tracked(returns(copy))]
fn starlark_program_file(
    db: &dyn interface::Db,
    source: File,
    context: (Dialect, Option<FileInfo>),
) -> ProgramFile<'_> {
    let (dialect, info) = context;
    let file = starpls_common::File {
        source,
        dialect,
        info,
    };
    let dialect = match dialect {
        Dialect::Standard => "standard",
        Dialect::Buck2 => "buck2",
        Dialect::Bazel => "bazel",
    };
    let (context, bundled_cc_common) = match info {
        None => ("none", false),
        Some(FileInfo::Bazel {
            api_context,
            is_external: _,
            bundled_cc_common,
        }) => {
            let context = match api_context {
                APIContext::Bzl => "bzl",
                APIContext::Build => "build",
                APIContext::Module => "module",
                APIContext::Repo => "repo",
                APIContext::Workspace => "workspace",
                APIContext::Prelude => "prelude",
                APIContext::Cquery => "cquery",
                APIContext::Vendor => "vendor",
            };
            (context, bundled_cc_common)
        }
    };
    let origin = if file.is_external() == Some(true) {
        "external"
    } else {
        "local"
    };
    let bundled = if bundled_cc_common {
        ":bundled-cc-common"
    } else {
        ""
    };
    let namespace = Name::new(format!("starpls:{dialect}:{context}:{origin}{bundled}"));
    let default = Program::from_settings(db, db.program_settings());
    let program = Program::with_semantic_namespace(
        db,
        default.python_platform(db),
        default.resolver_environment(db),
        &namespace,
    );
    let python_file = file
        .source_mode(db)
        .python_file(db, source, program.python_version(db));
    let kind = if file.is_type_interface(db) {
        ty_python_core::ProgramFileKind::Stub
    } else {
        ty_python_core::ProgramFileKind::Source
    };
    ProgramFile::from_python_file_with_kind(db, python_file, program, kind)
}

fn starlark_program_dialect(db: &Database, program: Program<'_>) -> Option<Dialect> {
    let namespace = program.semantic_namespace(db).as_ref()?;
    let mut parts = namespace.as_str().split(':');
    if parts.next()? != "starpls" {
        return None;
    }
    match parts.next()? {
        "standard" => Some(Dialect::Standard),
        "buck2" => Some(Dialect::Buck2),
        "bazel" => Some(Dialect::Bazel),
        _ => None,
    }
}

impl Database {
    pub(crate) fn set_native_metadata(
        &mut self,
        dialect: Dialect,
        builtins: &starpls_bazel::Builtins,
        rules: &starpls_bazel::build::BuildLanguage,
    ) -> anyhow::Result<()> {
        let source = native::generate(dialect, builtins, rules)?;
        self.install_native_source(source);
        Ok(())
    }

    fn install_native_source(&mut self, source: native::DeclarationSource) {
        use starpls_common::Db;

        let native::DeclarationSource { path, contents } = source;
        let changed = self.source_system_mut().set_virtual_source(&path, contents);
        if let Some(file) = self.files.try_virtual_file(&path) {
            if changed {
                file.sync(self);
            }
        } else {
            self.files.virtual_file(self, &path);
        }
    }

    /// Selects semantics using the same host identity as source navigation and loads.
    pub(crate) fn starlark_program_file(&self, file: starpls_common::File) -> ProgramFile<'_> {
        let starpls_common::File {
            source,
            dialect,
            info,
        } = file;
        starlark_program_file(self, source, (dialect, info))
    }

    pub(crate) fn starlark_file(&self, file: ProgramFile<'_>) -> Option<starpls_common::File> {
        if file.file(self).path(self).is_vendored_path() {
            return None;
        }
        let namespace = file.program(self).semantic_namespace(self).as_ref()?;
        let (dialect, info) = source_context(reflection::source_namespace(namespace))?;
        Some(starpls_common::File {
            source: file.file(self),
            dialect,
            info,
        })
    }
}

fn source_context(namespace: &str) -> Option<(Dialect, Option<FileInfo>)> {
    let mut parts = namespace.split(':');
    if parts.next()? != "starpls" {
        return None;
    }
    let dialect = match parts.next()? {
        "standard" => Dialect::Standard,
        "buck2" => Dialect::Buck2,
        "bazel" => Dialect::Bazel,
        _ => return None,
    };
    let api_context = match parts.next()? {
        "none" => None,
        "bzl" => Some(APIContext::Bzl),
        "build" => Some(APIContext::Build),
        "module" => Some(APIContext::Module),
        "repo" => Some(APIContext::Repo),
        "workspace" => Some(APIContext::Workspace),
        "prelude" => Some(APIContext::Prelude),
        "cquery" => Some(APIContext::Cquery),
        "vendor" => Some(APIContext::Vendor),
        _ => return None,
    };
    let is_external = match parts.next()? {
        "local" => false,
        "external" => true,
        _ => return None,
    };
    let bundled_cc_common = match parts.next() {
        Some(namespace) => {
            if namespace != "bundled-cc-common" {
                return None;
            }
            true
        }
        None => false,
    };
    if parts.next().is_some() {
        return None;
    }
    Some((
        dialect,
        api_context.map(|api_context| FileInfo::Bazel {
            api_context,
            is_external,
            bundled_cc_common,
        }),
    ))
}

impl Database {
    /// Select language declarations without BUILD prelude lookup. Unattached
    /// type comments have no source declaration scope or prelude contract.
    pub(crate) fn annotation_builtin<'db>(
        &'db self,
        source: starpls_common::File,
        name: &str,
    ) -> Option<ty_python_semantic::types::Type<'db>> {
        let file = self.starlark_program_file(source);
        match self.language_builtin(file, name, BuiltinUsage::Annotation) {
            Some(binding) => binding.resolve_type(self),
            None => ty_python_semantic::SemanticModel::new(self, self.program_file(source.source))
                .builtin_type(name, BuiltinUsage::Annotation),
        }
    }

    pub(crate) fn prelude_for_file(
        &self,
        file: starpls_common::File,
    ) -> Option<starpls_common::File> {
        use starpls_hir::Db;

        if file.api_context() == Some(APIContext::Build) && file.is_external() == Some(false) {
            self.get_bazel_prelude_file()
        } else {
            None
        }
    }

    /// Names come from the same inventory and usage policy as native declarations.
    /// Lexical bindings and their shadowing are supplied separately by Ty.
    pub(crate) fn builtin_completion_names(
        &self,
        file: starpls_common::File,
        usage: BuiltinUsage,
    ) -> std::collections::BTreeMap<String, bool> {
        use starpls_hir::Db;

        if matches!(usage, BuiltinUsage::Annotation) || file.is_type_interface(self) {
            let definitions = self.get_builtin_defs(&file.dialect);
            let candidates = definitions
                .builtins(self)
                .r#type
                .iter()
                .map(|class| class.name.as_str())
                .chain(starpls_bazel::BUILTINS_VALUES_DENY_LIST.iter().copied())
                .chain([
                    "str",
                    "string",
                    "Any",
                    "Unknown",
                    "unknown",
                    "Sequence",
                    "Mapping",
                    "object",
                    "property",
                    "record",
                    "ProviderKey",
                    native::MODULE_EXTENSION_TYPE,
                    "JavaCommonInternal",
                    "CcInternal",
                    "HeaderInfo",
                    "GeneratedFile",
                    "Intersection",
                    "Top",
                    "KeywordArgs",
                ])
                .chain(
                    native::BAZEL_ANNOTATION_ALIASES
                        .iter()
                        .map(|(name, _)| *name),
                )
                .chain(native::TYPING_ANNOTATIONS.iter().copied())
                .chain(native::COMMON_RULE_ATTRS.iter().map(|(name, _)| *name));
            return candidates
                .filter(|name| {
                    matches!(
                        self.annotation_builtin(file, name),
                        Some(
                            Type::ClassLiteral(_)
                                | Type::GenericAlias(_)
                                | Type::KnownInstance(KnownInstanceType::TypeAliasType(_))
                                | Type::Dynamic(_)
                                | Type::SpecialForm(_)
                        )
                    )
                })
                .map(|name| (name.to_owned(), false))
                .collect();
        }

        let mut names: std::collections::BTreeMap<_, _> = starpls_bazel::BUILTINS_VALUES_DENY_LIST
            .iter()
            .filter(|name| !matches!(**name, "True" | "False" | "None"))
            .map(|name| ((*name).to_owned(), true))
            .collect();
        if file.dialect == Dialect::Buck2 {
            names.extend(
                native::BUCK2_FUNCTIONS
                    .iter()
                    .map(|name| ((*name).to_owned(), true))
                    .chain(
                        native::BUCK2_VALUES
                            .iter()
                            .map(|name| ((*name).to_owned(), false)),
                    ),
            );
        }
        if let Some(context) = file.api_context() {
            let definitions = self.get_builtin_defs(&file.dialect);
            names.extend(
                native::globals(
                    file.dialect,
                    context,
                    definitions.builtins(self),
                    definitions.rules(self),
                )
                .into_iter()
                .map(|(name, value)| (name, value.callable.is_some())),
            );
        }
        names
    }

    fn language_builtin<'db>(
        &'db self,
        file: ProgramFile<'db>,
        name: &str,
        usage: BuiltinUsage,
    ) -> Option<ProvidedBindingValue<'db>> {
        use starpls_hir::Db;

        let source_file = self.starlark_file(file)?;
        let is_interface = source_file.is_type_interface(self);
        let usage = if is_interface {
            BuiltinUsage::Annotation
        } else {
            usage
        };
        if matches!(name, "Protocol" | "TypedDict") && !is_interface {
            return Some(ProvidedBindingValue::Unresolved);
        }
        if name == "string" {
            if matches!(usage, BuiltinUsage::Runtime) {
                return Some(ProvidedBindingValue::Unresolved);
            }
            let environment = ProgramEnvironment::from_file(file);
            return Some(ProvidedBindingValue::Value(
                KnownClass::Str.to_class_literal(self, &environment),
            ));
        }
        let definitions = self.get_builtin_defs(&source_file.dialect);
        definitions.builtins(self);
        definitions.rules(self);
        if starpls_bazel::BUILTINS_VALUES_DENY_LIST.contains(&name) {
            if matches!(usage, BuiltinUsage::Runtime) {
                let native_file = self
                    .files
                    .try_virtual_file(&native::path(source_file.dialect))?;
                let declaration = ProvidedBindingValue::Export {
                    value: None,
                    file: self.program_file(native_file.file()),
                    name: Name::new(name),
                };
                if declaration.clone().resolve_type(self).is_some() {
                    return Some(declaration);
                }
            }
            return None;
        }
        if matches!(usage, BuiltinUsage::Annotation) {
            match name {
                "property" => {
                    return Some(if is_interface {
                        ProvidedBindingValue::Value(
                            KnownClass::Property
                                .to_class_literal(self, &ProgramEnvironment::from_file(file)),
                        )
                    } else {
                        ProvidedBindingValue::Unresolved
                    });
                }
                "object" => {
                    return Some(ProvidedBindingValue::Value(
                        KnownClass::Object
                            .to_class_literal(self, &ProgramEnvironment::from_file(file)),
                    ))
                }
                "unknown" => {
                    return Some(ProvidedBindingValue::Value(
                        ty_python_semantic::types::Type::unknown(),
                    ))
                }
                "Unknown" => {
                    return Some(ProvidedBindingValue::Value(
                        ty_python_semantic::types::Type::unknown(),
                    ))
                }
                "Any" => {
                    return Some(ProvidedBindingValue::Value(
                        ty_python_semantic::types::Type::Dynamic(
                            ty_python_semantic::types::DynamicType::Any,
                        ),
                    ))
                }
                "Sequence" => {
                    return Some(ProvidedBindingValue::Value(
                        KnownClass::Sequence
                            .to_class_literal(self, &ProgramEnvironment::from_file(file)),
                    ))
                }
                "Mapping" => {
                    return Some(ProvidedBindingValue::Value(
                        KnownClass::Mapping
                            .to_class_literal(self, &ProgramEnvironment::from_file(file)),
                    ))
                }
                _ => {}
            }
        }
        let (context, bundled_cc_common) = match source_file.info {
            Some(FileInfo::Bazel {
                api_context,
                is_external: _,
                bundled_cc_common,
            }) => (api_context, bundled_cc_common),
            None => (APIContext::Bzl, false),
        };
        let native_file = self
            .files
            .try_virtual_file(&native::path(source_file.dialect))?;
        let declarations = ty_python_semantic::Db::program_file(self, native_file.file());
        let value = if source_file.dialect == Dialect::Bazel
            && matches!(usage, BuiltinUsage::Runtime)
            && name == "native"
        {
            native::namespace(self, declarations)
        } else {
            None
        };
        let name = if matches!(usage, BuiltinUsage::Annotation) {
            Name::new(format!("_starpls_annotation_{name}"))
        } else if source_file.dialect == Dialect::Buck2
            && (native::BUCK2_FUNCTIONS.contains(&name) || native::BUCK2_VALUES.contains(&name))
        {
            Name::new(name)
        } else {
            let original = Name::new(native::export_name(context, name));
            if name == "cc_common"
                && source_file.dialect == Dialect::Bazel
                && bundled_cc_common
                && context == APIContext::Bzl
            {
                let binding = ProvidedBindingValue::Export {
                    value: None,
                    file: declarations,
                    name: original.clone(),
                };
                if let Some(namespace) = binding
                    .resolve_type(self)
                    .and_then(|_| native::bundled_cc_common(self, declarations))
                {
                    return Some(ProvidedBindingValue::Value(namespace));
                }
            }
            original
        };
        Some(ProvidedBindingValue::Export {
            value,
            file: declarations,
            name,
        })
    }
}

#[salsa::db]
impl ty_module_resolver::Db for Database {}

#[salsa::db]
impl ty_python_core::Db for Database {
    fn should_check_file(&self, file: File) -> bool {
        !file.path(self).is_vendored_path()
    }

    fn type_aliases_bind_runtime_names(&self, file: ProgramFile<'_>) -> bool {
        self.starlark_file(file)
            .is_none_or(|file| file.is_type_interface(self))
    }

    fn source_exclusions(&self, file: ProgramFile<'_>) -> ty_python_core::SourceExclusions {
        let Some(file) = self.starlark_file(file) else {
            return ty_python_core::SourceExclusions::default();
        };
        let parsed = starpls_common::parsed_module(self, file).load(self);
        ty_python_core::SourceExclusions::from_statements(
            starpls_common::syntax_exclusions(self, file)
                .iter()
                .map(|node| {
                    let ruff_python_ast::AnyRootNodeRef::Stmt(statement) =
                        parsed.get_by_index(*node)
                    else {
                        unreachable!("validation excludes whole statements")
                    };
                    statement
                }),
        )
    }

    fn provided_statements(&self, file: ProgramFile<'_>) -> Vec<ProvidedStatement> {
        self.starlark_file(file)
            .map_or_else(Vec::new, |file| load::statements(self, file))
    }

    fn provided_annotation<'db>(
        &'db self,
        file: ProgramFile<'db>,
        owner: ruff_python_ast::NodeIndex,
    ) -> Option<ty_python_core::ProvidedAnnotation<'db>> {
        let file = self.starlark_file(file)?;
        starpls_hir::Source::new(self)
            .type_comment_annotation(file, owner)
            .map(ty_python_core::ProvidedAnnotation::Range)
            .or_else(|| interface::binding_annotation(self, file, owner))
            .or_else(|| interface::implementation_annotation(self, file, owner))
    }
}

#[salsa::db]
impl ty_python_semantic::Db for Database {
    fn provided_dict_pop_keyword_default(&self, program: Program<'_>) -> bool {
        starlark_program_dialect(self, program) == Some(Dialect::Bazel)
    }

    fn provided_function_is_builtin(&self, definition: Definition<'_>) -> bool {
        native::is_builtin_function(self, definition)
    }

    fn provided_type_reference<'db>(
        &'db self,
        file: ProgramFile<'db>,
        value_type: Type<'db>,
        _definition: Option<Definition<'db>>,
    ) -> Option<Type<'db>> {
        let source = self.starlark_file(file)?;
        if source.dialect == Dialect::Buck2 && matches!(value_type, Type::TypeForm(_)) {
            return value_type.try_project_type_form(self, &ProgramEnvironment::from_file(file));
        }
        factory::common_rule_attrs(self, file, value_type)
            .or_else(|| context::target_type_reference(self, file, value_type))
            .or_else(|| providers::constructor_instance(self, value_type, file))
    }

    fn provided_instance_fields<'db>(
        &'db self,
        file: ProgramFile<'db>,
        data: &ty_python_semantic::provided::ProvidedData,
    ) -> Option<ty_python_semantic::provided::ProvidedInstanceFields<'db>> {
        providers::fields(self, file, data)
    }

    fn provided_type_application<'db>(
        &'db self,
        application: ty_python_semantic::provided::ProvidedTypeApplication<'_, 'db>,
        context: &mut dyn ty_python_semantic::provided::TypeExpressionContext<'db>,
    ) -> Option<Type<'db>> {
        keywords::type_application(self, &application, context)
            .or_else(|| providers::type_application(self, &application, context))
            .or_else(|| context::type_application(self, &application, context))
            .or_else(|| shapes::type_application(self, application, context))
    }

    fn provided_parameter_type<'db>(
        &'db self,
        definition: Definition<'db>,
    ) -> Option<ty_python_semantic::types::Type<'db>> {
        context::parameter_type(self, definition)
            .or_else(|| providers::parameter_type(self, definition))
    }

    fn provided_annotated_parameter_entry<'db>(
        &'db self,
        definition: Definition<'db>,
        declared: Type<'db>,
    ) -> Option<Type<'db>> {
        context::registered_parameter_type(self, definition, Some(declared))
    }

    fn provided_function_return_type<'db>(
        &'db self,
        definition: Definition<'db>,
    ) -> Option<ty_python_semantic::provided::ProvidedReturnType<'db>> {
        let (ty, source) = providers::return_contract(self, definition)?;
        Some(ty_python_semantic::provided::ProvidedReturnType { ty, source })
    }

    fn provided_contextual_parameters(&self, definition: Definition<'_>) -> Box<[Name]> {
        context::contextual_parameters(self, definition)
    }

    fn provided_call_argument_context<'db>(
        &'db self,
        call: &ty_python_semantic::types::CheckedCall<'_, 'db>,
        parameter: &str,
    ) -> Option<Type<'db>> {
        context::argument_context(self, call, parameter)
    }

    fn provided_call_target<'db>(
        &'db self,
        file: ProgramFile<'db>,
        call: &ruff_python_ast::ExprCall,
        class: Type<'db>,
        data: &ty_python_semantic::provided::ProvidedData,
    ) -> Result<Option<Type<'db>>, Diagnostic> {
        repository_rule::call_target(self, file, call, class, data)
    }

    fn provided_call_result<'db>(
        &'db self,
        call: &ty_python_semantic::types::CheckedCall<'_, 'db>,
    ) -> ty_python_semantic::provided::ProvidedCallResult<'db> {
        let mut diagnostics = Vec::new();
        let return_type = factory::result(self, call, &mut diagnostics)
            .or_else(|| providers::call_result(self, call))
            .or_else(|| native::configured_hasattr(self, call));
        diagnostics.extend(providers::call_diagnostics(self, call));
        diagnostics.extend(context::call_diagnostics(self, call));
        ty_python_semantic::provided::ProvidedCallResult {
            return_type,
            diagnostics,
        }
    }

    fn provided_subscript_result_bound<'db>(
        &'db self,
        file: ProgramFile<'db>,
        receiver: Type<'db>,
        key: Type<'db>,
    ) -> Option<Type<'db>> {
        native::subscript_result_bound(self, file, receiver, key)
    }

    fn provided_allocation_class<'db>(
        &'db self,
        program: Program<'db>,
        class: KnownClass,
    ) -> Option<ProvidedBindingValue<'db>> {
        if class != KnownClass::Dict {
            return None;
        }
        let dialect = starlark_program_dialect(self, program)?;
        let declarations = self.get_builtin_defs(&dialect);
        declarations.builtins(self);
        let native_file = self.files.try_virtual_file(&native::path(dialect))?;
        Some(ProvidedBindingValue::Export {
            value: None,
            file: self.program_file(native_file.file()),
            name: Name::new("_starpls_annotation_ExactDict"),
        })
    }

    fn provided_function_type_check_only(&self, definition: Definition<'_>) -> bool {
        interface::is_operation_declaration(self, definition)
            || support::is_operation_declaration(self, definition)
    }

    fn provided_keyword_field_factory(&self, definition: Definition<'_>) -> bool {
        matches!(
            factory::declaration(self, definition),
            Some(factory::BuiltinFunction::KeywordRecord(_))
        )
    }

    fn provided_keyword_field_constructor<'db>(
        &'db self,
        env: &ty_python_semantic::ProgramEnvironment<'db>,
        class: Type<'db>,
    ) -> bool {
        factory::is_buck2_record(self, env, class)
    }

    fn provided_parameter_preserves_contents(
        &self,
        definition: Definition<'_>,
        parameter: &str,
    ) -> bool {
        // Bazel copies the outer attrs mapping into its declaration metadata.
        parameter == "attrs"
            && matches!(
                factory::declaration(self, definition),
                Some(
                    factory::BuiltinFunction::Rule { repository: _ }
                        | factory::BuiltinFunction::Aspect
                        | factory::BuiltinFunction::Subrule
                        | factory::BuiltinFunction::Macro
                )
            )
    }

    fn provided_mapping_read_schema<'db>(
        &'db self,
        env: &ProgramEnvironment<'db>,
        instance: Type<'db>,
    ) -> Option<TypedDictType<'db>> {
        factory::mapping_read_schema(self, env, instance)
    }

    fn provided_getattr_result<'db>(
        &'db self,
        definition: Definition<'db>,
        receiver: Type<'db>,
        attribute: &str,
    ) -> ty_python_semantic::provided::ProvidedGetattrResult<'db> {
        shapes::getattr_result(self, definition, receiver, attribute)
    }

    fn provided_type_test<'db>(
        &'db self,
        file: ProgramFile<'db>,
        callable: Type<'db>,
        compared_value: Type<'db>,
    ) -> Option<Type<'db>> {
        let tag = compared_value.string_literal_value(self)?;
        if !matches!(callable, Type::FunctionLiteral(_)) {
            return None;
        }
        let binding = self.language_builtin(file, "type", BuiltinUsage::Runtime)?;
        let native_type = binding.resolve_type(self)?;
        if callable != native_type {
            return None;
        }
        let environment = ProgramEnvironment::from_file(file);
        let unknown = Type::unknown();
        // Runtime tags differ from annotation names. Use canonical core tags
        // and Bazel's nominal declarations, independent of source names.
        let ty = match tag {
            "bool" => KnownClass::Bool.to_instance(self, &environment),
            "int" => KnownClass::Int.to_instance(self, &environment),
            "float" => KnownClass::Float.to_instance(self, &environment),
            "string" => KnownClass::Str.to_instance(self, &environment),
            "NoneType" => Type::none(self, &environment),
            "range" => KnownClass::Range.to_instance(self, &environment),
            "function" => KnownClass::FunctionType.to_instance(self, &environment),
            "list" => KnownClass::List.to_specialized_instance(self, &environment, &[unknown]),
            "dict" => UnionType::from_two_elements(
                self,
                &environment,
                KnownClass::Dict.to_specialized_instance(self, &environment, &[unknown, unknown]),
                // The implicitly open empty schema includes every schema-typed dictionary.
                Type::TypedDict(TypedDictType::from_schema_items(self, Default::default())),
            ),
            "set" => KnownClass::Set.to_specialized_instance(self, &environment, &[unknown]),
            "tuple" => Type::homogeneous_tuple(
                self,
                &environment,
                // Tuple elements are covariant, so object covers every element type.
                KnownClass::Object.to_instance(self, &environment),
            ),
            "Target" => {
                let class = self
                    .language_builtin(file, tag, BuiltinUsage::Annotation)?
                    .resolve_type(self)?;
                context::target_type_reference(self, file, class)?
            }
            "File" | "Label" | "rule" | "macro" | "select" | "depset" | "runfiles"
            | "FilesToRunProvider" => {
                let binding = self.language_builtin(file, tag, BuiltinUsage::Annotation)?;
                let class = binding.resolve_type(self)?;
                if !matches!(class, Type::ClassLiteral(_)) {
                    return None;
                }
                class.to_instance_approximation(self, &environment)?
            }
            _ => return None,
        };
        Some(ty)
    }

    fn provided_exports_are_frozen(&self, file: ProgramFile<'_>) -> bool {
        // Both Bazel and Buck2 freeze an evaluated .bzl module before exposing its exports.
        self.starlark_file(file).is_some_and(|source| {
            (source.dialect == Dialect::Buck2
                || (source.dialect == Dialect::Bazel
                    && source.api_context() == Some(APIContext::Bzl)))
                && !source.is_type_interface(self)
                && source
                    .path(self)
                    .extension()
                    .is_some_and(|extension| extension == "bzl")
        })
    }

    fn provided_module_precedes_call(
        &self,
        scope: ty_python_core::scope::ScopeId<'_>,
        callee: &ruff_python_ast::Expr,
        owner: ProgramFile<'_>,
    ) -> bool {
        let caller = scope.program_file(self);
        if caller == owner
            || !self.provided_exports_are_frozen(caller)
            || !self.provided_exports_are_frozen(owner)
        {
            return false;
        }
        let Some(owner) = self.starlark_file(owner) else {
            return false;
        };
        load::callee_loaded_from(self, scope, callee, owner)
    }

    fn provided_builtin<'db>(
        &'db self,
        file: ProgramFile<'db>,
        name: &str,
        usage: BuiltinUsage,
    ) -> Option<ProvidedBindingValue<'db>> {
        if let Some(binding) = native::json_policy_binding(self, file, name, usage) {
            return Some(binding);
        }
        if let Some(binding) = host::binding(self, file, name) {
            return Some(binding);
        }
        let source_file = self.starlark_file(file)?;
        if matches!(usage, BuiltinUsage::Annotation) {
            if let Some((_, interface)) = interface::pair_for_source(self, source_file) {
                let binding = ProvidedBindingValue::Export {
                    file: self.starlark_program_file(interface),
                    name: Name::new(name),
                    value: None,
                };
                if binding.clone().resolve_type(self).is_some() {
                    return Some(binding);
                }
            }
        }
        if let Some(prelude) = self.prelude_for_file(source_file) {
            let binding = ProvidedBindingValue::Export {
                value: None,
                file: self.starlark_program_file(prelude),
                name: Name::new(name),
            };
            if binding.clone().resolve_type(self).is_some() {
                return Some(binding);
            }
        }
        self.language_builtin(file, name, usage)
    }

    fn provided_binding<'db>(
        &'db self,
        definition: Definition<'db>,
    ) -> ProvidedBindingResolution<'db> {
        load::resolve(self, definition)
    }

    fn check_file(&self, file: File) -> Vec<Diagnostic> {
        if !ty_python_core::Db::should_check_file(self, file) {
            return Vec::new();
        }
        ty_python_semantic::check_file_unwrap(self, self.program_file(file))
    }

    fn program_file(&self, file: File) -> ProgramFile<'_> {
        let program = Program::from_settings(self, &self.semantic.program);
        ProgramFile::new(self, file, program)
    }

    fn python_version_with_source(&self, _file: File) -> &PythonVersionWithSource {
        &self.semantic.program.python_version
    }

    fn rule_selection(&self, file: File) -> &RuleSelection {
        let settings = self
            .check_settings
            .expect("database initialization is complete");
        let rules = if settings.file_rules(self).is_empty()
            && !settings.external_contract_sources(self).contains_key(&file)
        {
            settings.rules(self)
        } else {
            diagnostics::file_rules(self, file, settings)
                .as_ref()
                .unwrap_or_else(|| settings.rules(self))
        };
        rules.selection(self.environment().options(self).use_code_flow_analysis)
    }

    fn lint_registry(&self) -> &LintRegistry {
        diagnostics::registry()
    }

    fn analysis_settings(&self, file: File) -> &AnalysisSettings {
        let settings = self
            .check_settings
            .expect("database initialization is complete")
            .analysis(self);
        // Checked Starlark files have system paths; generated and vendored Python
        // declarations have virtual and vendored paths, respectively.
        if file.path(self).is_system_path() {
            &settings.source
        } else {
            &settings.support
        }
    }

    fn dependency_metadata(&self, _file: File) -> Option<&DependencyMetadata> {
        None
    }

    fn verbose(&self) -> bool {
        false
    }

    fn is_open_file(&self, file: File) -> bool {
        file.path(self).as_system_path().is_some_and(|path| {
            self.system
                .document(path)
                .is_some_and(|document| document.path.as_path() == path)
        })
    }

    fn dyn_clone(&self) -> Box<dyn ty_python_semantic::Db> {
        Box::new(self.clone())
    }
}

#[cfg(test)]
mod tests {
    use std::path::Path;
    use std::sync::atomic::Ordering;

    use ruff_db::files::FileRootKind;
    use ruff_db::system::SystemPath;
    use ruff_db::system::SystemVirtualPathBuf;
    use ruff_db::Db as _;
    use ruff_python_ast::Stmt;
    use salsa::plumbing::AsId;
    use starpls_bazel::build::attribute::Discriminator;
    use starpls_bazel::build::AttributeDefinition;
    use starpls_bazel::build::BuildLanguage;
    use starpls_bazel::build::RuleDefinition;
    use starpls_bazel::APIContext;
    use starpls_common::Dialect;
    use starpls_common::FileInfo;
    use starpls_hir::Fixture;
    use ty_python_semantic::types::Type;
    use ty_python_semantic::Db as _;
    use ty_python_semantic::HasType;
    use ty_python_semantic::SemanticModel;

    use crate::Analysis;

    #[test]
    fn unannotated_call_results_come_from_starlark_implementations() {
        let (mut analysis, loader) = Analysis::new_for_test();
        let mut fixture = Fixture::new(&mut analysis.db);
        fixture.add_file(
            &mut analysis.db,
            "source.bzl",
            "def complete():\n    pass\ndef integer():\n    return 1\n",
        );
        let source = fixture.add_file(
            &mut analysis.db,
            "contract.bzl",
            "def placeholder():\n    return 1\n",
        );
        let stub = fixture.add_file(
            &mut analysis.db,
            "contract.bzli",
            "def placeholder(): ...\n",
        );
        let caller = fixture.add_file(
            &mut analysis.db,
            "caller.bzl",
            "load('source.bzl', 'complete', 'integer')\nload('contract.bzl', 'placeholder')\ncompleted = complete()\nnumber = integer()\nunknown = placeholder()\n",
        );
        loader.add_files_from_fixture(&fixture);
        analysis.set_type_interfaces([(source, stub)]).unwrap();

        let inferred_types = |analysis: &Analysis| {
            let db = &analysis.db;
            let model = SemanticModel::new(db, db.starlark_program_file(caller));
            starpls_common::parsed_module(db, caller)
                .load(db)
                .suite()
                .iter()
                .filter_map(|statement| match statement {
                    Stmt::Assign(assignment) => Some(
                        assignment
                            .value
                            .inferred_type(&model)
                            .unwrap()
                            .display(db, &model.program_environment())
                            .to_string(),
                    ),
                    _ => None,
                })
                .collect::<Vec<_>>()
        };
        assert_eq!(inferred_types(&analysis), ["None", "Literal[1]", "Unknown"]);
        analysis.set_analysis_options(Some(true), Some(false));
        assert_eq!(inferred_types(&analysis), ["None", "Literal[1]", "Unknown"]);
    }

    #[test]
    fn config_overrides_preserve_python_support_inference() {
        let source = "original = {'marker': None}\nalias = original\nalias['marker'] = 1\n";
        let (mut analysis, _) = Analysis::new_for_test();
        let source_file = analysis
            .open_document(
                Path::new("/source.bzl"),
                Dialect::Bazel,
                None,
                source.into(),
                1,
            )
            .unwrap();
        let support_path: SystemVirtualPathBuf = "/support.py".to_owned().into();
        analysis
            .db
            .install_native_source(super::native::DeclarationSource {
                path: support_path.clone(),
                contents: source.into(),
            });
        let diagnostics = |analysis: &Analysis| {
            let db = &analysis.db;
            let source = db.starlark_program_file(source_file);
            let support =
                db.program_file(db.files().try_virtual_file(&support_path).unwrap().file());
            [source, support].map(|file| {
                ty_python_semantic::check_file_unwrap(db, file)
                    .iter()
                    .map(|diagnostic| diagnostic.id().to_string())
                    .collect::<Vec<_>>()
            })
        };
        assert_eq!(diagnostics(&analysis), [Vec::<String>::new(), Vec::new()]);
        analysis.set_analysis_options(None, Some(false));
        assert_eq!(
            diagnostics(&analysis),
            [vec!["invalid-assignment".to_owned()], Vec::new()]
        );
    }

    #[salsa::tracked(returns(copy))]
    fn loaded_program_file(
        db: &dyn super::interface::Db,
        source: ruff_db::files::File,
    ) -> ty_python_core::ProgramFile<'_> {
        db.environment().load_revision(db);
        db.starlark_program_file(starpls_common::File {
            source,
            dialect: Dialect::Bazel,
            info: Some(FileInfo::Bazel {
                api_context: APIContext::Bzl,
                is_external: false,
                bundled_cc_common: false,
            }),
        })
    }

    #[test]
    fn program_file_identity_survives_loader_revisions() {
        let (mut analysis, _) = Analysis::new_for_test();
        let root = analysis.db.files().try_add_root(
            &analysis.db,
            SystemPath::new("/source-project"),
            FileRootKind::Project,
        );
        assert_eq!(
            root.kind_at_time_of_creation(&analysis.db),
            FileRootKind::Project
        );
        let mut fixture = Fixture::new(&mut analysis.db);
        let file = fixture.add_file(
            &mut analysis.db,
            "/source-project/target.bzl",
            "value = 1\n",
        );
        let others: Vec<_> = (0..1024)
            .map(|index| {
                fixture.add_file(
                    &mut analysis.db,
                    format!("/source-project/other_{index}.bzl"),
                    "value = 1\n",
                )
            })
            .collect();
        // The first construction must occur inside the query that reads the loader revision.
        let original = {
            let program = loaded_program_file(&analysis.db, file.source);
            ty_python_core::semantic_index(&analysis.db, program);
            program.as_id()
        };
        for files in others.chunks(128) {
            analysis.invalidate_loads();
            for file in files {
                let program = loaded_program_file(&analysis.db, file.source);
                ty_python_core::semantic_index(&analysis.db, program);
            }
        }
        {
            let program = loaded_program_file(&analysis.db, file.source);
            assert_eq!(program.as_id(), original);
            analysis.db.executions.store(0, Ordering::Relaxed);
            ty_python_core::semantic_index(&analysis.db, program);
            assert_eq!(analysis.db.executions.load(Ordering::Relaxed), 0);
        }
        analysis.update_file(file, "value: int = 'bad'\n".to_owned());
        let program = loaded_program_file(&analysis.db, file.source);
        assert_eq!(program.as_id(), original);
        analysis.db.executions.store(0, Ordering::Relaxed);
        ty_python_core::semantic_index(&analysis.db, program);
        assert!(analysis.db.executions.load(Ordering::Relaxed) > 0);
        let diagnostics = ty_python_semantic::check_file_unwrap(&analysis.db, program);
        assert!(
            diagnostics
                .iter()
                .any(|diagnostic| diagnostic.id().as_str() == "invalid-assignment"),
            "{diagnostics:?}"
        );
    }

    #[test]
    fn dictionary_constructor_keys_keep_argument_types() {
        let source = r#"def consume(tags: list[str], testonly: bool):
    pass
common = dict(tags=["manual"], testonly=True)
consume(**common)
consume(tags=common["tags"], testonly=common["testonly"])
common["tags"] = ["local"]
consume(**common)
invalid = dict(tags=[1], testonly=True)
consume(**invalid)
"#;
        let (analysis, fixture) = Analysis::from_single_file_fixture(source);
        let diagnostics = analysis
            .snapshot()
            .diagnostics(fixture.main_file())
            .unwrap();
        assert_eq!(diagnostics.len(), 1, "{diagnostics:?}");
        assert_eq!(diagnostics[0].id().as_str(), "invalid-argument-type");
        assert!(
            usize::from(diagnostics[0].range().unwrap().start())
                >= source.find("consume(**invalid)").unwrap(),
            "{diagnostics:?}"
        );
    }

    #[test]
    fn bazel_string_literals_preserve_file_byte_identity() {
        let source = r#"def physical() -> Literal["é"]:
    return "\303\251"

def raw() -> Literal["\303\251"]:
    return r"é"

def mixed() -> Literal["a\n\303\251\351"]:
    return """a
é\351"""

def commented():
    # type: () -> Literal["é"]
    return "\303\251"

def wrong() -> Literal["é"]:
    return "\351"
"#;
        let (analysis, fixture) = Analysis::from_single_file_fixture(source);
        let diagnostics = analysis
            .snapshot()
            .diagnostics(fixture.main_file())
            .unwrap();
        assert_eq!(diagnostics.len(), 1, "{diagnostics:?}");
        assert_eq!(diagnostics[0].id().as_str(), "invalid-explicit-return");
        assert!(
            usize::from(diagnostics[0].range().unwrap().start())
                >= source.find("def wrong").unwrap(),
            "{diagnostics:?}",
        );
    }

    #[test]
    fn transformed_forward_annotation_is_not_resolved_from_source() {
        let source = "def consume(value: \"é\"):\n    pass\n";
        let (analysis, fixture) = Analysis::from_single_file_fixture(source);
        let diagnostics = analysis
            .snapshot()
            .diagnostics(fixture.main_file())
            .unwrap();
        assert_eq!(diagnostics.len(), 1, "{diagnostics:?}");
        assert_eq!(diagnostics[0].id().as_str(), "invalid-type-form");
    }

    #[test]
    fn exact_dictionary_display() {
        for expression in [
            "{'x': 1}",
            "dict(x=1)",
            "{key: 1 for key in ['x']}",
            "{'x': 1} | {'y': 2}",
        ] {
            let source = format!("value = {expression}\nvalue\n");
            let (analysis, fixture) = Analysis::from_single_file_fixture(&source);
            let program = analysis.db.starlark_program_file(fixture.main_file());
            let env = ty_python_semantic::ProgramEnvironment::from_file(program);
            assert!(ty_python_semantic::types::KnownClass::Dict
                .provided_allocation_class(&analysis.db, &env)
                .is_some());
            let hover = analysis
                .snapshot()
                .hover(crate::FilePosition {
                    file_id: fixture.main_file(),
                    pos: (source.rfind("value").unwrap() as u32).into(),
                })
                .unwrap()
                .unwrap();
            assert!(
                hover.contents.value.contains(": dict[str, int]\n"),
                "{}",
                hover.contents.value
            );
        }
    }

    #[test]
    fn native_keyword_dictionary_completeness_follows_edits() {
        let (mut analysis, fixture) = Analysis::from_single_file_fixture("");
        analysis
            .set_builtin_defs(
                starpls_bazel::decode_builtins(include_bytes!(
                    "../../starpls/src/builtin/builtin.pb"
                ))
                .unwrap(),
                BuildLanguage {
                    rule: vec![RuleDefinition {
                        name: "alias".to_owned(),
                        attribute: [
                            ("name", Discriminator::String, true, false),
                            ("actual", Discriminator::Label, true, true),
                            ("tags", Discriminator::StringList, false, false),
                            ("testonly", Discriminator::Boolean, false, false),
                            ("deprecation", Discriminator::String, false, false),
                            ("visibility", Discriminator::StringList, false, false),
                        ]
                        .into_iter()
                        .map(
                            |(name, kind, mandatory, configurable)| AttributeDefinition {
                                name: name.to_owned(),
                                r#type: kind as i32,
                                mandatory: Some(mandatory),
                                configurable: Some(configurable),
                                ..Default::default()
                            },
                        )
                        .collect(),
                        ..Default::default()
                    }],
                },
            )
            .unwrap();
        let file = fixture.main_file();
        for (extra_keyword, update, valid) in [
            ("", "", true),
            // An opaque call leaves added fields unknown.
            ("", "    mutate(options)\n", true),
            ("", "    options[\"deprecation\"] = True\n", false),
            ("", "", true),
            (", deprecation=1", "", false),
            (
                "",
                "    if visibility != None:\n        options[\"visibility\"] = visibility\n",
                true,
            ),
            (
                "",
                "    if visibility != None:\n        options[\"visibility\"] = True\n",
                false,
            ),
            (
                "",
                "    if visibility != None:\n        options[\"visibility\"] = visibility\n",
                true,
            ),
        ] {
            let source = format!(
                r#"def mutate(value):
    value["deprecation"] = 1

def register(name: str, visibility: list[str] | None):
    options = dict(tags=["manual"], testonly=True{extra_keyword})
{update}    native.alias(name=name, actual="//:target", **options)
    native.alias(name=name + "_again", actual="//:target", **options)
"#
            );
            analysis.update_file(file, source.clone());
            let diagnostics = analysis.snapshot().diagnostics(file).unwrap();
            assert_eq!(diagnostics.is_empty(), valid, "{source}\n{diagnostics:?}");
            let first_call = source.find("native.alias(").unwrap();
            for diagnostic in diagnostics {
                assert_eq!(diagnostic.id().as_str(), "invalid-argument-type");
                assert!(
                    usize::from(diagnostic.range().unwrap().start()) >= first_call,
                    "{source}\n{diagnostic:?}"
                );
            }
        }
    }

    #[test]
    fn native_type_results_preserve_runtime_tags() {
        let (mut analysis, fixture) = Analysis::from_single_file_fixture("");
        analysis
            .set_builtin_defs(
                starpls_bazel::decode_builtins(include_bytes!(
                    "../../starpls/src/builtin/builtin.pb"
                ))
                .unwrap(),
                Default::default(),
            )
            .unwrap();
        let file = fixture.main_file();
        for (annotation, expression, expected) in [
            ("object", "[]", "Literal[\"list\"]"),
            ("object", "[1, 'x']", "Literal[\"list\"]"),
            ("list[int]", "value", "Literal[\"list\"]"),
            ("object", "{}", "Literal[\"dict\"]"),
            ("object", "{1: 'x', 'y': 2}", "Literal[\"dict\"]"),
            ("dict[str, int]", "value", "Literal[\"dict\"]"),
            ("object", "()", "Literal[\"tuple\"]"),
            ("object", "(1, 'x')", "Literal[\"tuple\"]"),
            ("set[str]", "value", "Literal[\"set\"]"),
            ("set[int | str]", "value", "Literal[\"set\"]"),
            ("Label", "value", "Literal[\"Label\"]"),
            ("object", "Label('//pkg:target')", "Literal[\"Label\"]"),
            ("select[list[str]]", "value", "Literal[\"select\"]"),
            (
                "object",
                "select({'//conditions:default': []})",
                "Literal[\"select\"]",
            ),
            ("object", "value", "str"),
        ] {
            let source = format!(
                "def probe(value: {annotation}):\n    result = type({expression})\n    return result\n"
            );
            analysis.update_file(file, source.clone());
            let snapshot = analysis.snapshot();
            let hover = snapshot
                .hover(crate::FilePosition {
                    file_id: file,
                    pos: (source.rfind("result").unwrap() as u32).into(),
                })
                .unwrap()
                .unwrap();
            assert!(
                hover.contents.value.contains(&format!(": {expected}\n")),
                "{source}\n{}",
                hover.contents.value
            );
            let diagnostics = snapshot.diagnostics(file).unwrap();
            assert!(diagnostics.is_empty(), "{source}\n{diagnostics:?}");
        }
    }

    #[test]
    fn native_type_tests_preserve_collection_arguments() {
        let (mut analysis, fixture) = Analysis::from_single_file_fixture("");
        analysis
            .set_builtin_defs(
                starpls_bazel::decode_builtins(include_bytes!(
                    "../../starpls/src/builtin/builtin.pb"
                ))
                .unwrap(),
                Default::default(),
            )
            .unwrap();
        let file = fixture.main_file();
        for (annotation, tag, matched, excluded) in [
            ("bool | int", "bool", "bool", "int"),
            ("bool | int", "int", "int", "bool"),
            ("str | Target", "string", "str", "Target"),
            ("int | Target", "int", "int", "Target"),
            ("float | None", "float", "float*", "int | None"),
            ("float | int", "float", "float*", "int"),
            ("str | None", "NoneType", "None", "str"),
            ("range | Target", "range", "range", "Target"),
            ("list[Target] | Target", "list", "list[Target]", "Target"),
            (
                "dict[str, Target] | Target",
                "dict",
                "dict[str, Target]",
                "Target",
            ),
            (
                "tuple[int, str] | Target",
                "tuple",
                "tuple[int, str]",
                "Target",
            ),
            ("tuple[Any, ...] | None", "tuple", "tuple[Any, ...]", "None"),
            ("set[str] | Target", "set", "set[str]", "Target"),
            ("Label | str", "Label", "Label", "str"),
            ("Target | str", "Target", "Target", "str"),
            ("select[int] | int", "select", "select[int, object]", "int"),
            (
                "select[list[str]] | list[str]",
                "select",
                "select[list[str], object]",
                "list[str]",
            ),
            (
                "Callable[..., None]",
                "rule",
                "((...) -> None) & rule",
                "((...) -> None) & ~rule",
            ),
            (
                "Callable[..., None]",
                "macro",
                "((...) -> None) & macro",
                "((...) -> None) & ~macro",
            ),
            ("Any", "macro", "Any & macro", "Any & ~macro"),
            ("str | int", "str", "str | int", "str | int"),
            ("str | int", "unknown", "str | int", "str | int"),
        ] {
            let source = format!("def probe(value: {annotation}):\n    if type(value) == \"{tag}\":\n        return value # matched\n    else:\n        return value # excluded\n");
            analysis.update_file(file, source.clone());
            let snapshot = analysis.snapshot();
            for (marker, expected) in [("value # matched", matched), ("value # excluded", excluded)]
            {
                let hover = snapshot
                    .hover(crate::FilePosition {
                        file_id: file,
                        pos: (source.find(marker).unwrap() as u32).into(),
                    })
                    .unwrap()
                    .unwrap();
                let expected = expected.replace(
                    "Target",
                    "Target[FilesToRunProvider[File | None]] | Target[None]",
                );
                assert!(
                    hover.contents.value.contains(&format!(": {expected}\n")),
                    "{tag}, {marker}: {}",
                    hover.contents.value
                );
            }
            let diagnostics = snapshot.diagnostics(file).unwrap();
            assert!(diagnostics.is_empty(), "{tag}: {diagnostics:?}");
        }
    }

    #[test]
    fn native_dictionary_type_test_preserves_schema() {
        let (mut analysis, fixture) = Analysis::from_single_file_fixture("");
        analysis.set_analysis_options(Some(true), None);
        analysis
            .set_builtin_defs(
                starpls_bazel::decode_builtins(include_bytes!(
                    "../../starpls/src/builtin/builtin.pb"
                ))
                .unwrap(),
                Default::default(),
            )
            .unwrap();
        let file = fixture.main_file();
        for (value, valid) in [("value[\"group\"]", true), ("value[\"group\"] + 1", false)] {
            let source = format!(
                r#"def group(value: dict[{{"group": str}}, ...] | struct[{{"group": str}}, ...] | str) -> str:
    if not value:
        return ""
    if type(value) == "dict":
        return {value}
    if type(value) == "string":
        return value
    return value.group
"#
            );
            analysis.update_file(file, source);
            let diagnostics = analysis.snapshot().diagnostics(file).unwrap();
            assert_eq!(diagnostics.is_empty(), valid, "{diagnostics:?}");
            if !valid {
                assert_eq!(diagnostics.len(), 1, "{diagnostics:?}");
                assert_eq!(diagnostics[0].id().as_str(), "unsupported-operator");
            }
        }
    }

    #[test]
    fn native_type_test_identity_follows_edits() {
        let (mut analysis, fixture) = Analysis::from_single_file_fixture("");
        analysis
            .set_builtin_defs(
                starpls_bazel::decode_builtins(include_bytes!(
                    "../../starpls/src/builtin/builtin.pb"
                ))
                .unwrap(),
                Default::default(),
            )
            .unwrap();
        let file = fixture.main_file();
        for (declarations, call, annotation, tag, expected) in [
            (
                "classify = type",
                "classify",
                "list[Target] | Target",
                "list",
                "list[Target]",
            ),
            (
                "def classify(value): return \"list\"",
                "classify",
                "list[Target] | Target",
                "list",
                "list[Target] | Target",
            ),
            (
                "classify = type",
                "classify",
                "list[Target] | Target",
                "list",
                "list[Target]",
            ),
            (
                "def type(value): return \"list\"",
                "type",
                "list[Target] | Target",
                "list",
                "list[Target] | Target",
            ),
            (
                "classify = type",
                "classify",
                "Label | str",
                "Label",
                "Label",
            ),
            (
                "def classify(value): return \"Label\"",
                "classify",
                "Label | str",
                "Label",
                "Label | str",
            ),
            (
                "classify = type",
                "classify",
                "Label | str",
                "Label",
                "Label",
            ),
            (
                "def type(value): return \"Label\"",
                "type",
                "Label | str",
                "Label",
                "Label | str",
            ),
            (
                "classify = type",
                "classify",
                "select[int] | int",
                "select",
                "select[int, object]",
            ),
            (
                "classify = type",
                "classify",
                "Target | str",
                "Target",
                "Target",
            ),
            (
                "def type(value): return \"Target\"",
                "type",
                "Target | str",
                "Target",
                "Target | str",
            ),
            (
                "def type(value): return \"select\"",
                "type",
                "select[int] | int",
                "select",
                "select[int, object] | int",
            ),
            (
                "classify = type",
                "classify",
                "select[int] | int",
                "select",
                "select[int, object]",
            ),
        ] {
            let source = format!("{declarations}\ndef probe(value: {annotation}):\n    if {call}(value) == \"{tag}\":\n        return value # matched\n    return value\n");
            analysis.update_file(file, source.clone());
            let hover = analysis
                .snapshot()
                .hover(crate::FilePosition {
                    file_id: file,
                    pos: (source.find("value # matched").unwrap() as u32).into(),
                })
                .unwrap()
                .unwrap();
            let expected = expected.replace(
                "Target",
                "Target[FilesToRunProvider[File | None]] | Target[None]",
            );
            assert!(
                hover.contents.value.contains(&format!(": {expected}\n")),
                "{declarations}: {}",
                hover.contents.value
            );
        }
        let source = r#"def targets(value: list[Target] | Target) -> list[Target]:
    if type(value) == type([]):
        return value
    return [value]

def incorrect(value: list[Target] | Target) -> list[str]:
    if type(value) == "list":
        return value
    return []

def as_rule(value: object) -> rule:
    if type(value) == "rule":
        return value
    fail("expected a rule")

def as_macro(value: object) -> macro:
    if type(value) == "macro":
        return value
    fail("expected a macro")

def exclude_rule(value: rule | macro | str) -> macro | str:
    if type(value) != "rule":
        return value
    return ""

def exclude_macro(value: rule | macro) -> rule:
    if type(value) == "macro":
        fail("expected a rule")
    return value

Label = provider(fields=["local_only"])
def package(value: object) -> str:
    if type(value) == "Label":
        return value.package
    return ""
"#;
        analysis.update_file(file, source.to_owned());
        let diagnostics = analysis.snapshot().diagnostics(file).unwrap();
        assert_eq!(diagnostics.len(), 1, "{diagnostics:?}");
        assert_eq!(diagnostics[0].id().as_str(), "invalid-explicit-return");
    }

    #[test]
    fn function_type_accepts_starlark_functions() {
        let source = r#"def accept(value: function):
    pass

def user(name):
    pass

def zero() -> None:
    pass

def source_tag() -> Literal["function"]:
    return type(user)

def as_function(value: object) -> function:
    if type(value) == "function":
        return value
    fail("expected a function")

accept(user)
accept(lambda: None)
accept(print)
builtin_alias = print
accept(builtin_alias)
accept(len)
accept(struct)
accept(attr.string)
accept(42)
callbacks = [zero]
callbacks.append([].clear)
accept(callbacks[1])
typed_callbacks: list[function] = [zero]
typed_callbacks.append(zero)
typed_callbacks.append({}.clear)
"#;
        let (mut analysis, fixture) = Analysis::from_single_file_fixture(source);
        analysis
            .set_builtin_defs(
                starpls_bazel::decode_builtins(include_bytes!(
                    "../../starpls/src/builtin/builtin.pb"
                ))
                .unwrap(),
                Default::default(),
            )
            .unwrap();
        let diagnostics = analysis
            .snapshot()
            .diagnostics(fixture.main_file())
            .unwrap();
        assert!(diagnostics
            .iter()
            .all(|diagnostic| diagnostic.id().as_str() == "invalid-argument-type"));
        assert_eq!(
            diagnostics
                .iter()
                .map(|diagnostic| {
                    let range = diagnostic.range().unwrap();
                    &source[range]
                })
                .collect::<Vec<_>>(),
            [
                "print",
                "builtin_alias",
                "len",
                "struct",
                "attr.string",
                "42",
                "callbacks[1]",
                "{}.clear"
            ],
            "{diagnostics:?}"
        );
    }

    #[test]
    fn native_type_tests_ignore_build_prelude_shadows() {
        let (mut analysis, loader) = Analysis::new_for_test();
        let mut fixture = starpls_hir::Fixture::new(&mut analysis.db);
        fixture.add_file(
            &mut analysis.db,
            "defs.bzl",
            r#"def make(condition) -> list[int] | str:
    return [1] if condition else "text"
def type(value):
    return "list"
"#,
        );
        fixture.add_prelude_file(&mut analysis.db, "load(\"defs.bzl\", \"make\", \"type\")\n");
        let source = "value = make(True)\nresult = value if type(value) == \"list\" else None\n";
        let file = fixture.add_file_with_options(
            &mut analysis.db,
            "BUILD",
            source,
            Dialect::Bazel,
            Some(FileInfo::Bazel {
                api_context: APIContext::Build,
                is_external: false,
                bundled_cc_common: false,
            }),
        );
        loader.add_files_from_fixture(&fixture);
        let snapshot = analysis.snapshot();
        let hover = snapshot
            .hover(crate::FilePosition {
                file_id: file,
                pos: (source.find("value if").unwrap() as u32).into(),
            })
            .unwrap()
            .unwrap();
        assert!(
            hover.contents.value.contains(": list[int] | str\n"),
            "{}",
            hover.contents.value
        );
        let diagnostics = snapshot.diagnostics(file).unwrap();
        assert!(diagnostics.is_empty(), "{diagnostics:?}");
    }

    #[test]
    fn native_annotations_drive_editor_requests_across_import_edits() {
        let (mut analysis, loader) = Analysis::new_for_test();
        let mut fixture = starpls_hir::Fixture::new(&mut analysis.db);
        let providers = fixture.add_file(
            &mut analysis.db,
            "//:providers.bzl",
            r#"Info = provider(fields=["value"])
"#,
        );
        let original = r#"load("//:providers.bzl", Label="Info")
def identity(value: Label) -> Label:
    return value
"#;
        let definition = fixture.add_file(&mut analysis.db, "//:defs.bzl", original);
        let caller_source = r#"load("//:defs.bzl", "identity")
load("//:providers.bzl", "Info")
identity(value=Info(value=1))
"#;
        let caller = fixture.add_file_with_options(
            &mut analysis.db,
            "BUILD.bazel",
            caller_source,
            Dialect::Bazel,
            Some(FileInfo::Bazel {
                api_context: APIContext::Build,
                is_external: false,
                bundled_cc_common: false,
            }),
        );
        loader.add_files_from_fixture(&fixture);
        analysis
            .set_builtin_defs(
                starpls_bazel::decode_builtins(include_bytes!(
                    "../../starpls/src/builtin/builtin.pb"
                ))
                .unwrap(),
                Default::default(),
            )
            .unwrap();
        for (source, expected) in [
            (original.to_owned(), "Info"),
            (
                original
                    .replace(": Label", ": int")
                    .replace("-> Label", "-> int"),
                "int",
            ),
            (original.to_owned(), "Info"),
        ] {
            analysis.update_file(definition, source.clone());
            let snapshot = analysis.snapshot();
            let position = crate::FilePosition {
                file_id: caller,
                pos: (caller_source.rfind("value=Info").unwrap() as u32).into(),
            };
            let hover = snapshot.hover(position.clone()).unwrap().unwrap();
            assert!(
                hover.contents.value.contains(&format!("value: {expected}")),
                "{}",
                hover.contents.value
            );
            let help = snapshot.signature_help(position.clone()).unwrap().unwrap();
            let [signature] = help.signatures.as_slice() else {
                panic!("expected one signature: {help:?}");
            };
            assert!(
                signature.label.contains(&format!("value: {expected}")),
                "{signature:?}"
            );
            assert!(
                signature.label.ends_with(&format!("-> {expected}")),
                "{signature:?}"
            );
            let locations = snapshot
                .goto_definition(position.clone(), true)
                .unwrap()
                .unwrap();
            let [crate::LocationLink::Local {
                origin_selection_range: _,
                target_range: _,
                target_file_id,
                target_selection_range,
            }] = locations.as_slice()
            else {
                panic!("expected one parameter definition: {locations:?}");
            };
            assert_eq!(*target_file_id, definition.source);
            assert_eq!(&source[*target_selection_range], "value");
            let diagnostics = snapshot.diagnostics(caller).unwrap();
            assert_eq!(
                diagnostics.is_empty(),
                expected == "Info",
                "{diagnostics:?}"
            );
            if expected == "Info" {
                let position = crate::FilePosition {
                    file_id: definition,
                    pos: (source.find(": Label").unwrap() as u32 + 3).into(),
                };
                let locations = snapshot
                    .goto_definition(position.clone(), true)
                    .unwrap()
                    .unwrap();
                let [crate::LocationLink::Local {
                    origin_selection_range: _,
                    target_range: _,
                    target_file_id,
                    target_selection_range: _,
                }] = locations.as_slice()
                else {
                    panic!("expected the loaded provider declaration: {locations:?}");
                };
                assert_eq!(*target_file_id, providers.source);
                let hover = snapshot.hover(position.clone()).unwrap().unwrap();
                assert!(
                    hover.contents.value.contains("Info"),
                    "{}",
                    hover.contents.value
                );
            }
        }
    }

    #[test]
    fn interface_declarations_use_the_canonical_stub_file() {
        let (mut analysis, loader) = Analysis::new_for_test();
        let mut fixture = starpls_hir::Fixture::new(&mut analysis.db);
        let file = fixture.add_file(
            &mut analysis.db,
            "api.bzli",
            "value: int\ndef compute(value: int = ...) -> string: ...\n",
        );
        loader.add_files_from_fixture(&fixture);
        let snapshot = analysis.snapshot();
        let db = &snapshot.db;
        let program_file = db.starlark_program_file(file);
        assert!(program_file.is_stub(db));
        let parsed = starpls_common::parsed_module(db, file);
        assert!(std::ptr::eq(
            parsed,
            ruff_db::parsed::parsed_module(db, program_file.python_file(db)),
        ));
        let diagnostics = snapshot.diagnostics(file).unwrap();
        assert!(diagnostics.is_empty(), "{diagnostics:?}");
        drop(snapshot);
        analysis.update_file(file, "def compute(): return 1\n".to_owned());
        let caller = fixture.add_file(
            &mut analysis.db,
            "main.bzl",
            "load(\"api.bzli\", \"compute\")\ncompute()\n",
        );
        loader.add_files_from_fixture(&fixture);
        let snapshot = analysis.snapshot();
        let diagnostics = snapshot.diagnostics(file).unwrap();
        assert!(
            diagnostics
                .iter()
                .any(|diagnostic| diagnostic.id().as_str() == "invalid-syntax"),
            "{diagnostics:?}"
        );
        let diagnostics = snapshot.diagnostics(caller).unwrap();
        assert!(
            diagnostics
                .iter()
                .any(|diagnostic| diagnostic.id().as_str() == "import-not-found"),
            "{diagnostics:?}"
        );
    }

    #[test]
    fn native_assignment_exports_keep_editor_identity_after_edits() {
        let (mut analysis, loader) = Analysis::new_for_test();
        let mut fixture = starpls_hir::Fixture::new(&mut analysis.db);
        let original = "values: list[int] = [] # type: list[string]\nobserved = values\n";
        let declaration = fixture.add_file(&mut analysis.db, "//:defs.bzl", original);
        let caller = fixture.add_file_with_options(
            &mut analysis.db,
            "BUILD.bazel",
            "load(\"//:defs.bzl\", \"values\")\nvalues.append('bad')\n",
            Dialect::Bazel,
            Some(FileInfo::Bazel {
                api_context: APIContext::Build,
                is_external: false,
                bundled_cc_common: false,
            }),
        );
        loader.add_files_from_fixture(&fixture);
        for (source, expected) in [
            (original.to_owned(), "list[int]"),
            (
                format!(
                    "# moved declaration\n{}",
                    original.replace("list[int]", "list[string]")
                ),
                "list[str]",
            ),
            (original.to_owned(), "list[int]"),
        ] {
            analysis.update_file(declaration, source.clone());
            let snapshot = analysis.snapshot();
            let position = crate::FilePosition {
                file_id: declaration,
                pos: u32::try_from(source.rfind("values").unwrap())
                    .unwrap()
                    .into(),
            };
            let hover = snapshot.hover(position.clone()).unwrap().unwrap();
            assert!(
                hover.contents.value.contains(expected),
                "{}",
                hover.contents.value
            );
            let locations = snapshot
                .goto_definition(position.clone(), true)
                .unwrap()
                .unwrap();
            let [crate::LocationLink::Local {
                origin_selection_range: _,
                target_range: _,
                target_file_id,
                target_selection_range,
            }] = locations.as_slice()
            else {
                panic!("expected annotated declaration: {locations:?}");
            };
            assert_eq!(*target_file_id, declaration.source);
            assert_eq!(&source[*target_selection_range], "values");
            assert_eq!(
                usize::from(target_selection_range.start()),
                source.find("values:").unwrap()
            );
            let references = snapshot.find_references(position, true).unwrap().unwrap();
            assert_eq!(references.len(), 2, "{references:?}");
            assert!(
                references
                    .iter()
                    .all(|location| location.file_id == declaration
                        && &source[location.range] == "values"),
                "{references:?}"
            );
            let symbols = snapshot.document_symbols(declaration).unwrap().unwrap();
            let [values, observed] = symbols.as_slice() else {
                panic!("expected both global declarations: {symbols:?}");
            };
            assert_eq!((&*values.name, &*observed.name), ("values", "observed"));
            assert_eq!(values.selection_range, *target_selection_range);
            let diagnostics = snapshot.diagnostics(declaration).unwrap();
            assert!(diagnostics.is_empty(), "{diagnostics:?}");
            let diagnostics = snapshot.diagnostics(caller).unwrap();
            assert_eq!(
                diagnostics.is_empty(),
                expected == "list[str]",
                "{diagnostics:?}"
            );
            if expected == "list[int]" {
                assert_eq!(diagnostics.len(), 1, "{diagnostics:?}");
                assert_eq!(diagnostics[0].id().as_str(), "invalid-argument-type");
            }
        }
    }

    #[test]
    fn recursive_recovery_preserves_syntax_diagnostics() {
        for diagnostics_first in [false, true] {
            let (analysis, fixture) = Analysis::from_single_file_fixture(
                "f = lambda param=: param\nfor item in []: pass\n",
            );
            let file = fixture.main_file();
            let db = &analysis.db;
            if diagnostics_first {
                let _ = starpls_hir::diagnostics_for_file(db, file).collect::<Vec<_>>();
            }
            let program_file = db.starlark_program_file(file);
            let model = SemanticModel::new(db, program_file);
            let parsed = starpls_common::parsed_module(db, file).load(db);
            let Stmt::Assign(assignment) = &parsed.syntax().body[0] else {
                panic!("expected lambda assignment");
            };
            assert!(assignment.value.inferred_type(&model).is_some());
            assert!(!starpls_common::syntax_diagnostics(db, file).is_empty());
            let diagnostics = starpls_hir::diagnostics_for_file(db, file).collect::<Vec<_>>();
            assert!(
                diagnostics.iter().any(|diagnostic| {
                    diagnostic.headline_message()
                        == "Starlark does not allow top-level for statements"
                }),
                "{diagnostics:?}"
            );
        }
    }

    #[test]
    fn unsupported_statements_do_not_change_valid_bindings() {
        let (mut analysis, _) = Analysis::new_for_test();
        let path = Path::new("/admission.bzl");
        for invalid in [
            "while True:\n    value = 'bad'",
            "class value:\n    pass",
            "value: str",
            "hidden = (value := 'bad')",
            "@unknown_decorator\ndef value():\n    return 'bad'",
            "async def value():\n    return 'bad'",
            "def value[T]():\n    return 'bad'",
            "for value in ['bad']:\n    pass\nelse:\n    value = 'bad'",
            "hidden = [value async for value in []]",
            "hidden = value = 'bad'",
            "hidden = {**{'x': (value := 'bad')}}",
            "if not ...:\n    value = 'bad'",
            "def callback(arg):\n    # type: (int) -> int\n    raise NotImplementedError",
            "def nested():\n    before = 1\n    while True:\n        before = 'bad'\n    after = before\n    return after",
        ] {
            for source in [
                "value = 1\nobserved = value\n".to_owned(),
                format!("value = 1\n{invalid}\nobserved = value\n"),
                "value = 1\nobserved = value\n".to_owned(),
            ] {
                let file = analysis
                    .open_document(path, Dialect::Bazel, None, source.clone(), 0)
                    .unwrap();
                let snapshot = analysis.snapshot();
                let db = &snapshot.db;
                let file = db.starlark_program_file(file);
                let model = SemanticModel::new(db, file);
                let parsed = ruff_db::parsed::parsed_module(db, file.python_file(db)).load(db);
                let Stmt::Assign(last) = parsed.suite().last().unwrap() else {
                    unreachable!()
                };
                let observed = last.value.inferred_type(&model).unwrap();
                assert_eq!(
                    observed
                        .display(db, &model.program_environment())
                        .to_string(),
                    "Literal[1]",
                    "{source}"
                );
                let names = model
                    .lexical_completions(ty_python_core::FileScopeId::global())
                    .map(|item| item.name.to_string())
                    .collect::<Vec<_>>();
                assert!(
                    !names.iter().any(|name| name == "hidden"),
                    "{source}: {names:?}"
                );
                // Query full diagnostics after a type-first request on the same revision.
                let _ = super::check(db, db.starlark_file(file).unwrap());
            }
        }
    }

    #[test]
    fn infer_real_starlark_source_with_ty() {
        let (mut analysis, _) = Analysis::new_for_test();
        let path = Path::new("/main.bzl");
        for (version, source, expected) in [
            (
                1,
                r#"numbers = [1, 2]
def twice(value):
    # type: (int) -> int
    return value + value
answer = twice(numbers[0])
"#,
                ["list[int]", "int"],
            ),
            (
                2,
                r#"numbers = ['one', 'two']
def twice(value):
    # type: (string) -> string
    return value + value
answer = twice(numbers[0])
"#,
                ["list[str]", "str"],
            ),
        ] {
            let file = analysis
                .open_document(path, Dialect::Bazel, None, source.to_string(), version)
                .unwrap();
            let snapshot = analysis.snapshot();
            let db = &snapshot.db;
            let program_file = db.starlark_program_file(file);
            let module = ruff_db::parsed::parsed_module(db, program_file.python_file(db)).load(db);
            let model = SemanticModel::new(db, program_file);
            let mut types = Vec::new();
            for statement in module.suite() {
                match statement {
                    Stmt::Assign(assignment) => {
                        let ty = assignment.value.inferred_type(&model).unwrap();
                        types.push(ty.display(db, &model.program_environment()).to_string());
                    }
                    Stmt::FunctionDef(function) => {
                        assert!(matches!(
                            function.inferred_type(&model),
                            Some(Type::FunctionLiteral(_))
                        ));
                    }
                    _ => panic!("unexpected fixture statement"),
                }
            }
            assert_eq!(types, expected);
            assert!(ty_python_semantic::check_file_unwrap(db, program_file).is_empty());
            assert_eq!(file.contents(db).as_str(), source);
        }
    }

    #[test]
    fn contextual_collections_use_ty_constraints() {
        let (mut analysis, _) = Analysis::new_for_test();
        let source = r#"
def consume(values):
    # type: (list[int | None]) -> None
    pass

consume([1])
existing = [1]
consume(existing)
fixed = [1]  # type: list[int]
consume(fixed)
observed = existing
"#;
        let file = analysis
            .open_document(
                Path::new("/context.bzl"),
                Dialect::Bazel,
                None,
                source.to_owned(),
                1,
            )
            .unwrap();
        let snapshot = analysis.snapshot();
        let db = &snapshot.db;
        let program_file = db.starlark_program_file(file);
        let diagnostics = ty_python_semantic::check_file_unwrap(db, program_file);
        let [diagnostic] = diagnostics.as_slice() else {
            panic!("expected the fixed-type argument error: {diagnostics:?}");
        };
        assert_eq!(diagnostic.id().to_string(), "invalid-argument-type");
        assert!(
            diagnostic
                .concise_message()
                .to_string()
                .contains("list[int]"),
            "{diagnostics:?}"
        );
        let Some(range) = diagnostic.primary_span().and_then(|span| span.range()) else {
            panic!("expected the fixed-type argument range: {diagnostic:?}");
        };
        assert_eq!(&source[range], "fixed");
        assert_eq!(
            usize::from(range.start()),
            source.find("consume(fixed)").unwrap() + "consume(".len()
        );
        let parsed = ruff_db::parsed::parsed_module(db, program_file.python_file(db)).load(db);
        let Some(statement) = parsed.suite().last() else {
            panic!("expected the observation statement");
        };
        let Stmt::Assign(assignment) = statement else {
            panic!("expected the observation assignment");
        };
        let ruff_python_ast::StmtAssign {
            node_index: _,
            range: _,
            targets: _,
            value,
        } = assignment;
        let model = SemanticModel::new(db, program_file);
        let observed = value.inferred_type(&model).unwrap();
        assert_eq!(
            observed
                .display(db, &model.program_environment())
                .to_string(),
            "list[int | None]"
        );
    }

    #[test]
    fn comments_check_defaults_parameter_uses_and_returns() {
        let (mut analysis, _) = Analysis::new_for_test();
        let source = r#"
def text(value):
    # type: (string) -> None
    pass

def checked(value="bad"):
    # type: (int) -> int
    text(value)
    return "bad"
"#;
        let file = analysis
            .open_document(
                Path::new("/comments.bzl"),
                Dialect::Bazel,
                None,
                source.to_owned(),
                1,
            )
            .unwrap();
        let snapshot = analysis.snapshot();
        let db = &snapshot.db;
        let file = db.starlark_program_file(file);
        let diagnostics = ty_python_semantic::check_file_unwrap(db, file);
        let mut ids: Vec<_> = diagnostics
            .iter()
            .map(|diagnostic| diagnostic.id().to_string())
            .collect();
        ids.sort();
        assert_eq!(
            ids,
            [
                "invalid-argument-type",
                "invalid-explicit-return",
                "invalid-parameter-default"
            ],
            "{diagnostics:?}"
        );
    }

    #[test]
    fn comments_check_keyword_only_and_variadic_parameters() {
        let (mut analysis, _) = Analysis::new_for_test();
        let source = r#"
def maybe(value, *, enabled=True, suffix=""):
    # type: (str, bool, str) -> str | None
    return value + suffix if enabled else None

def collect(*values, **names):
    # type: (*str, **int) -> list[str]
    return list(values)

def inline(
    value,
    # Text to pass to the tool.
    # type: str
    *,
    enabled=True,  # type: bool
    # type: str
    suffix="",
):
    # type: (int, int, str) -> str | None
    return value + suffix if enabled else None

maybe("ok", enabled=False)
collect("ok", count=1)
inline("ok", enabled=False)
inline(21, enabled=True)
maybe("ok", enabled="bad-keyword")
collect(42, count="bad-variadic")
inline("ok", enabled="bad-inline", suffix=123)
"#;
        let file = analysis
            .open_document(
                Path::new("/comments.bzl"),
                Dialect::Bazel,
                None,
                source.to_owned(),
                1,
            )
            .unwrap();
        let snapshot = analysis.snapshot();
        let db = &snapshot.db;
        let file = db.starlark_program_file(file);
        let diagnostics = ty_python_semantic::check_file_unwrap(db, file);
        let mut rejected = Vec::new();
        for diagnostic in &diagnostics {
            assert_eq!(diagnostic.id().to_string(), "invalid-argument-type");
            let range = diagnostic.primary_span().unwrap().range().unwrap();
            rejected.push(&source[range]);
        }
        rejected.sort();
        assert_eq!(
            rejected,
            [
                "21",
                "42",
                "count=\"bad-variadic\"",
                "enabled=\"bad-inline\"",
                "enabled=\"bad-keyword\"",
                "suffix=123"
            ],
            "{diagnostics:?}"
        );
    }

    #[test]
    fn comments_check_nullable_returns() {
        let (mut analysis, _) = Analysis::new_for_test();
        let source = r#"
def maybe(value):
    # type: (str | None) -> str | None
    return value

def wrong():
    # type: () -> str | None
    return 42

def only_none(value):
    # type: (None) -> None
    return value

def text(value):
    # type: (str) -> None
    pass

maybe(None)
only_none(None)
text(maybe("ok"))
"#;
        let file = analysis
            .open_document(
                Path::new("/comments.bzl"),
                Dialect::Bazel,
                None,
                source.to_owned(),
                1,
            )
            .unwrap();
        let snapshot = analysis.snapshot();
        let db = &snapshot.db;
        let file = db.starlark_program_file(file);
        let diagnostics = ty_python_semantic::check_file_unwrap(db, file);
        let mut ids: Vec<_> = diagnostics
            .iter()
            .map(|diagnostic| diagnostic.id().to_string())
            .collect();
        ids.sort();
        assert_eq!(
            ids,
            ["invalid-argument-type", "invalid-explicit-return"],
            "{diagnostics:?}"
        );
    }

    #[test]
    fn program_identity_preserves_host_context() {
        let (mut analysis, _) = Analysis::new_for_test();
        let file = analysis
            .open_document(
                Path::new("/shared.bzl"),
                Dialect::Bazel,
                None,
                "value = 1".to_owned(),
                1,
            )
            .unwrap();
        let snapshot = analysis.snapshot();
        let db = &snapshot.db;
        let default = db.starlark_program_file(file);
        assert!(std::ptr::eq(
            starpls_common::parsed_module(db, file),
            ruff_db::parsed::parsed_module(db, default.python_file(db)),
        ));
        for context in [APIContext::Bzl, APIContext::Build, APIContext::Module] {
            for (is_external, bundled_cc_common) in
                [(false, false), (true, false), (false, true), (true, true)]
            {
                let mut contextual_file = file;
                contextual_file.info = Some(FileInfo::Bazel {
                    api_context: context,
                    is_external,
                    bundled_cc_common,
                });
                let program_file = db.starlark_program_file(contextual_file);
                assert_ne!(default, program_file);
                assert_eq!(default.python_file(db), program_file.python_file(db));
                assert_eq!(db.starlark_file(program_file), Some(contextual_file));
            }
        }
        let cquery = starpls_common::File {
            info: Some(FileInfo::Bazel {
                api_context: APIContext::Cquery,
                is_external: false,
                bundled_cc_common: false,
            }),
            ..file
        };
        let cquery_program = db.starlark_program_file(cquery);
        assert_ne!(default.python_file(db), cquery_program.python_file(db));
        assert!(std::ptr::eq(
            starpls_common::parsed_module(db, cquery),
            ruff_db::parsed::parsed_module(db, cquery_program.python_file(db)),
        ));
    }
}
