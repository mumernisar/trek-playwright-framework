import { NavBar } from '../../src/components/NavBar'
import { expect, test } from '../../src/fixtures/test'
import { SettingsPage } from '../../src/pages/SettingsPage'

test.describe('Personal settings', { tag: '@regression' }, () => {
  test('TC-30 dark mode is remembered after a reload', async ({ tempUserContext }) => {
    const page = await tempUserContext.newPage()
    const navBar = new NavBar(page)
    await page.goto('/dashboard')
    const saved = page.waitForResponse(r => r.url().includes('/api/settings') && r.request().method() === 'PUT')
    await navBar.themeToggle.click()
    await saved
    await expect(page.locator('html')).toHaveClass(/dark/)
    await page.reload()
    await expect(page.locator('html')).toHaveClass(/dark/)
  })

  test('TC-31 the language can be changed', async ({ tempUserContext }) => {
    const page = await tempUserContext.newPage()
    const settings = new SettingsPage(page)
    await settings.goto()
    await settings.chooseLanguage('Deutsch')
    await expect(settings.heading).toHaveText('Einstellungen')
  })
})

test.describe('Administration', { tag: '@regression' }, () => {
  test('TC-32 the user list shows each account and its role', async ({ admin, tempUser }) => {
    await admin.goto()
    await expect(admin.heading).toBeVisible()
    // Soft assertions: all three are checked and reported, even if the first one fails.
    await expect.soft(admin.userRow('admin@trek.test')).toContainText('Administrator')
    await expect.soft(admin.userRow(tempUser.email)).toContainText(tempUser.username)
    await expect.soft(admin.userRow(tempUser.email)).toContainText('User')
  })
})
