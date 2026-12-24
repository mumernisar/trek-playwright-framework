import { expect, test } from '../../src/fixtures/test'

/** The recorded steps of raw-recording.ts, moved into DashboardPage and given assertions and cleanup. */
test('TC-59 recorded trip creation, refactored', { tag: '@regression' }, async ({ api, dashboard, uniqueName }) => {
  const title = uniqueName('Skardu Weekend') // recorded text would clash on the second run
  await dashboard.goto()
  const id = await dashboard.createTrip(title)
  await expect(dashboard.card(title)).toBeVisible()
  await api.deleteTrip(id)
})
