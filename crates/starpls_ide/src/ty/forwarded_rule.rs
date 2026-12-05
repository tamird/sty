//! Source functions that return a single native rule registration.

use ruff_python_ast::helpers::any_over_expr;
use ruff_python_ast::helpers::any_over_stmt;
use ruff_python_ast::name::Name;
use ruff_python_ast::Expr;
use ruff_python_ast::Operator;
use ruff_python_ast::Stmt;
use ruff_text_size::Ranged;
use rustc_hash::FxHashSet;
use ty_python_core::definition::Definition;
use ty_python_core::definition::DefinitionKind;
use ty_python_core::global_scope;
use ty_python_core::place_table;
use ty_python_core::scope::NodeWithScopeKind;
use ty_python_core::ProgramFile;
use ty_python_semantic::provided::BuiltinUsage;
use ty_python_semantic::types::CheckedArgument;
use ty_python_semantic::types::CheckedCall;
use ty_python_semantic::types::DictionaryFirstEntry;
use ty_python_semantic::types::DictionaryItem;
use ty_python_semantic::types::DictionaryItemKind;
use ty_python_semantic::types::DictionaryItems;
use ty_python_semantic::types::KnownClass;
use ty_python_semantic::types::Parameter;
use ty_python_semantic::types::Parameters;
use ty_python_semantic::types::Signature;
use ty_python_semantic::types::Type;
use ty_python_semantic::HasDefinition;
use ty_python_semantic::HasType;
use ty_python_semantic::ProgramEnvironment;
use ty_python_semantic::SemanticModel;

use super::factory;
use super::factory::BuiltinFunction;
use super::interface::Db;
use crate::Database;

#[derive(Clone, Debug, PartialEq, Eq, salsa::SalsaValue)]
enum FixedFragments {
    Parameter {
        name: Name,
        default: factory::Fragments,
    },
    Source(factory::Fragments),
}

/// Only collection construction, ordinary name reads, and native sequence addition are
/// inert. A call while evaluating either option could mutate the `attrs` dictionary.
fn sequence_operands<'a>(
    expression: &'a Expr,
    addition: bool,
    names: &mut Vec<&'a Name>,
) -> Option<()> {
    match expression {
        Expr::Name(name) => {
            if addition {
                names.push(&name.id);
            }
        }
        Expr::BinOp(op) => {
            if op.op != Operator::Add {
                return None;
            }
            sequence_operands(&op.left, true, names)?;
            sequence_operands(&op.right, true, names)?;
        }
        expression => {
            let elements = factory::literal_sequence_elements(expression)?;
            if !elements
                .iter()
                .all(|element| element.is_literal_expr() || element.is_name_expr())
            {
                return None;
            }
        }
    }
    Some(())
}

