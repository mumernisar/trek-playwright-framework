import logins from '../../src/data/invalid-logins.json' with { type: 'json' }
import { NavBar } from '../../src/components/NavBar'
import { ADMIN, USER_STATE } from '../../src/env'
import { expect, ownAddress, test } from '../../src/fixtures/test'

test.describe('Login and sessions', { tag: '@regression' }, () => {
  test.describe('signed out', () => {
    // Start without the saved session, from an address of our own (TREK limits logins per address).
    test.use({ storageState: { cookies: [], origins: [] } })
    test.beforeEach(async ({ page }) => {
      const address = ownAddress()
      await page.route('**/api/auth/**', route =>
        route.continue({ headers: { ...route.request().headers(), 'x-forwarded-for': address } }),
      )
    })

    test('TC-01 valid login opens the dashboard', { tag: '@smoke' }, async ({ page, loginPage, dashboard }) => {
      await loginPage.goto()
      await loginPage.login(ADMIN.email, ADMIN.password)
      await page.waitForURL('**/dashboard')
      await expect(dashboard.heading).toBeVisible()
      await expect(loginPage.password).toBeHidden()
    })

    for (const { case: name, email, password } of logins) {
      test(`TC-02 login is refused: ${name}`, async ({ page, loginPage }) => {
        await loginPage.goto()
        const answer = page.waitForResponse('**/api/auth/login')
        await loginPage.login(email, password)
        expect((await answer).status()).toBe(401)
        await expect(page.getByText('Invalid email or password')).toBeVisible()
        await expect(page).toHaveURL(/\/login/)
      })
    }

    test('TC-03 a protected page sends visitors to login and back', async ({ page, loginPage, settings }) => {
      await page.goto('/settings')
      // Not waitForURL: TREK sometimes navigates twice here, and waitForURL fails when the first one is cancelled.
      await expect(page).toHaveURL(/\/login\?redirect=%2Fsettings/)
      await loginPage.login(ADMIN.email, ADMIN.password)
      await expect(page).toHaveURL(/\/settings$/)
      await expect(settings.heading).toHaveText('Settings')
    })
  })

  test('TC-04 logging out ends the session', async ({ tempUserContext, tempUser }) => {
    const page = await tempUserContext.newPage()
    await page.goto('/dashboard')
    await new NavBar(page).signOut(tempUser.username)
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login/)
  })

  test.describe('as a normal user', () => {
    test.use({ storageState: USER_STATE })

    test('TC-05 the admin page is closed to normal users', { tag: '@smoke' }, async ({ page, admin, navBar }) => {
      await admin.goto()
      await page.waitForURL('**/dashboard')
      await expect(admin.heading).toBeHidden()
      await navBar.openUserMenu('traveller')
      await expect(navBar.logOut).toBeVisible()
      await expect(navBar.adminLink).toHaveCount(0)
    })
  })
})
