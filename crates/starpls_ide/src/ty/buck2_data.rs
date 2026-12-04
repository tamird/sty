use ruff_python_ast::name::Name;
use serde_json::Value;
use ty_python_semantic::types::KnownClass;
use ty_python_semantic::types::Type;
use ty_python_semantic::types::TypedDictFieldBuilder;
use ty_python_semantic::types::TypedDictOpenness;
use ty_python_semantic::types::TypedDictType;
use ty_python_semantic::types::UnionType;
use ty_python_semantic::ProgramEnvironment;

use crate::Database;

pub(super) fn is_module(db: &dyn starpls_common::Db, file: starpls_common::File) -> bool {
    file.dialect == starpls_common::Dialect::Buck2
        && matches!(
            file.path(db).extension().and_then(|ext| ext.to_str()),
            Some("json" | "toml")
        )
}

#[salsa::tracked(returns(ref))]
pub(super) fn read(
    db: &dyn starpls_common::Db,
    file: ruff_db::files::File,
) -> Result<Value, String> {
    let text = ruff_db::source::source_text(db, file);
    if file.path(db).as_system_path().is_some_and(|path| {
        path.as_std_path()
            .extension()
            .is_some_and(|ext| ext == "toml")
    }) {
        toml::from_str::<toml::Value>(&text)
            .map(toml_value)
            .map_err(|err| err.to_string())
    } else {
        serde_json::from_str(&text).map_err(|err| err.to_string())
    }
}

// Buck2 exposes the same value domain for both formats. Dates are strings;
// a non-finite TOML float has no JSON number representation and becomes None.
fn toml_value(value: toml::Value) -> Value {
    match value {
        toml::Value::String(s) => Value::String(s),
        toml::Value::Boolean(b) => Value::Bool(b),
        toml::Value::Integer(i) => i.into(),
        toml::Value::Float(f) => f.into(),
        toml::Value::Datetime(d) => Value::String(d.to_string()),
        toml::Value::Array(items) => Value::Array(items.into_iter().map(toml_value).collect()),
        toml::Value::Table(items) => Value::Object(
            items
                .into_iter()
                .map(|(key, value)| (key, toml_value(value)))
                .collect(),
        ),
    }
}

pub(super) fn value_type<'db>(
    db: &'db Database,
    env: &ProgramEnvironment<'db>,
    value: &Value,
) -> Type<'db> {
    match value {
        Value::Null => Type::none(db, env),
        Value::Bool(value) => Type::bool_literal(*value),
        Value::String(value) => Type::string_literal(db, value.as_str()),
        Value::Number(value) if value.is_f64() => KnownClass::Float.to_instance(db, env),
        Value::Number(value) => value
            .as_i64()
            .map_or_else(|| KnownClass::Int.to_instance(db, env), Type::int_literal),
        Value::Array(values) => KnownClass::List.to_specialized_instance(
            db,
            env,
            &[UnionType::from_elements(
                db,
                env,
                values.iter().map(|v| value_type(db, env, v)),
            )],
        ),
        Value::Object(values) => Type::TypedDict(TypedDictType::from_schema_items_with_openness(
            db,
            values
                .iter()
                .map(|(name, value)| {
                    (
                        Name::new(name),
                        TypedDictFieldBuilder::new(value_type(db, env, value))
                            .required(true)
                            .read_only(true)
                            .build(),
                    )
                })
                .collect(),
            TypedDictOpenness::Closed,
        )),
    }
}
