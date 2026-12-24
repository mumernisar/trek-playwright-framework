import { expect, test } from '../../src/fixtures/test'

test.describe('Trips on the dashboard', { tag: '@regression' }, () => {
  // Trips made through the screen are not covered by the `trip` fixture, so clean them up here.
  const created: number[] = []
  test.beforeEach(async ({ dashboard }) => dashboard.goto())
  test.afterEach(async ({ api }) => {
    for (const id of created.splice(0)) await api.deleteTrip(id)
  })

  test('TC-06 create a trip', { tag: '@smoke' }, async ({ dashboard, uniqueName }) => {
    const title = uniqueName('Skardu Weekend')
    created.push(await dashboard.createTrip(title, 'Two days at Shangrila'))
    await expect(dashboard.tripDialogTitle).toBeHidden()
    await expect(dashboard.card(title)).toBeVisible()
  })

  test('TC-07 a trip needs a title', async ({ dashboard, api }) => {
    const before = (await api.listTrips()).filter(t => !t.title).length
    await dashboard.startNewTrip()
    await dashboard.createButton.click()
    await expect(dashboard.tripDialogTitle).toBeVisible() // the form stays open
    expect((await api.listTrips()).filter(t => !t.title)).toHaveLength(before)
  })

  test('TC-08 rename a trip', async ({ page, dashboard, trip, uniqueName }) => {
    await page.reload()
    const renamed = uniqueName('Naran Kaghan')
    await dashboard.tripAction(trip.title, 'Edit')
    await expect(dashboard.titleInput).toHaveValue(trip.title)
    await dashboard.titleInput.fill(renamed)
    await dashboard.updateButton.click()
    await expect(dashboard.card(renamed)).toBeVisible()
    await expect(dashboard.card(trip.title)).toHaveCount(0)
  })

  test('TC-09 delete asks first, then removes the trip', async ({ page, dashboard, confirmDialog, trip }) => {
    await page.reload()
    await dashboard.tripAction(trip.title, 'Delete')
    await confirmDialog.cancel.click()
    await expect(dashboard.card(trip.title)).toBeVisible()

    await dashboard.tripAction(trip.title, 'Delete')
    await confirmDialog.confirm.click()
    await expect(dashboard.card(trip.title)).toHaveCount(0)
  })

  test('TC-10 an archived trip moves to the Archived filter', async ({ page, dashboard, trip }) => {
    await page.reload()
    await dashboard.tripAction(trip.title, 'Archive')
    await expect(dashboard.card(trip.title)).toHaveCount(0)
    await dashboard.archivedFilter.click()
    await expect(dashboard.card(trip.title)).toBeVisible()
  })

  test('TC-11 open a trip, then back, forward and reload', async ({ page, dashboard, planner, trip }) => {
    await page.reload()
    await dashboard.openTrip(trip.title)
    await expect(planner.tab('Plan')).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL(/\/dashboard/)
    await page.goForward()
    await expect(page).toHaveURL(new RegExp(`/trips/${trip.id}`))
    await page.reload()
    await expect(planner.tab('Costs')).toBeVisible()
  })

  test('TC-12 the top bar reaches the main pages', async ({ page, navBar }) => {
    await navBar.vacay.click()
    await expect(page).toHaveURL(/\/vacay/)
    await navBar.atlas.click()
    await expect(page).toHaveURL(/\/atlas/)
    await expect(page.getByPlaceholder('Search a country...')).toBeVisible()
    await navBar.myTrips.click()
    await expect(page).toHaveURL(/\/dashboard/)
  })
})
