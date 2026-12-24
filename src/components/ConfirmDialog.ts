import type { Locator, Page } from '@playwright/test'

/** The small "are you sure?" box TREK shows before deleting something. */
export class ConfirmDialog {
  readonly root: Locator
  readonly cancel: Locator
  readonly confirm: Locator

  constructor(page: Page) {
    // The box has no dialog role, so it is found by its heading and its two buttons.
    this.root = page
      .locator('div')
      .filter({ has: page.getByRole('heading', { name: 'Delete', exact: true }) })
      .filter({ has: page.getByRole('button', { name: 'Cancel' }) })
      .last()
    this.cancel = this.root.getByRole('button', { name: 'Cancel' })
    this.confirm = this.root.getByRole('button', { name: 'Delete', exact: true })
  }
}
