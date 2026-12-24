import { evidence } from '../../src/fixtures/evidence'
import { knownBug } from '../../src/fixtures/knownBug'
import { expect, SharedTripPage, test } from '../../src/fixtures/test'

/** Each test fails on 4.3.2, where the bug lives, and passes on 4.3.3, where it is fixed. */
test.describe('Defects in 4.3.2, fixed in 4.3.3', { tag: ['@defect', '@regression'] }, () => {
  test('TC-50 an expense shows the amount that was entered', async ({ page, api, costs, trip }) => {
    // Real quotes are rounded, so EUR>USD and USD>EUR are never exact opposites. That is what 4.3.2 trips over.
    await page.route('https://api.frankfurter.dev/**', route => {
      const base = new URL(route.request().url()).searchParams.get('base')
      return route.fulfill({
        json: base === 'EUR' ? [{ quote: 'USD', rate: 1.1551 }] : [{ quote: 'EUR', rate: 0.8657 }],
        headers: { 'access-control-allow-origin': '*' },
      })
    })
    await api.addExpense(trip.id, { name: 'Villa', total_price: 12345.67, currency: 'USD', exchange_rate: 1.1551 })
    await costs.goto(trip.id)
    await expect(costs.expense('Villa')).toBeVisible()
    await evidence(page, 'DEF-01', costs.expense('Villa'))
    knownBug('issues/2525')
    await expect(costs.expense('Villa')).toContainText('$12,345.67')
  })

  test('TC-51 a server error is not reported as an expired link', async ({ visitorContext }) => {
    const page = await visitorContext.newPage()
    await page.route('**/api/shared/**', route => route.fulfill({ status: 500, json: { error: 'Internal server error' } }))
    const shared = new SharedTripPage(page)
    await shared.goto('any-token')
    await expect(page.getByRole('heading')).toBeVisible() // some error page is shown
    await evidence(page, 'DEF-02', page.getByRole('heading'))
    knownBug('issues/2505')
    await expect(shared.expired).toBeHidden()
    await expect(shared.retry).toBeVisible()
  })

  test('TC-52 map pins still open after the map was dragged', async ({ page, api, planner, trip }) => {
    await api.addPlace(trip.id, { name: 'Baltit Fort', lat: 36.3257, lng: 74.6693 })
    await planner.goto(trip.id)
    await expect(planner.pins).toHaveCount(1)
    await planner.panMap(60, 0)
    await planner.pins.first().click()
    await evidence(page, 'DEF-03', planner.pins)
    knownBug('issues/2504')
    await expect(page.getByRole('radiogroup', { name: 'Your rating' })).toBeVisible()
  })

  test('TC-53 an expense without an exchange rate is not counted 1:1', async ({ page, api, costs, trip }) => {
    // The containers cannot reach the exchange-rate service, so the server has no rate for VND.
    const { guest, me } = await test.step('add a second traveller', async () => {
      const response = await api.request.post(`/api/trips/${trip.id}/members`, { data: { identifier: 'traveller@trek.test' } })
      expect(response.ok(), await response.text()).toBeTruthy()
      return { guest: (await response.json()).member.id as number, me: (await api.me()).id }
    })
    await api.addExpense(trip.id, { name: 'Pho for two', total_price: 1_000_000, currency: 'VND', member_ids: [me, guest] })

    const settlement = await (await api.request.get(`/api/trips/${trip.id}/budget/settlement`)).json()
    await costs.goto(trip.id)
    await expect(costs.expense('Pho for two')).toBeVisible()
    await evidence(page, 'DEF-04', page.locator('.costs-summary'))
    const owed = Math.max(0, ...settlement.balances.map((b: { balance: number }) => Math.abs(b.balance)))
    knownBug('pull/2529')
    expect(owed, 'one million dong must not become a debt of 500,000 euro').toBe(0)
  })
})
