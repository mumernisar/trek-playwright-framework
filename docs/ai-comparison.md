# Handwritten and AI-generated tests

Same feature (the To-Do list), same starting point (`tests/seed.spec.ts`), same computer.
AI numbers were measured on 24 December 2026. Fill in your own column from your notes: real numbers only.

| | AI: AI-01 and AI-02 | By hand: TC-57 and TC-58 |
|---|---|---|
| Time to write | 302 s for all four AI tests, 117 agent turns (plus 29 s for the plan) | _to fill in_ |
| Lines of code | 41 and 46 | _to fill in_ |
| Assertions | 9 and 9 | _to fill in_ |
| Locators by position (`nth`) | 3 | _to fill in_ |
| Uses page objects | No | _to fill in_ |
| Passed out of 10 repeats | 10 and 10 | _to fill in_ |
| Edits needed before it passed | 0 | _to fill in_ |
| New bugs found | 0 | _to fill in_ |

Count your own: `wc -l`, `grep -c "expect("` and `grep -c "nth("` on `tests/manual/todo.spec.ts`, then
`npm run test:manual -- --repeat-each=10`.

## What we saw in the AI tests

**Good.** Every test passed the first time and in all 10 repeats. They check the counters as well as the task
itself, and the plan had ideas that are easy to forget, such as a name made only of spaces.

**Weak.** To close a panel, the Generator wrote:

```ts
await page.getByRole('button').filter({ hasText: /^$/ }).nth(3).click()
```

This means "the fourth button without text". The number even changes from 3 to 6 as more tasks appear. One new
icon anywhere on the page breaks it, and a reader cannot tell what it clicks. The root cause is in TREK: the
close button has no name (see DEF-06). A person would say so, or move the locator into a page object.

The AI tests also repeat the same three opening steps in every file, although this project has page objects.

## What the Healer did

| Problem we gave it | What it did | Time |
|---|---|---|
| Two wrong texts, put in on purpose | Read the error and the page, corrected both, ran the test again: passed | 42 s |
| TC-50 on 4.3.2, which fails because of a real bug | Said it is an app bug, described it correctly, and marked the test `test.fixme()` | 22 s |

The diffs are in `docs/ai/`. The second one is the interesting case. The Healer did not fake a pass. But a
`fixme` test is skipped everywhere, so on 4.3.3 it would not confirm the fix, and nobody would notice if the bug
came back. We use `test.fail()` on 4.3.2 only, so the test keeps working. That choice needs a person who knows
why the test exists.
