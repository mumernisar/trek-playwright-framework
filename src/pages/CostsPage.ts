import type { Locator, Page } from '@playwright/test'

export class CostsPage {
  readonly addExpenseButton: Locator
  readonly dialogTitle: Locator
  readonly nameInput: Locator
  readonly amountInput: Locator
  readonly saveExpense: Locator
  readonly search: Locator
  readonly exportCsv: Locator
  readonly rows: Locator

  constructor(readonly page: Page) {
    this.addExpenseButton = page.getByRole('button', { name: 'Add expense' }).first()
    this.dialogTitle = page.getByRole('heading', { name: 'Add expense' })
    this.nameInput = page.getByPlaceholder('e.g. Dinner, souvenirs, gas…')
    this.amountInput = page.getByPlaceholder('0.00').first()
    this.saveExpense = page.getByRole('button', { name: 'Add expense' }).last()
    this.search = page.getByPlaceholder('Search expenses…')
    this.exportCsv = page.getByRole('button', { name: 'Export CSV' })
    this.rows = page.locator('.exp-row')
  }

  async goto(tripId: number) {
    await this.page.goto(`/trips/${tripId}`)
    await this.page.getByRole('button', { name: 'Costs', exact: true }).first().click()
    await this.addExpenseButton.waitFor()
  }

  expense(name: string) {
    return this.rows.filter({ hasText: name })
  }

  category(name: string) {
    return this.page.getByRole('button', { name, exact: true })
  }

  async openForm() {
    await this.addExpenseButton.click()
    await this.dialogTitle.waitFor()
  }

  async fillForm(expense: { name: string; amount: string; category?: string }) {
    await this.nameInput.fill(expense.name)
    await this.amountInput.fill(expense.amount)
    if (expense.category) await this.category(expense.category).click()
  }

  /** Adds an expense through the form and waits until the server has stored it. */
  async addExpense(expense: { name: string; amount: string; category?: string }) {
    await this.openForm()
    await this.fillForm(expense)
    const saved = this.page.waitForResponse(r => /\/budget$/.test(r.url()) && r.request().method() === 'POST')
    await this.saveExpense.click()
    return saved
  }
}
