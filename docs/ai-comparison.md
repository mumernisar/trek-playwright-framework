# Coded and agent-generated tests

Same feature (the To-Do list), same computer. The Generator agent wrote AI-01 and AI-02 from the Planner's plan.
TC-57 and TC-58 were coded directly, with a page object like the rest of the framework.

**Please note:** Claude Code helped to write TC-57 and TC-58 too. So this table compares two ways of working,
an agent that explores and generates against code designed around a page object. It does not measure a person
against an AI.

| | Generated: AI-01 and AI-02 | Coded: TC-57 and TC-58 |
|---|---|---|
| Time to write | 302 s for all four AI tests, 117 agent turns (plus 29 s for the plan) | not measured |
| Lines of code | 41 and 46 | 21 for both, plus a 40-line page object |
| Assertions | 9 and 9 | 3 and 2 |
| Locators by position (`nth`) | 3 | 0 |
| Uses page objects | No | Yes |
| Passed out of 10 repeats | 10 and 10 | 10 and 10 |
| Edits needed before it passed | 0 | 0 |
| New bugs found | 0 | 0 |

The generated tests check more: the disabled button, the date, and unticking a task. The coded tests are shorter and
easier to repair, because every locator is in `src/pages/TodoPage.ts`. The best result is a mix: take the test ideas
from the agent, then move the locators into a page object.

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
