import { test } from '../src/fixtures/test'

/**
 * Starting point for the Playwright agents: a signed-in admin on the To-Do list of a new trip.
 * The feature under test is the To-Do list, which no other test in this project covers.
 */
test.describe('To-Do list', () => {
  test('seed', async ({ page, trip }) => {
    await page.goto(`/trips/${trip.id}`)
    await page.getByRole('button', { name: 'Lists', exact: true }).first().click()
    await page.getByRole('button', { name: /^To-Do/ }).click()
  })
})
