# DEF-06: Packing tick boxes have no name for screen readers

| | |
|---|---|
| Origin | Found by us on 24 December 2026. Not reported upstream yet |
| Found in | TREK 4.3.2 |
| Status in 4.3.3 | Still open |
| Severity | Medium |
| Priority | Medium |
| Environment | Docker image `mauriceboe/trek`, macOS 27.2, Google Chrome and WebKit, Playwright 1.66.1 |
| Test case | TC-55 |
| Requirement | REQ-24 |

## Preconditions

A packing list with one item.

## Steps

1. Move to the tick box with a screen reader, or read its accessible name.

## Expected

Something like "Passport, tick box, not ticked".

## Actual

Only "button". The name and the state are missing. The To-Do list has the same problem.

## Cause

The tick box is a button with two icons and no label. Suggested fix: role="checkbox", aria-checked and aria-label. Related: upstream issue #2604 lists unnamed icon buttons in general, but not this tick box.

## Evidence

| 4.3.2 | 4.3.3 |
|---|---|
| ![4.3.2](../evidence/DEF-06-old.png) | ![4.3.3](../evidence/DEF-06-new.png) |

## See it yourself

```bash
TREK=old SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-55   # fails
TREK=new SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-55   # fails too: still open
```
