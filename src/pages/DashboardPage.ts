import type { Locator, Page } from '@playwright/test'

export class DashboardPage {
  readonly heading: Locator
  readonly newTripCard: Locator
  readonly tripDialogTitle: Locator
  readonly titleInput: Locator
  readonly descriptionInput: Locator
  readonly createButton: Locator
  readonly updateButton: Locator
  readonly plannedFilter: Locator
  readonly archivedFilter: Locator

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'My Trips' })
    this.newTripCard = page.locator('.add-trip-card')
    this.tripDialogTitle = page.getByRole('heading', { name: 'Create New Trip' })
    this.titleInput = page.getByPlaceholder('e.g. Summer in Japan')
    this.descriptionInput = page.getByPlaceholder('What is this trip about?')
    this.createButton = page.getByRole('button', { name: 'Create New Trip' })
    this.updateButton = page.getByRole('button', { name: 'Update' })
    this.plannedFilter = page.getByRole('button', { name: 'Planned', exact: true })
    this.archivedFilter = page.getByRole('button', { name: 'Archived', exact: true })
  }

  async goto() {
    await this.page.goto('/dashboard')
    await this.heading.waitFor()
  }

  /** The large card at the top or a small one below it. The featured trip can show as both, so take the first. */
  card(title: string) {
    return this.page
      .getByRole('button')
      .filter({ has: this.page.getByRole('heading', { name: title, exact: true }) })
      .first()
  }

  async startNewTrip() {
    await this.newTripCard.click()
    await this.tripDialogTitle.waitFor()
  }

  /** Fills the form and waits for the server to confirm the trip. Returns the new trip's id. */
  async createTrip(title: string, description = '') {
    await this.startNewTrip()
    await this.titleInput.fill(title)
    if (description) await this.descriptionInput.fill(description)
    const saved = this.page.waitForResponse(r => r.url().endsWith('/api/trips') && r.request().method() === 'POST')
    await this.createButton.click()
    const { trip } = await (await saved).json()
    return trip.id as number
  }

  async tripAction(title: string, action: 'Edit' | 'Duplicate' | 'Archive' | 'Delete') {
    const card = this.card(title)
    await card.hover() // the buttons appear on hover
    await card.getByRole('button', { name: action, exact: true }).click()
  }

  async openTrip(title: string) {
    await this.card(title).getByRole('heading', { name: title }).click()
    await this.page.waitForURL(/\/trips\/\d+/)
  }
}
