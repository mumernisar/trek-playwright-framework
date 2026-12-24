# 1-mcp

- `ToolSearch` {"query": "select:mcp__playwright__browser_navigate,mcp__playwright__browser_snapshot,mcp__playwright__browser_click,mcp__playwright__browser_type,mcp__playwright__browser_press_key"}
- `browser_navigate` {"url": "http://localhost:3003/dashboard"}
- `browser_snapshot` {}
No trips and no popup. I'll create "MCP trip".

- `browser_click` {"target": "e103"}
- `browser_snapshot` {}
- `browser_type` {"target": "e221", "text": "MCP trip"}
- `browser_click` {"target": "e290"}
- `browser_snapshot` {"depth": 8}
- `browser_click` {"target": "e300"}
- `browser_snapshot` {}
Trip created and open; now going to the Lists tab.

- `browser_click` {"target": "e478"}
- `browser_snapshot` {}
- `browser_click` {"target": "e840"}
- `browser_click` {"target": "e898"}
- `browser_snapshot` {}
- `browser_type` {"target": "e982", "text": "Book jeep"}
- `browser_click` {"target": "e1033"}
Task created; now finding its checkbox to tick it.

- `browser_snapshot` {"target": "e940"}
The checkbox is a nameless button nested inside the task button.

- `browser_click` {"target": "e1045"}
I created the trip "MCP trip" (id 114), added the task "Book jeep" under Lists → To-Do, and ticked it. The tab then showed 1 / 1 completed (100%) and a "Done 1" filter.

The dashboard had no trips and no release popup appeared, so there was nothing to close. I didn't touch any project files. The Playwright MCP wrote its own snapshot and console logs into `.playwright-mcp/`, which is tool output rather than anything I edited.

## Roles and labels

- **Navigation bar:**
  - link "TREK" (the logo image has the same name)
  - links "My Trips", "Vacay", "Atlas"
  - buttons "Dark Mode", "Notifications", "A admin"
- **New trip dialog (heading "Create New Trip"):**
  - textboxes "Search destination photos", "e.g. Summer in Japan" (the Title field, required) and "What is this trip about?"
  - buttons "Add cover image (or drag & drop)", "Search Unsplash", "Start Date", "End Date", "Enter date manually" (twice), "USD ($)", "None", "1 day", "3 days", "9 days", "Custom", "Add member", "Cancel", "Create New Trip"
- **Trip page:**
  - tab buttons "Plan", "Transports", "Bookings" (its inner text is just "Book"), "Lists", "Costs", "Files", "Collab"
  - buttons "Back", "Share", "Show whole trip", "Switch to satellite view", "Export", "Undo", "Add Place/Activity"
  - Map has the region role, named "Map".
- **Lists tab:**
  - heading "Lists"
  - buttons "Packing List 0", "To-Do 0", "Add new task"
- **To-Do panel:**
  - buttons "All", "My Tasks", "Overdue", "Done", "Priority", "Due date", "Add list"
  - heading "All"
- **New task dialog:**
  - textboxes "Task name" and "Description (optional)"
  - buttons "No list", "List name", "None", "P1", "P2", "P3", "Date", "Enter date manually", "Unassigned", "Create task" (disabled until a name is typed)
- **Task row:** a button named "Book jeep".

## Controls with no accessible name

- **Task checkbox:** a plain `button` with no name, nested inside the "Book jeep" button. It's the control that completes the task, and it has no checkbox role or checked state. A button inside a button is also invalid HTML.
- **Close buttons:** the "×" on the Create New Trip dialog, the "New task" dialog and the success toast are all unnamed buttons.
- **Day-header buttons (Day 1 to Day 7):** "Add transport", "Add Note" and "Collapse" are nested inside the day button, and they show no `[cursor=pointer]` in the snapshot.
- **Other nameless or unclear controls:**
  - the dashboard's trip card button, whose name is a long concatenation of its text
  - the "Rate unavailable" and "Refresh rates" controls on the currency widget; I only checked that the refresh button has a name
  - the decorative empty-state `img`s, which are marked `aria-hidden` but still clickable

The browser console showed 6 errors by the end. I didn't investigate them.

---
41 seconds, 20 turns
