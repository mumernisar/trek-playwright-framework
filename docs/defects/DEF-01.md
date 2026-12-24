# DEF-01: Expense shows a different amount than was entered

| | |
|---|---|
| Origin | Reproduced. Already reported upstream: [#2525](https://github.com/liketrek/TREK/issues/2525) |
| Found in | TREK 4.3.2 |
| Status in 4.3.3 | Fixed. The test passes |
| Severity | High |
| Priority | High |
| Environment | Docker image `mauriceboe/trek`, macOS 27.2, Google Chrome and WebKit, Playwright 1.66.1 |
| Test case | TC-50 |
| Requirement | REQ-13 |

## Preconditions

A trip in EUR. Display currency USD. Exchange rates fixed at EUR to USD 1.1551 and USD to EUR 0.8657.

## Steps

1. Add an expense "Villa" of 12,345.67 USD.
2. Open the Costs tab.

## Expected

$12,345.67, as entered.

## Actual

$12,346.04. The total and the balances use the wrong amount too.

## Cause

4.3.2 converts the dollars to euros at the rate saved with the expense, then back to dollars at today's rate. The two rates are rounded, so they are never exact opposites and the amount drifts. 4.3.3 converts back with the same rate.

## Evidence

| 4.3.2 | 4.3.3 |
|---|---|
| ![4.3.2](../evidence/DEF-01-old.png) | ![4.3.3](../evidence/DEF-01-new.png) |

## See it yourself

```bash
TREK=old SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-50   # fails
TREK=new SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-50   # passes
```
