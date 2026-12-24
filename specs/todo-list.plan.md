# Trip To-Do List Test Plan

## Application Overview

Covers the To-Do list on a trip's Lists tab (/trips/:id → Lists → To-Do). UI: "Add new task" button; sidebar filters All / My Tasks / Overdue / Done; Sort by Priority / Due date; progress indicator ("0 / 0 completed"); "Add list" for custom lists. New task dialog: Task name (required; "Create task" disabled while empty), Description, List, Priority (None/P1/P2/P3), Due date (picker or manual), Assigned to. Empty state: "No tasks yet. Add a task to get started!". All scenarios assume a fresh trip with no tasks, signed in as admin.

## Test Scenarios

### 1. To-Do List

**Seed:** `tests/seed.spec.ts`

#### 1.1. Add a task with all fields

**File:** `tests/todo/add-task.spec.ts`

**Steps:**
  1. Open the trip, click Lists, then the To-Do tab
    - expect: Empty state 'No tasks yet. Add a task to get started!' shows
    - expect: Counter shows 0 and progress shows 0 / 0 completed
  2. Click 'Add new task'
    - expect: 'New task' dialog opens
    - expect: 'Create task' is disabled
  3. Enter name 'Book hotel', description 'Near Karimabad', select priority P1, set a due date, then click 'Create task'
    - expect: Dialog closes
    - expect: Task appears in the All list with name, P1 priority and due date
    - expect: To-Do tab badge and All counter show 1; progress 0 / 1 completed
  4. Add a second task with only a name and no priority
    - expect: Second task appears with no priority badge; counters show 2

#### 1.2. Task name validation

**File:** `tests/todo/validation.spec.ts`

**Steps:**
  1. Open New task dialog and leave Task name empty
    - expect: 'Create task' stays disabled
  2. Type only spaces in Task name
    - expect: 'Create task' remains disabled or submission is rejected; no blank task created
  3. Enter a very long name (300+ chars) and create
    - expect: Either accepted and displayed without breaking layout, or a clear validation message appears
  4. Enter '<script>alert(1)</script>' as name and create
    - expect: Text is rendered literally, no script executes
  5. Click the dialog close (X) button after typing a name
    - expect: Dialog closes and no task is created

#### 1.3. Complete and uncomplete tasks

**File:** `tests/todo/complete-task.spec.ts`

**Steps:**
  1. Create tasks 'A' and 'B'
    - expect: Both listed, progress 0 / 2 completed
  2. Click the checkbox of task 'A'
    - expect: 'A' shows completed styling
    - expect: Progress updates to 1 / 2 and 50%
  3. Click the checkbox of 'A' again
    - expect: 'A' returns to active; progress 0 / 2
  4. Complete both tasks
    - expect: Progress shows 2 / 2 completed and 100%
  5. Reload the page
    - expect: Completion state persists

#### 1.4. Filter tasks (All, My Tasks, Overdue, Done)

**File:** `tests/todo/filter-tasks.spec.ts`

**Steps:**
  1. Create task 'Past' with a past due date, 'Future' with a future due date, and 'Mine' assigned to admin; complete 'Future'
    - expect: All shows 3 tasks
  2. Click 'Done'
    - expect: Only 'Future' is shown; heading reads Done with count 1
  3. Click 'Overdue'
    - expect: Only 'Past' (incomplete, past due) is shown
  4. Click 'My Tasks'
    - expect: Only tasks assigned to admin ('Mine') are shown
  5. Click a filter with no matching tasks (e.g. Overdue after deleting/completing 'Past')
    - expect: An empty state is shown without errors
  6. Click 'All'
    - expect: All tasks are shown again

#### 1.5. Prioritise and sort tasks

**File:** `tests/todo/priority-sort.spec.ts`

**Steps:**
  1. Create tasks 'Low' (P3, due in 10 days), 'High' (P1, due in 5 days), 'Mid' (P2, due in 1 day), 'None' (no priority)
    - expect: All four appear with correct priority indicators
  2. Click Sort by 'Priority'
    - expect: Order is High (P1), Mid (P2), Low (P3), None
  3. Click Sort by 'Due date'
    - expect: Order is Mid, High, Low by earliest due date; undated task last
  4. Edit 'Low' and change priority to P1
    - expect: Priority badge updates; Priority sort reorders accordingly

#### 1.6. Delete tasks

**File:** `tests/todo/delete-task.spec.ts`

**Steps:**
  1. Create tasks 'Keep' and 'Remove'
    - expect: Counter shows 2
  2. Open 'Remove' and use its delete action (hover or open task details)
    - expect: Task is removed, or a confirmation appears first
  3. If a confirmation appears, cancel first, then confirm on retry
    - expect: Cancel keeps the task; confirm removes it
  4. Check counters and progress
    - expect: List badge and All counter show 1; 'Keep' remains
  5. Delete 'Keep' and reload the page
    - expect: Empty state returns; deletion persists after reload
