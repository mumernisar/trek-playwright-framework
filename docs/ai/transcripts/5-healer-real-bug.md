# 5-healer-real-bug

- `test_run` {"locations": ["tests/ai-generated/healer-real-bug.spec.ts"], "projects": ["chrome"]}
- `Read` {"file_path": "./tests/ai-generated/healer-real-bug.spec.ts"}
- `Edit` {"replace_all": false, "file_path": "./tests/ai-generated/healer-real-bug.spec.ts", "old_string": "test('an expense shows the amount that was entered @ai'
I marked the test `test.fixme()` in `tests/ai-generated/healer-real-bug.spec.ts` instead of fixing it, because the failure is an app bug, not a test problem. I didn't re-run the file after the edit.

- **What fails:** The test adds a Villa expense of 12,345.67 USD, but the costs page shows `$12,346.04`.
- **Likely cause:** My guess is that the app converts the amount through the rounded exchange rates (USD to EUR and back), so the value drifts. I didn't look at the app source to confirm this.
- **Why I didn't change the test:** The assertion for `$12,345.67` is correct, and loosening it to match `$12,346.04` would hide the bug.

I added a comment above the test explaining the bug. Remove `fixme` once the app shows the entered amount.

---
22 seconds, 4 turns
