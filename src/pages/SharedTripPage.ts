import type { Locator, Page } from '@playwright/test'

/** The public, read-only page behind a share link. */
export class SharedTripPage {
  readonly readOnlyNote: Locator
  readonly expired: Locator
  readonly loadFailed: Locator
  readonly retry: Locator

  constructor(readonly page: Page) {
    this.readOnlyNote = page.getByText('Read-only shared view')
    this.expired = page.getByRole('heading', { name: 'Link expired or invalid' })
    this.loadFailed = page.getByRole('heading', { name: 'This trip could not be loaded' })
    this.retry = page.getByRole('button', { name: 'Try again' })
  }

  async goto(token: string) {
    await this.page.goto(`/shared/${token}`)
  }

  title(name: string) {
    return this.page.getByRole('heading', { name, level: 1 })
  }

  section(name: 'Plan' | 'Bookings' | 'Packing' | 'Costs') {
    return this.page.getByRole('button', { name, exact: true })
  }
}
