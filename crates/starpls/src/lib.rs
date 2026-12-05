use std::process::ExitCode;

use clap::Parser;
use clap::Subcommand;
use commands::check::CheckCommand;
use commands::server::ServerCommand;

mod bazel;
mod buck2;
mod commands;
mod config;
mod convert;
mod debouncer;
mod diagnostics;
mod dispatcher;
mod document;
mod event_loop;
mod extensions;
mod handlers;
mod server;
mod task_pool;
mod utils;

/// sty (Starlark ty): type checking and language services for Starlark.
#[derive(Parser)]
#[command(name = "sty")]
struct Cli {
    #[command(subcommand)]
    command: Option<Commands>,
}

#[derive(Subcommand)]
enum Commands {
    /// Analyze the specified Starlark files and report errors.
    Check(Box<CheckCommand>),

    /// Start the language server.
    Server(ServerCommand),

    /// Print version information and exit.
    Version,
}

/// Run sty using the process arguments and initialize its logging.
pub fn run() -> anyhow::Result<ExitCode> {
    let cli = Cli::parse();

    // Don't do any log filtering when running the language server.
    if matches!(cli.command, Some(Commands::Server(_)) | None) {
        env_logger::Builder::from_default_env()
            .filter(Some("sty"), log::LevelFilter::max())
            .filter(Some("starpls_"), log::LevelFilter::max())
            .init();
    } else {
        env_logger::init();
    }

    // Ruff indexes and traverses recursive ASTs after parsing. Keep CLI and
    // server analysis on the same stack size as their background workers.
    std::thread::Builder::new()
        .name("sty-main".into())
        .stack_size(ruff_db::STACK_SIZE)
        .spawn(move || dispatch(cli))?
        .join()
        .unwrap_or_else(|panic| std::panic::resume_unwind(panic))
}

fn dispatch(cli: Cli) -> anyhow::Result<ExitCode> {
    let Cli { command } = cli;
    match command {
        Some(Commands::Check(cmd)) => {
            rayon::ThreadPoolBuilder::new()
                .stack_size(ruff_db::STACK_SIZE)
                .build_global()?;
            cmd.run()
        }
        Some(Commands::Server(cmd)) => cmd.run().map(|()| ExitCode::SUCCESS),
        Some(Commands::Version) => run_version().map(|()| ExitCode::SUCCESS),
        None => ServerCommand::default().run().map(|()| ExitCode::SUCCESS),
    }
}

fn run_version() -> anyhow::Result<()> {
    println!("sty version: v{}", get_version());
    Ok(())
}

fn make_trigger_characters(chars: &[char]) -> Vec<String> {
    chars.iter().map(|c| c.to_string()).collect()
}

fn get_version() -> &'static str {
    env!("CARGO_PKG_VERSION")
}
