import type { Page } from '@playwright/test'
import { NavBar } from '../../src/components/NavBar'
import { expect, test } from '../../src/fixtures/test'
import { CostsPage } from '../../src/pages/CostsPage'
import { LoginPage } from '../../src/pages/LoginPage'
import { TrekApi } from '../../src/api/TrekApi'

/** Freeze the clock, so countdowns and dates look the same on every run. */
const freeze = (page: Page) => page.clock.setFixedTime(new Date('2027-05-01T09:00:00Z'))

test.describe('Visual regression', { tag: '@visual' }, () => {
  test('TC-45 login page', async ({ visitorContext }) => {
    const page = await visitorContext.newPage()
    await new LoginPage(page).goto()
    await expect(page).toHaveScreenshot('login.png')
  })

  test.describe('a new account with one trip', () => {
    test('TC-46 dashboard, light and dark', async ({ tempUserContext }) => {
      const page = await tempUserContext.newPage()
      await freeze(page)
      await new TrekApi(tempUserContext.request).createTrip({ title: 'Hunza Road Trip', currency: 'EUR', start_date: '2027-05-10', end_date: '2027-05-14' })
      await page.goto('/dashboard')
      const mask = [new NavBar(page).root.getByRole('button').last(), page.locator('.buddies-avatars'), page.locator('.page-sidebar')]
      await expect(page.locator('.hero-title')).toHaveText('Hunza Road Trip')
      await expect(page).toHaveScreenshot('dashboard-light.png', { mask })
      await new NavBar(page).themeToggle.click()
      await expect(page).toHaveScreenshot('dashboard-dark.png', { mask })
    })

    test('TC-47 costs page', async ({ tempUserContext }) => {
      const page = await tempUserContext.newPage()
      await freeze(page)
      const api = new TrekApi(tempUserContext.request)
      const trip = await api.createTrip({ title: 'Hunza Road Trip', currency: 'EUR', start_date: '2027-05-10', end_date: '2027-05-14' })
      await api.addExpense(trip.id, { name: 'Guest house', total_price: 100, currency: 'EUR' })
      const costs = new CostsPage(page)
      await costs.goto(trip.id)
      await expect(costs.expense('Guest house')).toBeVisible()
      await expect(page).toHaveScreenshot('costs.png', { mask: [new NavBar(page).root.getByRole('button').last()] })
    })
  })
})
