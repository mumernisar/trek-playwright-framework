import { mkdirSync } from 'node:fs'
import { expect, test } from '../../src/fixtures/test'

/** A narrated tour for the presentation: `npm run demo`. The recording is saved as docs/demo/tour.webm. */
test('guided tour of TREK', async ({ page, api, dashboard, planner, costs, packing, navBar }) => {
  const pause = (ms = 900) => page.waitForTimeout(ms) // for the audience, not for synchronization
  const chapter = (title: string, description: string) => page.screencast.showChapter(title, { description, duration: 2200 })
  let tripId = 0

  mkdirSync('docs/demo', { recursive: true })
  await dashboard.goto()
  await page.screencast.start({ path: 'docs/demo/tour.webm', size: { width: 1280, height: 720 } })
  await page.screencast.showActions({ cursor: 'pointer', position: 'bottom', duration: 700 })

  try {
    await chapter('TREK, tested with Playwright', 'Every click you see is a test using our page objects')
    await chapter('1. Plan a trip', 'DashboardPage.createTrip() waits for the server to confirm')
    tripId = await dashboard.createTrip('Hunza Road Trip', 'Karimabad, Attabad Lake and Passu')
    await expect(dashboard.card('Hunza Road Trip')).toBeVisible()
    await pause()

    await chapter('2. Put it on the map', 'TripPlannerPage.addPlace()')
    await planner.goto(tripId)
    await planner.addPlace('Baltit Fort', 36.3257, 74.6693)
    await planner.addPlace('Attabad Lake', 36.3367, 74.8678)
    await planner.addPlace('Passu Cones', 36.4731, 74.9006)
    await expect(planner.place('Passu Cones')).toBeVisible()
    await page.getByRole('button', { name: 'Show whole trip' }).click()
    await pause(1500)
    await planner.place('Baltit Fort').dragTo(planner.day(1))
    await pause()

    await chapter('3. Share the costs', 'CostsPage.addExpense() with mocked exchange rates')
    await costs.goto(tripId)
    await costs.addExpense({ name: 'Guest house', amount: '240', category: 'Accommodation' })
    await costs.addExpense({ name: 'Jeep to Khunjerab', amount: '95.50', category: 'Transport' })
    await expect(costs.rows).toHaveCount(2)
    await pause(1200)

    await chapter('4. Pack', 'PackingListPage.toggle() updates the progress')
    for (const name of ['Passport', 'Rain jacket']) await api.addPackingItem(tripId, { name, category: 'Essentials' })
    await packing.goto(tripId)
    await packing.toggle('Passport')
    await expect(packing.progress).toHaveText('50%')
    await packing.toggle('Rain jacket')
    await expect(packing.allPacked).toBeVisible()
    await pause()

    await chapter('5. Dark mode and the world atlas', 'The same page objects, another theme')
    await navBar.themeToggle.click()
    await dashboard.goto()
    await pause(1500)
    await navBar.atlas.click()
    await pause(2500)
    await chapter('Next: the bug hunt', 'The same test on 4.3.2 and 4.3.3')
  } finally {
    await page.screencast.stop()
    await api.setSetting('dark_mode', false)
    if (tripId) await api.deleteTrip(tripId)
  }
})
