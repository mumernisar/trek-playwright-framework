# TREK Playwright framework

One Playwright test suite, run against two releases of [TREK](https://github.com/liketrek/TREK), an open-source
travel planner:

- **4.3.2** has real bugs. Our bug tests fail here.
- **4.3.3** fixes four of them. The same tests pass here.

That difference is the proof that the tests detect the bugs.

![DEF-04 in 4.3.2: a lunch worth $40 creates a debt of $500,000](docs/evidence/DEF-04-old.png)

## Start

You need Node 22, Docker and Google Chrome.

```bash
npm ci
npx playwright install chromium webkit
npm run app:up        # both versions: http://localhost:3002 (4.3.2) and http://localhost:3003 (4.3.3)
npm run test:smoke    # a quick check
npm run test:all      # everything on both versions, then builds site/index.html
```

To look around TREK yourself, sign in as `admin@trek.test` with `Admin-Pass-2026!` after the first test run.
This account exists only inside the containers, whose data is kept in memory.

## Commands

| Command | What it does |
|---|---|
| `npm run demo` | A narrated tour in slow motion |
| `npm run bug:old` / `bug:new` | The same bug test on 4.3.2 (fails) and 4.3.3 (passes) |
| `npm run test:ui` | Playwright's visual test runner |
| `npm run report:old` / `report:new` | The HTML report with videos and traces |
| `npm run dashboard` | Rebuilds `site/index.html` from the last full runs |
| `npm run codegen` | Records clicks into a script |
| `npm run app:reset` | Empty databases |

Run one tag with `npm test -- --grep @smoke`. The tags are `@smoke`, `@regression`, `@api`, `@visual`, `@defect`,
`@manual` and `@ai`.

## Layout

| Folder | Content |
|---|---|
| `src/pages`, `src/components` | Page objects: every locator lives here |
| `src/fixtures` | Ready-made trips, users and page objects for the tests |
| `src/api`, `src/mocks`, `src/data` | API client, mocked services, test data |
| `tests` | The tests, by type |
| `specs`, `.claude/agents` | The Planner's test plan and the Playwright agents |
| `docs` | Test cases, RTM, defect reports, AI comparison, evidence |

## Known bugs and a green pipeline

On 4.3.2 the bug tests are marked with `test.fail()`: Playwright expects them to fail, and reports a problem if they
suddenly pass. `SHOW_BUGS=1` turns that off, so you can watch them fail.

## Credits

TREK is made by Maurice Boe and contributors (AGPL-3.0). We run its published Docker image and copied none of its
code. Four of the defects were first reported by TREK users: see `docs/defects`. How we used AI is described in
`docs/ai-comparison.md` and in the report.
