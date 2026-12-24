# 2-planner

- `planner_setup_page` {"project": "chrome", "seedFile": "tests/seed.spec.ts"}
Already on To-Do. Let me explore the add flow.

- `browser_click` {"target": "e102", "intent": "Open add task form"}
- `browser_snapshot` {}
- `planner_save_plan` {"name": "Trip To-Do List Test Plan", "fileName": "specs/todo-list.plan.md", "overview": "Covers the To-Do list on a trip's Lists tab (/trips/:id \u2192 Lists \u2192 To-Do). UI: \"Add new task\" button; sidebar filters A
I saved the test plan to `specs/todo-list.plan.md`. It has 6 scenarios, all starting from a fresh trip with no tasks, signed in as admin:

1. **Add a task with all fields:** checks the empty state, the disabled "Create task" button, and the counters after adding tasks.
2. **Task name validation:** covers an empty name, a spaces-only name, a very long name, script text, and closing the dialog without saving.
3. **Complete and uncomplete tasks:** checks the progress count and percentage, and that completion persists after a reload.
4. **Filter tasks:** covers All, My Tasks, Overdue and Done, including a filter with no matches.
5. **Prioritise and sort tasks:** checks P1–P3 and no priority, sorting by priority and by due date, and editing a priority.
6. **Delete tasks:** checks removal, the counters, and that deletion persists after a reload.

I only explored the empty state and the "New task" dialog in the browser. I didn't create any tasks, so the plan's expected results for completing, filtering, sorting, editing and deleting are guesses, not observed behaviour. Delete and edit are the least certain, because I didn't see how they're triggered. The plan says "hover or open task details" for delete and doesn't say whether a confirmation appears. Check those expectations when you write the tests.

---
29 seconds, 5 turns
