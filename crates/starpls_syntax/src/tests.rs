use std::env;
use std::error;
use std::fmt::Write;
use std::fs;
use std::path::PathBuf;

use expect_test::expect_file;
use expect_test::ExpectFile;
use runfiles::find_runfiles_dir;

fn check(input: &str, expected: ExpectFile) {
    let mut errors = Vec::new();
    let (parsed, tokens) =
        ruff_python_parser::parse_unchecked_source(input, ruff_python_ast::PySourceType::Python)
            .into_parts();
    crate::validate(
        input,
        &parsed,
        &tokens,
        crate::AnnotationMode::Disabled,
        crate::StringMode::Standard,
        &mut |error| errors.push(error),
    );
    let comments = crate::parse_type_comments(input, &tokens, &mut |error| errors.push(error));
    let mut buf = String::new();
    for comment in comments {
        assert_eq!(
            comment.parsed.syntax().text().to_string(),
            &input[comment.range]
        );
        writeln!(buf, "type comment {:?}:", comment.range).unwrap();
        write!(buf, "{:#?}", comment.parsed.syntax()).unwrap();
    }
    for error in errors {
        writeln!(buf, "error {:?}: {}", error.range, error.message).unwrap();
    }
    expected.assert_eq(&buf);
}

#[test]
fn test_parse_ok() {
    for test_case in collect_test_cases("test_data/ok").unwrap() {
        check(&test_case.input, expect_file![test_case.expect_file]);
    }
}

#[test]
fn test_parse_error() {
    for test_case in collect_test_cases("test_data/err").unwrap() {
        check(&test_case.input, expect_file![test_case.expect_file]);
    }
}

#[test]
fn callable_type_comments_preserve_argument_lists() {
    for annotation in [
        "Callable[[str], int]",
        "Callable[[], int]",
        "Callable[[str,], int]",
        "list[Callable[[str, int], None]]",
        "(int, Callable[[Callable[[str], int]], str]) -> int",
    ] {
        let source = format!("# type: {annotation}");
        let parsed = ruff_python_parser::parse_unchecked_source(
            &source,
            ruff_python_ast::PySourceType::Python,
        );
        let mut errors = Vec::new();
        let comments =
            crate::parse_type_comments(&source, parsed.tokens(), &mut |error| errors.push(error));
        assert!(errors.is_empty(), "{annotation}: {errors:?}");
        let [comment] = comments.as_slice() else {
            panic!("expected one comment: {comments:?}");
        };
        assert_eq!(comment.parsed.syntax().text().to_string(), source);
    }
    let source = "# type: Callable[[str";
    let parsed =
        ruff_python_parser::parse_unchecked_source(source, ruff_python_ast::PySourceType::Python);
    let mut errors = Vec::new();
    crate::parse_type_comments(source, parsed.tokens(), &mut |error| errors.push(error));
    assert!(
        errors
            .iter()
            .any(|error| error.message == "\"[\" was not closed"),
        "{errors:?}"
    );
}

#[test]
fn multiline_comments_preserve_text_and_stop_at_the_closing_bracket() {
    use ruff_python_ast::PySourceType;
    use ruff_python_parser::parse_unchecked_source;

    let comment = "    # type: list[dict[{\n    #     'é': str,\n    # }]]";
    for newline in ["\n", "\r", "\r\n"] {
        let source =
            format!("{comment}\n    # unrelated comment\n    x = []").replace('\n', newline);
        let parsed = parse_unchecked_source(&source, PySourceType::Python);
        let comments =
            crate::parse_type_comments(&source, parsed.tokens(), &mut |error| panic!("{error:?}"));
        let [annotation] = comments.as_slice() else {
            panic!("expected one annotation")
        };
        assert_eq!(
            &source[annotation.range],
            comment.trim_start().replace('\n', newline)
        );
        assert_eq!(
            annotation.parsed.syntax().text().to_string(),
            &source[annotation.range]
        );
    }
}

#[test]
fn dictionary_shape_type_comments_report_malformed_fields() {
    let source = r#"# type: dict[{"name" str}]"#;
    let parsed =
        ruff_python_parser::parse_unchecked_source(source, ruff_python_ast::PySourceType::Python);
    let mut errors = Vec::new();
    crate::parse_type_comments(source, parsed.tokens(), &mut |error| errors.push(error));
    assert!(
        errors.iter().any(|error| error.message == "Expected \":\""),
        "{errors:?}"
    );
}

#[derive(Debug)]
struct TestCase {
    input: String,
    expect_file: PathBuf,
}

fn collect_test_cases(dir: &'static str) -> Result<Vec<TestCase>, Box<dyn error::Error>> {
    let mut test_cases = Vec::new();

    // Check for a test filter.
    let filter = env::var("TEST_FILTER").ok();

    // Snapshot updates need the source directory: a new expected file written
    // into runfiles would not be a symlink back to the checkout.
    let root = env::var_os("CARGO_WORKSPACE_DIR")
        .map(|dir| PathBuf::from(dir).join("crates/starpls_syntax"))
        .or_else(|| {
            find_runfiles_dir()
                .ok()
                .map(|dir| dir.join("_main/crates/starpls_syntax"))
        })
        .unwrap_or_else(|| {
            PathBuf::from(
                env::var("CARGO_MANIFEST_DIR")
                    .unwrap_or_else(|_| env!("CARGO_MANIFEST_DIR").to_string()),
            )
        });

    // Determine the test data directory.
    let test_data_dir = root.join(dir);

    for entry in fs::read_dir(test_data_dir)? {
        let entry = entry?;
        let entry_path = entry.path();

        // Skip non-Starlark files.
        if entry_path.extension().unwrap_or_default() != "star" || {
            let file_type = entry.file_type()?;
            !(file_type.is_file() || file_type.is_symlink())
        } {
            continue;
        }

        // If a filter was specified, check if the test name (the base name of the file without the extension) matches it.
        let stripped = entry_path.with_extension("");
        let test_name = match stripped.file_name().and_then(|name| name.to_str()) {
            Some(test_name) => test_name,
            None => {
                continue;
            }
        };
        if let Some(ref filter) = filter {
            if !test_name.contains(filter) {
                continue;
            }
        }

        // For a Starlark source file `source.star`, the corresponding expect file is `source.rast`.
        let input = fs::read_to_string(&entry_path)?;
        let expect_file = stripped.with_extension("rast");

        test_cases.push(TestCase { input, expect_file })
    }

    Ok(test_cases)
}
