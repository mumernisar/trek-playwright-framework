import { expect, test } from '../../src/fixtures/test'

test.describe('Trip planner', { tag: '@regression' }, () => {
  test.beforeEach(async ({ api, trip, planner }) => {
    await api.addPlace(trip.id, { name: 'Baltit Fort', lat: 36.3257, lng: 74.6693 })
    await api.addPlace(trip.id, { name: 'Attabad Lake', lat: 36.3367, lng: 74.8678 })
    await planner.goto(trip.id)
  })

  test('TC-13 add a place with coordinates', { tag: '@smoke' }, async ({ planner }) => {
    await planner.addPlace('Passu Cones', 36.4731, 74.9006)
    await expect(planner.place('Passu Cones')).toBeVisible()
    await expect(planner.pins).toHaveCount(3)
  })

  test('TC-14 searching filters the place list', async ({ planner }) => {
    await planner.searchPlaces.pressSequentially('attabad')
    await expect(planner.place('Attabad Lake')).toBeVisible()
    await expect(planner.place('Baltit Fort')).toBeHidden()
    await planner.searchPlaces.clear()
    await expect(planner.place('Baltit Fort')).toBeVisible()
  })

  test('TC-15 drag a place onto a day', async ({ page, planner, trip, api }) => {
    const saved = page.waitForResponse(r => r.url().includes('/assignments') && r.request().method() === 'POST')
    await planner.place('Baltit Fort').dragTo(planner.day(1))
    expect((await saved).ok()).toBeTruthy()
    // The dashboard-independent proof: the server now has the place on day 1.
    await expect
      .poll(async () => {
        const { days } = await (await api.request.get(`/api/trips/${trip.id}/days`)).json()
        return days[0].assignments.length
      })
      .toBe(1)
  })

  test('TC-16 clicking a pin opens the place', async ({ page, planner }) => {
    await expect(planner.pins).toHaveCount(2)
    await planner.pins.first().click()
    await expect(page.getByRole('radiogroup', { name: 'Your rating' })).toBeVisible()
  })
})
