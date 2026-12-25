import type { Locator, Page } from '@playwright/test'

export class TodoPage {
  readonly addTaskButton: Locator
  readonly nameInput: Locator
  readonly createButton: Locator

  constructor(readonly page: Page) {
    this.addTaskButton = page.getByRole('button', { name: 'Add new task' })
    this.nameInput = page.getByRole('textbox', { name: 'Task name' })
    this.createButton = page.getByRole('button', { name: 'Create task' })
  }

  async goto(tripId: number) {
    await this.page.goto(`/trips/${tripId}`)
    await this.page.getByRole('button', { name: 'Lists', exact: true }).first().click()
    await this.page.getByRole('button', { name: /^To-Do/ }).click()
  }

  task(name: string) {
    return this.page.getByRole('button', { name, exact: true })
  }

  /** The tick box has no name in TREK (DEF-06), but it is the only button inside its task. */
  tickBox(name: string) {
    return this.task(name).getByRole('button')
  }

  counter(done: number, all: number) {
    return this.page.getByText(`${done} / ${all} completed`)
  }

  async addTask(name: string) {
    await this.addTaskButton.click()
    await this.nameInput.fill(name)
    const saved = this.page.waitForResponse(r => /\/todo/.test(r.url()) && r.request().method() === 'POST')
    await this.createButton.click()
    await saved
  }
}
