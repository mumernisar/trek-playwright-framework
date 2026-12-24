import type { Locator, Page } from '@playwright/test'

export class LoginPage {
  readonly heading: Locator
  readonly email: Locator
  readonly password: Locator
  readonly signIn: Locator

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Sign In' })
    this.email = page.getByPlaceholder('your@email.com')
    this.password = page.getByPlaceholder('••••••••')
    this.signIn = page.getByRole('button', { name: 'Sign In', exact: true })
  }

  async goto() {
    await this.page.goto('/login')
    await this.heading.waitFor()
  }

  async login(email: string, password: string) {
    await this.email.fill(email)
    await this.password.fill(password)
    await this.signIn.click()
  }
}
