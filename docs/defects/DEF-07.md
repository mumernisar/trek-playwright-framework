# DEF-07: The API accepts a currency that does not exist

| | |
|---|---|
| Origin | Found by us on 24 December 2026. Not reported upstream yet |
| Found in | TREK 4.3.2 |
| Status in 4.3.3 | Still open |
| Severity | Low |
| Priority | Low |
| Environment | Docker image `mauriceboe/trek`, macOS 27.2, Google Chrome and WebKit, Playwright 1.66.1 |
| Test case | TC-56 |
| Requirement | REQ-20 |

## Preconditions

A signed-in user. API only: the form offers a fixed list of currencies.

## Steps

1. POST /api/trips with the title "Bad currency" and the currency "NOPE".

## Expected

400 Bad Request.

## Actual

201 Created, with the currency "NOPE".

## Cause

The API stores the text without checking it against a list of currencies.

## Evidence

The response is in the HTML report, under TC-56.

## See it yourself

```bash
TREK=old SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-56   # fails
TREK=new SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-56   # fails too: still open
```
