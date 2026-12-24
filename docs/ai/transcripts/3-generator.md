# 3-generator

- `Read` {"file_path": "./specs/todo-list.plan.md"}
- `Read` {"file_path": "./tests/seed.spec.ts"}
Starting with scenario 1.1 (AI-01).

- `generator_setup_page` {"plan": "1.1 Add a task with all fields: open trip Lists > To-Do; verify empty state; click Add new task; verify Create task disabled; fill Book hotel, description, P1, due date; create; verify; add second task name onl
The seed already ends on the To-Do tab.

- `browser_snapshot` {}
- `browser_verify_text_visible` {"text": "No tasks yet. Add a task to get started!", "intent": "Verify empty state"}
- `browser_verify_text_visible` {"text": "0 / 0 completed", "intent": "Verify progress"}
- `browser_click` {"target": "e102", "intent": "Click Add new task"}
- `browser_snapshot` {"target": "dialog"}
- `Read` {"file_path": "./.playwright-mcp/page-2026-12-24T06-50-54-696Z.yml"}
Dialog is open and Create task is disabled. Fill the form.

- `browser_verify_element_visible` {"role": "button", "accessibleName": "Create task", "intent": "Dialog open with create button"}
- `browser_type` {"target": "e188", "text": "Book hotel", "intent": "Enter task name"}
- `browser_type` {"target": "e191", "text": "Near Karimabad", "intent": "Enter description"}
- `browser_click` {"target": "e207", "intent": "Select P1"}
- `browser_click` {"target": "e224", "intent": "Enter date manually"}
- `Grep` {"pattern": "Due date|textbox|Create task|spinbutton|combobox", "path": "./.playwright-mcp/page-2026-12-24T06-51-02-998Z.yml", "output_mode": "content"}
- `browser_type` {"target": "e240", "text": "2027-01-15", "intent": "Enter due date"}
- `browser_click` {"target": "e239", "intent": "Click Create task"}
- `Read` {"file_path": "./.playwright-mcp/page-2026-12-24T06-51-09-713Z.yml", "offset": 27}
- `browser_click` {"target": "e270", "intent": "Close task detail panel"}
Task 1 is created, and I just closed the detail panel that opened. Next I'll add the second task with only a name.

- `browser_click` {"target": "e102", "intent": "Click Add new task"}
- `browser_type` {"target": "getByRole('textbox', { name: 'Task name' })", "text": "Pack bags", "intent": "Enter second task name"}
- `browser_click` {"target": "getByRole('button', { name: 'Create task' })", "intent": "Create second task"}
- `browser_verify_text_visible` {"text": "0 / 2 completed", "intent": "Verify progress shows 2 tasks"}
- `generator_read_log` {}
- `generator_write_test` {"fileName": "tests/ai-generated/add-task.spec.ts", "code": "// spec: specs/todo-list.plan.md\n// seed: tests/seed.spec.ts\n\nimport { test, expect } from '../../src/fixtures/test'\n\ntest.describe('To-Do List', () => {\
AI-01 is written. Next is scenario 1.3 (AI-02).

- `generator_setup_page` {"plan": "1.3 Complete and uncomplete tasks: create tasks A and B; verify 0 / 2; click checkbox of A -> 1 / 2 and 50%; click again -> 0 / 2; complete both -> 2 / 2 and 100%; reload -> persists.", "seedFile": "tests/seed.
- `browser_click` {"target": "getByRole('button', { name: 'Add new task' })", "intent": "Open new task dialog"}
- `browser_type` {"target": "getByRole('textbox', { name: 'Task name' })", "text": "A", "intent": "Enter name A"}
- `browser_click` {"target": "getByRole('button', { name: 'Create task' })", "intent": "Create task A"}
- `Grep` {"pattern": "ref=e\\d+.*\\n?", "path": "./.playwright-mcp/page-2026-12-24T06-51-53-739Z.yml", "output_mode": "content", "-n": true, "head_limit": 120, "of
- `Read` {"file_path": "./.playwright-mcp/page-2026-12-24T06-51-53-739Z.yml", "offset": 52, "limit": 25}
Task A exists and its detail panel is open. I'll close the panel, then add B.

- `browser_click` {"target": "e261", "intent": "Close task detail panel"}
- `browser_click` {"target": "getByRole('button', { name: 'Add new task' })", "intent": "Open new task dialog"}
- `browser_type` {"target": "getByRole('textbox', { name: 'Task name' })", "text": "B", "intent": "Enter name B"}
- `browser_click` {"target": "getByRole('button', { name: 'Create task' })", "intent": "Create task B"}
- `Read` {"file_path": "./.playwright-mcp/page-2026-12-24T06-52-07-851Z.yml", "offset": 36, "limit": 32}
- `browser_click` {"target": "e405", "intent": "Close task detail panel"}
- `browser_verify_text_visible` {"text": "0 / 2 completed", "intent": "Verify progress 0 / 2"}
Both tasks exist and show 0 / 2. Now I'll complete task A through its checkbox.

- `browser_click` {"target": "getByRole('button', { name: 'A', exact: true }).getByRole('button')", "intent": "Click checkbox of task A"}
- `browser_verify_text_visible` {"text": "1 / 2 completed", "intent": "Verify 1 / 2"}
- `browser_verify_text_visible` {"text": "50%", "intent": "Verify 50%"}
- `browser_click` {"target": "getByRole('button', { name: 'A', exact: true }).getByRole('button')", "intent": "Click checkbox of A again"}
- `browser_snapshot` {}
Completed tasks leave the All list and move to Done. I'll uncomplete A from there.

- `browser_click` {"target": "getByRole('button', { name: /^Done/ })", "intent": "Open Done filter"}
- `browser_click` {"target": "getByRole('button', { name: 'A', exact: true }).getByRole('button')", "intent": "Click checkbox of A again to uncomplete"}
- `browser_verify_text_visible` {"text": "0 / 2 completed", "intent": "Verify 0 / 2 after uncompleting"}
- `browser_click` {"target": "getByRole('button', { name: /^All/ })", "intent": "Return to All filter"}
Now I'll complete both tasks, one after the other.

- `browser_click` {"target": "getByRole('button', { name: 'A', exact: true }).getByRole('button')", "intent": "Complete A"}
- `browser_click` {"target": "getByRole('button', { name: 'B', exact: true }).getByRole('button')", "intent": "Complete B"}
- `browser_verify_text_visible` {"text": "2 / 2 completed", "intent": "Verify 2 / 2"}
- `browser_verify_text_visible` {"text": "100%", "intent": "Verify 100%"}
- `browser_navigate` {"url": "http://localhost:3003/trips/117", "intent": "Reload the page"}
- `browser_snapshot` {"depth": 4}
- `browser_wait_for` {"text": "completed", "intent": "Wait for the To-Do progress to load"}
- `browser_verify_text_visible` {"text": "2 / 2 completed", "intent": "Completion persists after reload"}
- `generator_read_log` {}
The log for 1.3 is read, so I'm writing AI-02 now.

- `generator_write_test` {"fileName": "tests/ai-generated/complete-task.spec.ts", "code": "// spec: specs/todo-list.plan.md\n// seed: tests/seed.spec.ts\n\nimport { test, expect } from '../../src/fixtures/test'\n\ntest.describe('To-Do List', () 
Next is scenario 1.5 (AI-03).

- `generator_setup_page` {"plan": "1.5 Prioritise and sort tasks: create Low (P3, due in 10 days), High (P1, 5 days), Mid (P2, 1 day), None (no priority); sort by Priority -> High, Mid, Low, None; sort by Due date -> Mid, High, Low, None; edit L
- `browser_click` {"target": "getByRole('button', { name: 'Add new task' })", "intent": "Open new task dialog"}
- `browser_type` {"target": "getByRole('textbox', { name: 'Task name' })", "text": "Low", "intent": "Enter name Low"}
- `browser_click` {"target": "getByRole('button', { name: 'P3' })", "intent": "Select P3"}
- `browser_click` {"target": "getByRole('button', { name: 'Enter date manually' })", "intent": "Enter date manually"}
- `browser_type` {"target": "getByRole('textbox', { name: 'Enter date manually' })", "text": "2027-01-03", "intent": "Enter due date in 10 days"}
- `browser_click` {"target": "getByRole('button', { name: 'Create task' })", "intent": "Create Low"}
- `browser_click` {"target": "getByRole('button').filter({ hasText: /^$/ }).nth(3)", "intent": "Close task detail panel"}
- `browser_click` {"target": "getByRole('button', { name: 'Add new task' })", "intent": "Open new task dialog"}
Low (P3) is created. Now I'm creating High (P1, due Dec 29).

- `browser_type` {"target": "getByRole('textbox', { name: 'Task name' })", "text": "High", "intent": "Enter name High"}
- `browser_click` {"target": "getByRole('button', { name: 'P1' })", "intent": "Select P1"}
- `browser_click` {"target": "getByRole('button', { name: 'Enter date manually' })", "intent": "Enter date manually"}
- `browser_type` {"target": "getByRole('textbox', { name: 'Enter date manually' })", "text": "2026-12-29", "intent": "Enter due date in 5 days"}
- `browser_click` {"target": "getByRole('button', { name: 'Create task' })", "intent": "Create High"}
- `browser_click` {"target": "getByRole('button').filter({ hasText: /^$/ }).nth(4)", "intent": "Close task detail panel"}
- `browser_click` {"target": "getByRole('button', { name: 'Add new task' })", "intent": "Open new task dialog"}
- `browser_type` {"target": "getByRole('textbox', { name: 'Task name' })", "text": "Mid", "intent": "Enter name Mid"}
- `browser_click` {"target": "getByRole('button', { name: 'P2' })", "intent": "Select P2"}
- `browser_click` {"target": "getByRole('button', { name: 'Enter date manually' })", "intent": "Enter date manually"}
- `browser_type` {"target": "getByRole('textbox', { name: 'Enter date manually' })", "text": "2026-12-25", "intent": "Enter due date in 1 day"}
Mid (P2, due Dec 25) is filled in. I'll create it, then add None.

- `browser_click` {"target": "getByRole('button', { name: 'Create task' })", "intent": "Create Mid"}
- `browser_click` {"target": "getByRole('button').filter({ hasText: /^$/ }).nth(5)", "intent": "Close task detail panel"}
- `browser_click` {"target": "getByRole('button', { name: 'Add new task' })", "intent": "Open new task dialog"}
- `browser_type` {"target": "getByRole('textbox', { name: 'Task name' })", "text": "None", "intent": "Enter name None"}
- `browser_click` {"target": "getByRole('button', { name: 'Create task' })", "intent": "Create None"}
- `browser_click` {"target": "getByRole('button').filter({ hasText: /^$/ }).nth(6)", "intent": "Close task detail panel"}
- `browser_snapshot` {"target": "getByRole('heading', { name: 'All', level: 2 }).locator('..').locator('..')"}
All four tasks exist. Next I'll check the task rows and their priority badges.

- `browser_snapshot` {}
- `browser_click` {"target": "getByRole('button', { name: 'Priority', exact: true })", "intent": "Sort by Priority"}
- `Grep` {"pattern": "button \"(Low|High|Mid|None)\\b.*", "path": "./.playwright-mcp/page-2026-12-24T06-54-01-991Z.yml", "output_mode": "content"}
Priority sort gives High, Mid, Low, None. Now I'll sort by due date.

- `browser_click` {"target": "getByRole('button', { name: 'Due date', exact: true })", "intent": "Sort by Due date"}
- `Grep` {"pattern": "button \"(Low|High|Mid|None)\\b.*", "path": "./.playwright-mcp/page-2026-12-24T06-54-06-844Z.yml", "output_mode": "content"}
Due date sort gives Mid, High, Low, None. Now I'll edit Low and change it to P1.

- `browser_click` {"target": "getByRole('button', { name: /^Low P3/ })", "intent": "Open Low task to edit"}
- `browser_click` {"target": "getByRole('button', { name: 'P1' })", "intent": "Change priority to P1"}
- `browser_click` {"target": "getByRole('button', { name: 'P1', exact: true })", "intent": "Change priority to P1"}
- `browser_click` {"target": "getByRole('button', { name: 'Save changes' })", "intent": "Save changes"}
- `browser_click` {"target": "getByRole('button', { name: 'Priority', exact: true })", "intent": "Sort by Priority again"}
- `Grep` {"pattern": "button \"(Low|High|Mid|None)\\b.*", "path": "./.playwright-mcp/page-2026-12-24T06-54-20-946Z.yml", "output_mode": "content"}
Low now shows P1 and sorts ahead of Mid. I'll read the log and write AI-03.

- `generator_read_log` {}
- `generator_write_test` {"fileName": "tests/ai-generated/priority-sort.spec.ts", "code": "// spec: specs/todo-list.plan.md\n// seed: tests/seed.spec.ts\n\nimport { test, expect } from '../../src/fixtures/test'\n\nfunction isoDateInDays(days: nu
AI-03 is written. Last is scenario 1.6 (AI-04).

- `generator_setup_page` {"plan": "1.6 Delete tasks: create Keep and Remove; counter 2; open Remove and delete (check for confirmation; cancel then confirm if present); counters show 1 and Keep remains; delete Keep and reload; empty state persis
- `browser_click` {"target": "getByRole('button', { name: 'Add new task' })", "intent": "Open new task dialog"}
- `browser_type` {"target": "getByRole('textbox', { name: 'Task name' })", "text": "Keep", "intent": "Enter name Keep"}
- `browser_click` {"target": "getByRole('button', { name: 'Create task' })", "intent": "Create Keep"}
- `browser_click` {"target": "getByRole('button').filter({ hasText: /^$/ }).nth(3)", "intent": "Close task detail panel"}
- `browser_click` {"target": "getByRole('button', { name: 'Add new task' })", "intent": "Open new task dialog"}
- `browser_type` {"target": "getByRole('textbox', { name: 'Task name' })", "text": "Remove", "intent": "Enter name Remove"}
Keep is created. Now I'll create Remove, then try deleting it.

- `browser_click` {"target": "getByRole('button', { name: 'Create task' })", "intent": "Create Remove"}
- `browser_verify_text_visible` {"text": "0 / 2 completed", "intent": "Verify two tasks exist"}
- `browser_click` {"target": "getByRole('button', { name: 'Delete' })", "intent": "Click Delete in Remove's details"}
- `browser_snapshot` {}
Delete had no confirmation, and the counters now show 1. Now I'll delete Keep.

- `browser_click` {"target": "getByRole('button', { name: 'Keep', exact: true })", "intent": "Open Keep task"}
- `browser_click` {"target": "getByRole('button', { name: 'Delete' })", "intent": "Delete Keep"}
- `browser_verify_text_visible` {"text": "No tasks yet. Add a task to get started!", "intent": "Empty state returns"}
- `browser_navigate` {"url": "http://localhost:3003/trips/119", "intent": "Reload the page"}
- `browser_verify_text_visible` {"text": "No tasks yet. Add a task to get started!", "intent": "Deletion persists after reload"}
The page may still be loading after the reload, so I'll wait for the To-Do content.

- `browser_wait_for` {"text": "No tasks yet. Add a task to get started!", "intent": "Wait for empty state after reload"}
- `generator_read_log` {}
- `generator_write_test` {"fileName": "tests/ai-generated/delete-task.spec.ts", "code": "// spec: specs/todo-list.plan.md\n// seed: tests/seed.spec.ts\n\nimport { test, expect } from '../../src/fixtures/test'\n\ntest.describe('To-Do List', () =>
I generated all four tests, but I haven't run any of them as Playwright specs. I only walked each scenario through the browser by hand, and I wrote each test from that run's log.

The files are in `tests/ai-generated/`. Each one has a single test, imports `test` and `expect` from `../../src/fixtures/test`, and uses the seed's Lists → To-Do setup.

| File | Title | Scenario |
|---|---|---|
| `add-task.spec.ts` | AI-01 Add a task with all fields @ai | 1.1 |
| `complete-task.spec.ts` | AI-02 Complete and uncomplete tasks @ai | 1.3 |
| `priority-sort.spec.ts` | AI-03 Prioritise and sort tasks @ai | 1.5 |
| `delete-task.spec.ts` | AI-04 Delete tasks @ai | 1.6 |

The app behaved differently from the plan in a few places, and the tests follow what I saw:
- **Completed tasks leave the All list.** They show up under Done, so AI-02 opens Done to uncomplete task A and then returns to All.
- **Deleting needs no confirmation.** In AI-04 the task is removed as soon as you click Delete, so the cancel-then-confirm step is skipped.
- **Creating a task opens its detail panel.** The tests close it before adding the next task. They also use that panel's Delete button, and AI-03 uses its "Save changes" button.
- **P1 ties keep a fixed order.** After AI-03 changes Low to P1, Low and High are both P1. Low showed first, so the test accepts either order for those two.
- **Dates are computed at run time.** AI-03 builds its due dates from today's date, so it doesn't depend on a fixed day.

The panel-closing step uses a fragile locator: `getByRole('button').filter({ hasText: /^$/ }).nth(n)`. It depends on how many icon-only buttons are on the page, so a UI change could break it. I'd replace it with a proper close-button locator or a keyboard shortcut if you have one.

---
302 seconds, 117 turns
