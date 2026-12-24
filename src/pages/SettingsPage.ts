import type { Locator, Page } from '@playwright/test'

export class SettingsPage {
  readonly heading: Locator

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 })
  }

  async goto() {
    await this.page.goto('/settings')
    await this.heading.waitFor()
  }

  section(name: 'General' | 'Appearance' | 'Map' | 'Notifications' | 'Account' | 'About') {
    return this.page.getByRole('complementary').getByRole('button', { name, exact: true })
  }

  async chooseLanguage(name: string) {
    const saved = this.page.waitForResponse(r => r.url().includes('/api/settings') && r.request().method() === 'PUT')
    await this.page.getByRole('button', { name, exact: true }).click()
    await saved
  }
}
