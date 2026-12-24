# DEF-04: Expense without an exchange rate is counted 1:1

| | |
|---|---|
| Origin | Reproduced. Already reported upstream: [#2529](https://github.com/liketrek/TREK/pull/2529) |
| Found in | TREK 4.3.2 |
| Status in 4.3.3 | Fixed. The test passes |
| Severity | High |
| Priority | High |
| Environment | Docker image `mauriceboe/trek`, macOS 27.2, Google Chrome and WebKit, Playwright 1.66.1 |
| Test case | TC-53 |
| Requirement | REQ-14 |

## Preconditions

A EUR trip with two travellers. The server cannot reach the exchange-rate service (blocked in docker-compose.yml).

## Steps

1. Add an expense "Pho for two" of 1,000,000 VND, split equally.
2. Read the balances.

## Expected

No balance until a rate is known.

## Actual

The second traveller owes 500,000 in the trip currency. The real share is about 20 dollars.

## Cause

Without a rate, 4.3.2 uses the number as if it were already in euros. 4.3.3 leaves the expense out until it has a rate.

## Evidence

| 4.3.2 | 4.3.3 |
|---|---|
| ![4.3.2](../evidence/DEF-04-old.png) | ![4.3.3](../evidence/DEF-04-new.png) |

## See it yourself

```bash
TREK=old SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-53   # fails
TREK=new SHOW_BUGS=1 npx playwright test --project=chrome --reporter=list -g TC-53   # passes
```
