use sprint_report::render_summary;

#[test]
fn renders_markdown_summary() {
    let input = "\
alice|done|3|Ship landing page
bob|blocked|5|Fix audit issue
alice|doing|2|Prepare launch plan
";

    let output = render_summary(input).expect("summary should render");

    assert!(output.contains("# Sprint Summary"));
    assert!(output.contains("total_items: 3"));
    assert!(output.contains("blocked_items: 1"));
    assert!(output.contains("done_points: 3"));
    assert!(output.contains("alice: 5"));
    assert!(output.contains("bob: 5"));
}

#[test]
fn rejects_unknown_status() {
    let input = "alice|paused|3|Ship landing page\n";
    let err = render_summary(input).expect_err("should reject unknown status");
    assert!(err.contains("unknown status"));
}