#[derive(Clone, Debug, PartialEq, Eq, salsa::SalsaValue)]
enum ExtraAttributes<'db> {
    Frozen(Name),
    LiteralLeft(DictionaryItems<'db>),
    Keywords(DictionaryItems<'db>),
}

fn uses_name(expr: &Expr, name: &Name) -> bool {
    expr.as_name_expr().is_some_and(|expr| expr.id == *name)
}

fn unrelated_setup(statement: &Stmt, mapping: &Name) -> bool {
    match statement {
        Stmt::Assign(_) => !any_over_stmt(statement, |expr| uses_name(expr, mapping)),
        Stmt::If(branch) => {
            !any_over_expr(&branch.test, |expr| uses_name(expr, mapping))
                && branch
                    .body
                    .iter()
                    .all(|stmt| unrelated_setup(stmt, mapping))
                && branch.elif_else_clauses.iter().all(|clause| {
                    clause
                        .test
                        .as_ref()
                        .is_none_or(|test| !any_over_expr(test, |expr| uses_name(expr, mapping)))
                        && clause
                            .body
                            .iter()
                            .all(|stmt| unrelated_setup(stmt, mapping))
                })
        }
        _ => false,
    }
}

fn copied_attributes<'a, 'db>(
    model: &SemanticModel<'db>,
    prefix: &'a [Stmt],
    returned: &Expr,
    attrs: &Expr,
    expression_type: &impl Fn(&Expr) -> Option<Type<'db>>,
    dictionary_items: &impl Fn(&Expr) -> Option<DictionaryItems<'db>>,
) -> Option<(&'a Expr, DictionaryItems<'db>)> {
    let mapping = &attrs.as_name_expr()?.id;
    let (allocation, setup) = prefix.split_first()?;
    let Stmt::Assign(allocation) = allocation else {
        return None;
    };
    let [target] = allocation.targets.as_slice() else {
        return None;
    };
    if !uses_name(target, mapping) {
        return None;
    }
    let copy = allocation.value.as_call_expr()?;
    let [original] = copy.arguments.args.as_ref() else {
        return None;
    };
    let builtin = model.builtin_type("dict", BuiltinUsage::Runtime)?;
    #[cfg(test)]
    eprintln!(
        "PROOF copy identity {:?}",
        expression_type(&copy.func).map(|actual| actual == builtin)
    );
    if !copy.arguments.keywords.is_empty()
        || expression_type(&copy.func)? != builtin
        || any_over_expr(returned, |expr| {
            expr.range() != attrs.range() && uses_name(expr, mapping)
        })
    {
        return None;
    }
    // Copy before any setup. Keep the copy local so every key that the wrapper
    // does not assign still comes from the caller.
    let mut written = FxHashSet::default();
    for statement in setup {
        if unrelated_setup(statement, mapping) {
            continue;
        }
        let Stmt::Assign(write) = statement else {
            return None;
        };
        let [Expr::Subscript(target)] = write.targets.as_slice() else {
            return None;
        };
        if !uses_name(&target.value, mapping)
            || any_over_expr(&write.value, |expr| uses_name(expr, mapping))
        {
            return None;
        }
        let key = target.slice.as_string_literal_expr()?;
        written.insert(Name::new(key.value.to_str()));
    }
    let observed = dictionary_items(attrs);
    #[cfg(test)]
    eprintln!(
        "PROOF keys expected {:?}, observed {:?}",
        written,
        observed.as_ref().map(|items| items
            .items
            .iter()
            .map(|item| item.name.as_str())
            .collect::<Vec<_>>())
    );
    let observed = observed?;
    let mut fixed = super::context::empty_mapping();
    fixed.items = observed
        .items
        .into_vec()
        .into_iter()
        .filter(|item| item.is_required() && written.remove(&item.name))
        .collect();
    written.is_empty().then_some((original, fixed))
}

#[derive(Clone, Debug, PartialEq, Eq, salsa::SalsaValue)]
pub(super) struct ForwardedRule<'db> {
    pub(super) native: Definition<'db>,
    pub(super) implementation: Option<Name>,
    native_type: Type<'db>,
    supplied: Box<[Name]>,
    attrs: Name,
    empty_default: bool,
    parameters: Box<[Name]>,
    extra: Option<ExtraAttributes<'db>>,
    fixed_options: Box<[(Name, Type<'db>)]>,
    fragments: Option<FixedFragments>,
    sequence_parameters: Box<[(Name, bool)]>,
    requires_load: bool,
}

pub(super) fn forwards_registration_callback<'db>(
    db: &'db Database,
    call: &CheckedCall<'_, 'db>,
    native: Definition<'db>,
) -> Option<()> {
    let file = call.file();
    let model = SemanticModel::new(db, file);
    #[cfg(test)]
    eprintln!("PROOF scope {:?}", model.scope(call.call().into()));
    let scope = model.scope(call.call().into())?.to_scope_id(db, file);
    let function = scope.node(db).as_function()?;
    let parsed = ruff_db::parsed::parsed_module(db, file.python_file(db)).load(db);
    let function = function.node(&parsed);
    let Stmt::Return(returned) = function.body.last()? else {
        return None;
    };
    if returned.value.as_deref()?.as_call_expr()?.range() != call.call().range() {
        return None;
    }
    let summary = summarize(db, function.definition(&model), Some(call));
    #[cfg(test)]
    eprintln!(
        "PROOF summary {:?}",
        summary
            .as_ref()
            .map(|value| (value.native == native, value.implementation.is_some()))
    );
    let summary = summary?;
    (summary.native == native && summary.implementation.is_some()).then_some(())
}

#[salsa::tracked(returns(ref), cycle_result=|_, _, _| None)]
pub(super) fn definition<'db>(
    db: &'db dyn Db,
    definition: Definition<'db>,
) -> Option<ForwardedRule<'db>> {
    summarize(db, definition, None)
}

