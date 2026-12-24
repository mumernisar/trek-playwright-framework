import { readFileSync } from 'node:fs'
import { readCsv } from '../../src/data/csv'
import { expect, test } from '../../src/fixtures/test'

test.describe('Trip costs', { tag: '@regression' }, () => {
  test('TC-21 add an expense through the form', { tag: '@smoke' }, async ({ costs, trip }) => {
    await costs.goto(trip.id)
    const response = await costs.addExpense({ name: 'Dinner in Karimabad', amount: '45.50', category: 'Food & drink' })
    expect(response.status()).toBe(201)
    await expect(costs.expense('Dinner in Karimabad')).toContainText('$45.50')
  })

  test('TC-22 the form cannot be saved until it is filled in', async ({ costs, trip }) => {
    await costs.goto(trip.id)
    await costs.openForm()
    await expect(costs.saveExpense).toBeDisabled()
    await costs.fillForm({ name: 'Jeep hire', amount: '120' })
    await expect(costs.saveExpense).toBeEnabled()
  })

  // One test per row of the CSV file. The display currency is USD and the rates are mocked.
  for (const row of readCsv('src/data/expenses.csv')) {
    test(`TC-23 ${row.amount} ${row.currency} is shown as ${row.shown_in_usd}`, async ({ api, costs, trip }) => {
      await api.addExpense(trip.id, {
        name: row.name,
        total_price: Number(row.amount),
        currency: row.currency,
        exchange_rate: Number(row.rate_per_eur),
      })
      await costs.goto(trip.id)
      await expect(costs.expense(row.name)).toContainText(row.shown_in_usd)
    })
  }

  test.describe('with two expenses', () => {
    test.beforeEach(async ({ api, trip, costs }) => {
      await api.addExpense(trip.id, { name: 'Boat ride', total_price: 30, currency: 'EUR' })
      await api.addExpense(trip.id, { name: 'Apricot cake', total_price: 5, currency: 'EUR' })
      await costs.goto(trip.id)
    })

    test('TC-24 search narrows the list', async ({ costs }) => {
      await expect(costs.rows).toHaveCount(2)
      await costs.search.fill('boat')
      await expect(costs.rows).toHaveCount(1)
      await expect(costs.expense('Boat ride')).toBeVisible()
    })

    test('TC-25 export the expenses as CSV', async ({ page, costs }) => {
      const download = page.waitForEvent('download')
      await costs.exportCsv.click()
      const file = await download
      expect(file.suggestedFilename()).toMatch(/\.csv$/)
      const text = readFileSync(await file.path(), 'utf8')
      expect(text).toContain('Boat ride')
      expect(text).toContain('Apricot cake')
    })
  })
})
