# DEF-02: Any loading error on a share page says "Link expired"

| | |
|---|---|
| Origin | Reproduced. Already reported upstream: [#2505](https://github.com/liketrek/TREK/issues/2505) |
| Found in | TREK 4.3.2 |
| Status in 4.3.3 | Fixed. The test passes |
| Severity | Medium |
| Priority | Medium |
| Environment | Docker image `mauriceboe/trek`, macOS 27.2, Google Chrome and WebKit, Playwright 1.66.1 |
| Test case | TC-51 |
| Requirement | REQ-17 |

## Preconditions

The server answers a share link request with status 500 (mocked).

## Steps

1. Open any share link.

## Expected

A message that loading failed, with a way to try again.

## Actual

"Link expired or invalid". Visitors would ask the owner for a new link they do not need.

## Cause

The page has one error state for every kind of failure. 4.3.3 tells them apart.

## Evidence

| 4.3.2 | 4.3.3 |
|---|---|
| ![4.3.2](../evidence/DEF-02-old.png) | ![4.3.3](../evidence/DEF-02-new.png) |

## See it yourself

```bash
TREK=old SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-51   # fails
TREK=new SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-51   # passes
```
