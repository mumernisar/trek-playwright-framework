import { expect, test } from '../../src/fixtures/test'

// FIXME: real app bug. An expense entered as 12,345.67 USD is displayed as $12,346.04.
// The amount appears to be round-tripped through the rounded exchange rates
// (USD -> EUR -> USD), so the displayed value drifts from what was entered.
test.fixme('an expense shows the amount that was entered @ai', async ({ page, api, costs, trip }) => {
  await page.route('https://api.frankfurter.dev/**', route => {
    const base = new URL(route.request().url()).searchParams.get('base')
    return route.fulfill({
      json: base === 'EUR' ? [{ quote: 'USD', rate: 1.1551 }] : [{ quote: 'EUR', rate: 0.8657 }],
      headers: { 'access-control-allow-origin': '*' },
    })
  })
  await api.addExpense(trip.id, { name: 'Villa', total_price: 12345.67, currency: 'USD', exchange_rate: 1.1551 })
  await costs.goto(trip.id)
  await expect(costs.expense('Villa')).toContainText('$12,345.67')
})
