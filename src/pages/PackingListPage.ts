import type { Locator, Page } from '@playwright/test'

export class PackingListPage {
  readonly addItemButton: Locator
  readonly itemInput: Locator
  readonly progress: Locator
  readonly allPacked: Locator

  constructor(readonly page: Page) {
    this.addItemButton = page.getByRole('button', { name: 'Add item' }).first()
    this.itemInput = page.getByPlaceholder('Item name...')
    this.progress = page.getByText(/^\d+%$/)
    this.allPacked = page.getByText('All packed!') // replaces the percentage at 100%
  }

  async goto(tripId: number) {
    await this.page.goto(`/trips/${tripId}`)
    await this.page.getByRole('button', { name: 'Lists', exact: true }).first().click()
    await this.page.getByRole('button', { name: /^Packing List/ }).waitFor()
  }

  filter(name: 'All' | 'Open' | 'Done') {
    return this.page.getByRole('button', { name, exact: true })
  }

  /** The item's name: a button while open, plain text once it is ticked. */
  item(name: string) {
    return this.page.getByText(name, { exact: true })
  }

  /** TREK gives the tick box no label, so it is found as the button just before the name. */
  tickBox(name: string) {
    return this.item(name).locator('xpath=preceding-sibling::button[1]')
  }

  row(name: string) {
    return this.item(name).locator('xpath=..')
  }

  async addItem(name: string) {
    await this.addItemButton.click()
    await this.itemInput.fill(name)
    await this.itemInput.press('Enter')
  }

  async toggle(name: string) {
    const saved = this.page.waitForResponse(r => /\/packing\/\d+$/.test(r.url()) && r.request().method() === 'PUT')
    await this.tickBox(name).click()
    await saved
  }

  async deleteItem(name: string) {
    await this.row(name).hover()
    await this.row(name).getByRole('button', { name: 'Delete' }).click()
  }
}