fn summarize<'db>(
    db: &'db dyn Db,
    definition: Definition<'db>,
    current_call: Option<&CheckedCall<'_, 'db>>,
) -> Option<ForwardedRule<'db>> {
    if !matches!(definition.scope(db).node(db), NodeWithScopeKind::Module) {
        return None;
    }
    let DefinitionKind::Function(function) = definition.kind(db) else {
        return None;
    };
    let file = definition.program_file(db);
    if db.starlark_file(file)?.is_type_interface(db) {
        return None;
    }
    let parsed = ruff_db::parsed::parsed_module(db, file.python_file(db)).load(db);
    let function = function.node(&parsed);
    if !function.decorator_list.is_empty() || function.parameters.vararg.is_some() {
        return None;
    }
    let (last, prefix) = function.body.split_last()?;
    let Stmt::Return(result) = last else {
        return None;
    };
    let prefix = match prefix {
        [Stmt::Expr(doc), rest @ ..] if doc.value.is_string_literal_expr() => rest,
        _ => prefix,
    };
    let returned = result.value.as_deref()?;
    let call = returned.as_call_expr()?;
    let keyword_implementation = call.arguments.find_keyword("implementation");
    let implementation_argument = match (call.arguments.args.as_ref(), keyword_implementation) {
        ([], Some(keyword)) => &keyword.value,
        ([argument], None) => argument,
        _ => return None,
    };
    let parameter = |expr: &Expr| {
        let name = &expr.as_name_expr()?.id;
        function
            .parameters
            .iter_non_variadic_params()
            .find(|p| p.parameter.name.id == *name)
    };
    let model = SemanticModel::new(db, file);
    // During call checking, asking the semantic model for a type from this
    // function would re-enter its inference. Use the results available so far.
    let expression_type = |expression: &Expr| match current_call {
        Some(call) => call.expression_type(expression),
        None => expression.inferred_type(&model),
    };
    let dictionary_items = |expression: &Expr| match current_call {
        Some(call) => call.dictionary_items(db, expression),
        None => model.dictionary_items(expression),
    };
    let scope = model.scope(call.into())?.to_scope_id(db, file);
    if !prefix.is_empty()
        && place_table(db, scope)
            .symbol_by_name(&implementation_argument.as_name_expr()?.id)
            .is_some_and(|symbol| symbol.is_reassigned())
    {
        return None;
    }
    let name = &call.func.as_name_expr()?.id;
    if [scope, global_scope(db, file)].into_iter().any(|scope| {
        place_table(db, scope)
            .symbol_by_name(name)
            .is_some_and(|symbol| symbol.is_bound() || symbol.is_declared())
    }) {
        return None;
    }
    let native_type = model.builtin_type(name, BuiltinUsage::Runtime)?;
    let native = native_type
        .definition(db, &model.program_environment())?
        .definition()?;
    if !matches!(
        factory::declaration(db, native),
        Some(BuiltinFunction::Rule { repository: false })
    ) {
        return None;
    }
    let implementation = if let Some(param) = parameter(implementation_argument) {
        Some(param.parameter.name.id.clone())
    } else {
        implementation_argument.as_name_expr()?;
        let Type::FunctionLiteral(_) = expression_type(implementation_argument)? else {
            return None;
        };
        None
    };
    let attrs = &call.arguments.find_keyword("attrs")?.value;
    let (operand, extra) = match (prefix, attrs) {
        (prefix @ [_, ..], attrs) => {
            let (original, fixed) = copied_attributes(
                &model,
                prefix,
                returned,
                attrs,
                &expression_type,
                &dictionary_items,
            )?;
            (original, Some(ExtraAttributes::Keywords(fixed)))
        }
        ([], Expr::BinOp(union)) => {
            if union.op != Operator::BitOr {
                return None;
            }
            if union.left.is_dict_expr() {
                let entries = dictionary_items(&union.left)?;
                (
                    union.right.as_ref(),
                    Some(ExtraAttributes::LiteralLeft(entries)),
                )
            } else {
                let name = &union.right.as_name_expr()?.id;
                if place_table(db, scope)
                    .symbol_by_name(name)
                    .is_some_and(|s| s.is_bound() || s.is_declared())
                {
                    return None;
                }
                (
                    union.left.as_ref(),
                    Some(ExtraAttributes::Frozen(name.clone())),
                )
            }
        }
        ([], Expr::Call(copy)) => {
            let [original] = copy.arguments.args.as_ref() else {
                return None;
            };
            let builtin = model.builtin_type("dict", BuiltinUsage::Runtime)?;
            if expression_type(&copy.func)? != builtin {
                return None;
            }
            let mut fixed = super::context::empty_mapping();
            fixed.items = copy
                .arguments
                .keywords
                .iter()
                .map(|keyword| {
                    let key = keyword.arg.as_ref()?;
                    Some(DictionaryItem {
                        name: key.id.clone(),
                        ty: expression_type(&keyword.value)?,
                        kind: DictionaryItemKind::Required,
                        source: key.range(),
                    })
                })
                .collect::<Option<_>>()?;
            (original, Some(ExtraAttributes::Keywords(fixed)))
        }
        ([], expr) => (expr, None),
    };
    let attrs = parameter(operand)?;
    let copied = matches!(
        extra,
        Some(ExtraAttributes::Keywords(_) | ExtraAttributes::LiteralLeft(_))
    );
    // Calls in the wrapper may mutate the argument before its keys are copied. Only
    // use its shape when the copy is the wrapper's sole reference to the parameter.
    if copied
        && prefix.is_empty()
        && any_over_expr(returned, |expr| {
            expr.range() != operand.range()
                && expr
                    .as_name_expr()
                    .is_some_and(|n| n.id == attrs.parameter.name.id)
        })
    {
        return None;
    }
    if implementation.as_ref() == Some(&attrs.parameter.name.id) {
        return None;
    }
    let mut variadic = None;
    let mut operand_names = Vec::new();
    let mut fixed_options = Vec::new();
    for keyword in &call.arguments.keywords {
        match keyword.arg.as_ref().map(|arg| arg.as_str()) {
            Some("implementation" | "attrs") => {}
            // Options may run code before rule() receives the attributes. Require
            // inert evaluation when the caller could have an alias to its mapping.
            Some("fragments" | "toolchains") if !copied => {
                sequence_operands(&keyword.value, false, &mut operand_names)?
            }
            Some(_) => {
                if !copied {
                    return None;
                }
                let name = keyword.arg.as_ref()?;
                fixed_options.push((name.id.clone(), expression_type(&keyword.value)?));
            }
            None => {
                if variadic
                    .replace(&keyword.value.as_name_expr()?.id)
                    .is_some()
                {
                    return None;
                }
            }
        }
    }
    if variadic
        != function
            .parameters
            .kwarg
            .as_ref()
            .map(|param| &param.name.id)
    {
        return None;
    }
    let mut sequence_parameters = Vec::new();
    // A fixed callback refers to the wrapper module's global at invocation time.
    let mut requires_load = extra.is_some() || implementation.is_none();
    for name in operand_names {
        if let Some(param) = function
            .parameters
            .iter_non_variadic_params()
            .find(|p| p.parameter.name.id == *name)
        {
            let pair = (
                name.clone(),
                param
                    .default
                    .as_deref()
                    .and_then(factory::literal_sequence_elements)
                    .is_some(),
            );
            if !sequence_parameters.contains(&pair) {
                sequence_parameters.push(pair);
            }
            continue;
        }
        if place_table(db, scope)
            .symbol_by_name(name)
            .is_some_and(|symbol| symbol.is_bound() || symbol.is_declared())
        {
            return None;
        }
        // A completed load establishes which global the function will see. A binding to a
        // list or tuple literal proves the native addition without assuming its contents.
        let exports = super::interface::export_definitions(db, file, name);
        let [binding] = exports.as_slice() else {
            return None;
        };
        let DefinitionKind::Assignment(assignment) = binding.kind(db) else {
            return None;
        };
        if assignment.unpack().is_some()
            || factory::literal_sequence_elements(assignment.value(&parsed)).is_none()
        {
            return None;
        }
        requires_load = true;
    }
    let fragments = call.arguments.find_keyword("fragments").map(|keyword| {
        let source = |expr| {
            factory::Fragments::from_expression(expr, |element| {
                Some(element.as_string_literal_expr()?.value.to_str())
            })
        };
        if let Some(param) = parameter(&keyword.value) {
            FixedFragments::Parameter {
                name: param.parameter.name.id.clone(),
                default: source(param.default.as_deref()),
            }
        } else {
            FixedFragments::Source(source(Some(&keyword.value)))
        }
    });
    let mut supplied: Vec<_> = call
        .arguments
        .keywords
        .iter()
        .filter_map(|keyword| keyword.arg.as_ref().map(|name| name.id.clone()))
        .collect();
    if keyword_implementation.is_none() {
        supplied.push(Name::new("implementation"));
    }
    Some(ForwardedRule {
        native,
        native_type,
        fragments,
        sequence_parameters: sequence_parameters.into_boxed_slice(),
        requires_load,
        supplied: supplied.into_boxed_slice(),
        implementation,
        attrs: attrs.parameter.name.id.clone(),
        empty_default: attrs
            .default
            .as_deref()
            .and_then(Expr::as_dict_expr)
            .is_some_and(|dict| dict.items.is_empty()),
        parameters: function
            .parameters
            .iter_non_variadic_params()
            .map(|p| p.parameter.name.id.clone())
            .collect(),
        extra,
        fixed_options: fixed_options.into(),
    })
}

