use std::env;
use std::fs;

use sprint_report::render_summary;

fn main() {
    let args: Vec<String> = env::args().collect();
    if args.len() != 3 || args[1] != "summary" {
        eprintln!("usage: sprint_report summary <file>");
        std::process::exit(1);
    }

    let input = fs::read_to_string(&args[2]).unwrap_or_else(|err| {
        eprintln!("failed to read {}: {}", &args[2], err);
        std::process::exit(1);
    });

    match render_summary(&input) {
        Ok(output) => println!("{output}"),
        Err(err) => {
            eprintln!("{err}");
            std::process::exit(2);
        }
    }
}
