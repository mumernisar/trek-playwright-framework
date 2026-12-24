# DEF-03: Map pins stop working after the map is dragged

| | |
|---|---|
| Origin | Reproduced. Already reported upstream: [#2504](https://github.com/liketrek/TREK/issues/2504) |
| Found in | TREK 4.3.2 |
| Status in 4.3.3 | Fixed. The test passes |
| Severity | High |
| Priority | High |
| Environment | Docker image `mauriceboe/trek`, macOS 27.2, Google Chrome and WebKit, Playwright 1.66.1 |
| Test case | TC-52 |
| Requirement | REQ-10 |

## Preconditions

A trip with one place, on the Plan tab.

## Steps

1. Drag the map sideways.
2. Click the pin.

## Expected

The place details open.

## Actual

Nothing happens, for this and every later click on a pin.

## Cause

Pins stop the "mouse down" event from reaching the map. The map library then still believes the last drag is going on and ignores the click. 4.3.3 clears that state when a pin is pressed.

## Evidence

| 4.3.2 | 4.3.3 |
|---|---|
| ![4.3.2](../evidence/DEF-03-old.png) | ![4.3.3](../evidence/DEF-03-new.png) |

## See it yourself

```bash
TREK=old SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-52   # fails
TREK=new SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-52   # passes
```
