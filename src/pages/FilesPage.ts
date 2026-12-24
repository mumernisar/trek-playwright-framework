import type { Locator, Page } from '@playwright/test'

export type UploadFile = { name: string; mimeType: string; buffer: Buffer }

export class FilesPage {
  readonly heading: Locator
  readonly dropZone: Locator

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Files' })
    this.dropZone = page.getByText('Drop files here')
  }

  async goto(tripId: number) {
    await this.page.goto(`/trips/${tripId}`)
    await this.page.getByRole('button', { name: 'Files', exact: true }).first().click()
    await this.heading.waitFor()
  }

  row(name: string) {
    return this.page.locator('.group').filter({ hasText: name })
  }

  /** Goes through the real file chooser, the same way a person would. */
  async upload(file: UploadFile) {
    const chooser = this.page.waitForEvent('filechooser')
    await this.dropZone.click()
    const saved = this.page.waitForResponse(r => /\/files$/.test(r.url()) && r.request().method() === 'POST')
    await (await chooser).setFiles(file)
    return saved
  }

  action(name: string, action: 'Star' | 'Unstar' | 'Open' | 'Download' | 'Delete') {
    return this.row(name).getByRole('button', { name: action, exact: true })
  }
}
