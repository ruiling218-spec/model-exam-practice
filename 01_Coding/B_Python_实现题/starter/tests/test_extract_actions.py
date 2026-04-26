import unittest

from extract_actions import extract_actions


class ExtractActionsTest(unittest.TestCase):
    def test_parses_checkbox_lines_into_normalized_items(self):
        markdown = """
- [ ] Draft launch copy @alice due:2026-04-08 #p1
- [x] Publish recap @bob due:2026-04-03 #p3
"""

        result = extract_actions(markdown)

        self.assertEqual(len(result["items"]), 2)
        self.assertEqual(result["items"][0]["owner"], "alice")
        self.assertEqual(result["items"][0]["priority"], "p1")
        self.assertFalse(result["items"][0]["completed"])
        self.assertTrue(result["items"][1]["completed"])

    def test_emits_warnings_for_incomplete_items_missing_owner_or_due(self):
        markdown = """
- [ ] Draft launch copy #p2
- [ ] Review deck @alice
"""

        result = extract_actions(markdown)
        self.assertEqual(
            result["warnings"],
            [
                "Missing owner for: Draft launch copy",
                "Missing due date for: Draft launch copy",
                "Missing due date for: Review deck"
            ]
        )


if __name__ == "__main__":
    unittest.main()