pub(super) struct BoundRule<'a, 'db> {
    pub(super) forwarder: &'db ForwardedRule<'db>,
    extra: Option<(ProgramFile<'db>, DictionaryItems<'db>)>,
    options: Vec<(Name, Type<'db>, Option<&'a Expr>)>,
    pub(super) attrs: DictionaryItems<'db>,
}

impl<'a, 'db> BoundRule<'a, 'db> {
    pub(super) fn bind(
        db: &'db Database,
        call: &CheckedCall<'a, 'db>,
        source: Definition<'db>,
    ) -> Option<Self> {
        let forwarder = definition(db, source).as_ref()?;
        if call.has_binding_errors() {
            return None;
        }
        let environment = ProgramEnvironment::from_file(call.file());
        let mut options = Vec::new();
        let mut add = |name: &Name, ty: Type<'db>, expression| {
            if forwarder.parameters.contains(name) {
                return Some(());
            }
            if forwarder.supplied.contains(name) || options.iter().any(|(key, _, _)| key == name) {
                return None;
            }
            options.push((name.clone(), ty, expression));
            Some(())
        };
        for keyword in &call.call().arguments.keywords {
            if let Some(name) = &keyword.arg {
                if forwarder.parameters.contains(&name.id) {
                    continue;
                }
                add(
                    &name.id,
                    call.expression_type(&keyword.value)?,
                    Some(&keyword.value),
                )?;
            } else {
                let items = call.dictionary_items(db, &keyword.value)?;
                if !items.is_complete() || !items.items.iter().all(|item| item.is_required()) {
                    return None;
                }
                for item in items.items {
                    add(&item.name, item.ty, None)?;
                }
            }
        }
        if !options.is_empty() {
            // Check the native function as a whole so its type variables are solved across
            // all forwarded options. The implementation's context is checked separately.
            let callback = Parameter::keyword_only(Name::new("implementation"))
                .with_annotated_type(Type::unknown());
            let parameters =
                std::iter::once(callback).chain(options.iter().map(|(name, ty, _)| {
                    Parameter::keyword_only(name.clone()).with_annotated_type(*ty)
                }));
            let accepts = Type::single_callable(
                db,
                Signature::new(
                    Parameters::from_annotation(db, parameters),
                    KnownClass::Object.to_instance(db, &environment),
                ),
            );
            if !forwarder
                .native_type
                .is_assignable_to(db, &environment, accepts)
            {
                return None;
            }
        }
        let mut attrs = match call.argument(forwarder.attrs.as_str()) {
            CheckedArgument::Value { expression, ty: _ } => {
                // A fresh dictionary has no aliases that wrapper code could mutate before the copy.
                if matches!(
                    forwarder.extra,
                    Some(ExtraAttributes::Keywords(_) | ExtraAttributes::LiteralLeft(_))
                ) && !expression.is_some_and(Expr::is_dict_expr)
                {
                    return None;
                }
                call.dictionary_argument(db, forwarder.attrs.as_str())?
            }
            CheckedArgument::Omitted => {
                if !forwarder.empty_default {
                    return None;
                }
                super::context::empty_mapping()
            }
            CheckedArgument::Indeterminate => return None,
        };
        let owner = source.program_file(db);
        if owner != call.file() || forwarder.requires_load {
            let model = SemanticModel::new(db, call.file());
            let scope = model.scope(call.call().into())?;
            super::load::loaded_function_at_call(
                db,
                scope.to_scope_id(db, call.file()),
                &call.call().func,
                source,
            )?;
        }
        for (name, sequence_default) in &forwarder.sequence_parameters {
            let sequence = match call.argument(name) {
                CheckedArgument::Omitted => *sequence_default,
                CheckedArgument::Value { ty, expression } => {
                    expression
                        .and_then(factory::literal_sequence_elements)
                        .is_some()
                        || ty
                            .class_specialization(db, &environment)
                            .is_some_and(|(class, _)| {
                                factory::is_sequence_class(db, &environment, Type::from(class))
                            })
                }
                CheckedArgument::Indeterminate => false,
            };
            if !sequence {
                return None;
            }
        }
        let extra = match &forwarder.extra {
            Some(spec) => {
                let mut extra = match spec {
                    ExtraAttributes::Frozen(name) => {
                        SemanticModel::new(db, owner).frozen_export_dictionary_items(name)?
                    }
                    ExtraAttributes::LiteralLeft(items) | ExtraAttributes::Keywords(items) => {
                        (owner, items.clone())
                    }
                };
                if ![&attrs, &extra.1].into_iter().all(|mapping| {
                    mapping.is_complete() && mapping.items.iter().all(|item| item.is_required())
                }) {
                    return None;
                }
                if matches!(spec, ExtraAttributes::LiteralLeft(_)) {
                    // Keep definition locations only for fields the caller didn't replace.
                    extra.1.items = IntoIterator::into_iter(extra.1.items)
                        .filter(|item| !attrs.items.iter().any(|other| other.name == item.name))
                        .collect();
                    attrs.items = extra.1.items.iter().cloned().chain(attrs.items).collect();
                } else {
                    attrs.items = IntoIterator::into_iter(attrs.items)
                        .filter(|item| !extra.1.items.iter().any(|other| other.name == item.name))
                        .chain(extra.1.items.iter().cloned())
                        .collect();
                }
                attrs.first_entry = DictionaryFirstEntry::Unknown;
                Some(extra)
            }
            None => None,
        };
        Some(Self {
            forwarder,
            extra,
            options,
            attrs,
        })
    }

    pub(super) fn option(&self, name: &str) -> CheckedArgument<'a, 'db> {
        if let Some((_, value)) = self
            .forwarder
            .fixed_options
            .iter()
            .find(|(key, _)| key.as_str() == name)
        {
            return CheckedArgument::Value {
                ty: *value,
                expression: None,
            };
        }
        self.options
            .iter()
            .find(|(key, _, _)| key.as_str() == name)
            .map_or(CheckedArgument::Omitted, |(_, ty, expression)| {
                CheckedArgument::Value {
                    ty: *ty,
                    expression: *expression,
                }
            })
    }

    pub(super) fn fragments(
        &self,
        db: &'db Database,
        call: &CheckedCall<'a, 'db>,
    ) -> factory::Fragments {
        let argument = match &self.forwarder.fragments {
            None => self.option("fragments"),
            Some(FixedFragments::Source(source)) => return source.clone(),
            Some(FixedFragments::Parameter { name, default }) => {
                let argument = call.argument(name);
                if matches!(argument, CheckedArgument::Omitted) {
                    return default.clone();
                }
                argument
            }
        };
        super::context::fragment_argument(db, call, argument)
    }

    pub(super) fn attribute_owner(&self, name: &Name) -> Option<ProgramFile<'db>> {
        let (file, extra) = self.extra.as_ref()?;
        extra
            .items
            .iter()
            .any(|item| item.name == *name)
            .then_some(*file)
    }
}
