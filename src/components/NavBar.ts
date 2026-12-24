import type { Locator, Page } from '@playwright/test'

/** The bar at the top of every signed-in page. */
export class NavBar {
  readonly root: Locator
  readonly myTrips: Locator
  readonly vacay: Locator
  readonly atlas: Locator
  readonly themeToggle: Locator
  readonly logOut: Locator
  readonly adminLink: Locator

  constructor(readonly page: Page) {
    this.root = page.getByRole('navigation').first()
    this.myTrips = this.root.getByRole('link', { name: 'My Trips' })
    this.vacay = this.root.getByRole('link', { name: 'Vacay' })
    this.atlas = this.root.getByRole('link', { name: 'Atlas' })
    this.themeToggle = this.root.getByRole('button', { name: /^(Dark|Light) Mode$/ })
    this.logOut = page.getByRole('button', { name: 'Log out' })
    this.adminLink = page.getByRole('link', { name: 'Admin', exact: true })
  }

  async openUserMenu(username: string) {
    await this.root.getByRole('button', { name: username }).click()
  }

  async signOut(username: string) {
    await this.openUserMenu(username)
    await this.logOut.click()
    await this.page.waitForURL(/\/login/)
  }
}
