import { expect, test } from '../../src/fixtures/test'

/** Situations that are hard to cause on a healthy server, created by answering requests ourselves. */
test.describe('Mocked network', { tag: '@regression' }, () => {
  test('TC-41 the dashboard with no trips', async ({ page, dashboard }) => {
    await page.route('**/api/trips?**', route => route.fulfill({ json: { trips: [] } }))
    await page.route('**/api/trips', route => route.fulfill({ json: { trips: [] } }))
    await dashboard.goto()
    await expect(dashboard.newTripCard).toBeVisible()
    await expect(page.locator('.hero-title')).toHaveCount(0)
  })

  test('TC-42 a server error shows a message and a retry', async ({ page, dashboard, trip }) => {
    let broken = true
    await page.route(/\/api\/trips(\?.*)?$/, route =>
      broken ? route.fulfill({ status: 500, json: { error: 'Database is locked' } }) : route.continue(),
    )
    await page.goto('/dashboard')
    const retry = page.locator('.dash-error-retry')
    await expect(retry).toBeVisible()
    broken = false
    await retry.click()
    await expect(dashboard.card(trip.title)).toBeVisible()
  })

  test('TC-43 a changed answer: one real response, edited on the way', async ({ page, dashboard, trip }) => {
    await page.route(/\/api\/trips(\?.*)?$/, async route => {
      const response = await route.fetch()
      const json = await response.json()
      for (const t of json.trips) if (t.id === trip.id) t.title = 'Renamed on the way'
      await route.fulfill({ response, json })
    })
    await dashboard.goto()
    await expect(dashboard.card('Renamed on the way')).toBeVisible()
  })

  test('TC-44 a slow server does not lose the expense', async ({ page, costs, trip }) => {
    await costs.goto(trip.id)
    await page.route('**/budget', async route => {
      if (route.request().method() === 'POST') await new Promise(done => setTimeout(done, 2000))
      await route.continue()
    })
    await costs.addExpense({ name: 'Slow lunch', amount: '12' })
    await expect(costs.expense('Slow lunch')).toBeVisible()
  })
})
