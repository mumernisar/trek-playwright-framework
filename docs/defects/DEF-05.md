# DEF-05: A place can be saved at latitude 999

| | |
|---|---|
| Origin | Found by us on 24 December 2026. Not reported upstream yet |
| Found in | TREK 4.3.2 |
| Status in 4.3.3 | Still open |
| Severity | Medium |
| Priority | Medium |
| Environment | Docker image `mauriceboe/trek`, macOS 27.2, Google Chrome and WebKit, Playwright 1.66.1 |
| Test case | TC-54 |
| Requirement | REQ-20 |

## Preconditions

Any trip, on the Plan tab.

## Steps

1. Click Add Place/Activity.
2. Enter the name Nowhere, latitude 999, longitude 999.
3. Click Add.

## Expected

The form or the server refuses the place. Latitude ends at 90 and longitude at 180.

## Actual

"Place added". The pin sits off the edge of the world map.

## Cause

Neither the form nor the API checks the range. Suggested fix: limit both numbers in the API's request schema.

## Evidence

| 4.3.2 | 4.3.3 |
|---|---|
| ![4.3.2](../evidence/DEF-05-old.png) | ![4.3.3](../evidence/DEF-05-new.png) |

## See it yourself

```bash
TREK=old SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-54   # fails
TREK=new SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-54   # fails too: still open
```
