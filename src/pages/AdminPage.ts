import type { Locator, Page } from '@playwright/test'

export class AdminPage {
  readonly heading: Locator
  readonly createUserButton: Locator
  readonly usersTable: Locator

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Administration' })
    this.createUserButton = page.getByRole('button', { name: 'Create User' }).first()
    this.usersTable = page.getByRole('table').first()
  }

  async goto() {
    await this.page.goto('/admin')
  }

  userRow(email: string) {
    return this.usersTable.getByRole('row').filter({ hasText: email })
  }
}
