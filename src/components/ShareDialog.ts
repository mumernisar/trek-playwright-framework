import type { Locator, Page } from '@playwright/test'

export class ShareDialog {
  readonly heading: Locator
  readonly createLink: Locator
  readonly deleteLink: Locator
  readonly linkField: Locator

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Share Trip' })
    this.createLink = page.getByRole('button', { name: 'Create link', exact: true })
    this.deleteLink = page.getByRole('button', { name: 'Delete link' })
    this.linkField = page.locator('input[value*="/shared/"]')
  }

  /** Creates the public link and returns its token. */
  async createPublicLink() {
    await this.createLink.click()
    const url = await this.linkField.inputValue()
    return url.split('/shared/')[1]
  }
}
