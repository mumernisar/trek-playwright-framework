// spec: specs/todo-list.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures/test'

function isoDateInDays(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

test.describe('To-Do List', () => {
  test('AI-03 Prioritise and sort tasks @ai', async ({ page, trip }) => {
    await page.goto(`/trips/${trip.id}`)
    await page.getByRole('button', { name: 'Lists', exact: true }).first().click()
    await page.getByRole('button', { name: /^To-Do/ }).click()

    // 1. Create tasks 'Low' (P3, due in 10 days), 'High' (P1, due in 5 days), 'Mid' (P2, due in 1 day), 'None' (no priority)
    await page.getByRole('button', { name: 'Add new task' }).click()
    await page.getByRole('textbox', { name: 'Task name' }).fill('Low')
    await page.getByRole('button', { name: 'P3' }).click()
    await page.getByRole('button', { name: 'Enter date manually' }).click()
    await page.getByRole('textbox', { name: 'Enter date manually' }).fill(isoDateInDays(10))
    await page.getByRole('button', { name: 'Create task' }).click()
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(3).click()

    await page.getByRole('button', { name: 'Add new task' }).click()
    await page.getByRole('textbox', { name: 'Task name' }).fill('High')
    await page.getByRole('button', { name: 'P1' }).click()
    await page.getByRole('button', { name: 'Enter date manually' }).click()
    await page.getByRole('textbox', { name: 'Enter date manually' }).fill(isoDateInDays(5))
    await page.getByRole('button', { name: 'Create task' }).click()
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(4).click()

    await page.getByRole('button', { name: 'Add new task' }).click()
    await page.getByRole('textbox', { name: 'Task name' }).fill('Mid')
    await page.getByRole('button', { name: 'P2' }).click()
    await page.getByRole('button', { name: 'Enter date manually' }).click()
    await page.getByRole('textbox', { name: 'Enter date manually' }).fill(isoDateInDays(1))
    await page.getByRole('button', { name: 'Create task' }).click()
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(5).click()

    await page.getByRole('button', { name: 'Add new task' }).click()
    await page.getByRole('textbox', { name: 'Task name' }).fill('None')
    await page.getByRole('button', { name: 'Create task' }).click()
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(6).click()

    const lowRow = page.getByRole('button', { name: /^Low P3/ })
    const highRow = page.getByRole('button', { name: /^High P1/ })
    const midRow = page.getByRole('button', { name: /^Mid P2/ })
    const noneRow = page.getByRole('button', { name: 'None', exact: true })
    await expect(lowRow).toBeVisible()
    await expect(highRow).toBeVisible()
    await expect(midRow).toBeVisible()
    await expect(noneRow).toBeVisible()

    const rows = page.getByRole('button', { name: /^(Low|High|Mid|None)( P[123])?(?!\w)/ })

    // 2. Click Sort by 'Priority'
    await page.getByRole('button', { name: 'Priority', exact: true }).click()
    await expect(rows.nth(0)).toHaveAccessibleName(/^High P1/)
    await expect(rows.nth(1)).toHaveAccessibleName(/^Mid P2/)
    await expect(rows.nth(2)).toHaveAccessibleName(/^Low P3/)
    await expect(rows.nth(3)).toHaveAccessibleName('None')

    // 3. Click Sort by 'Due date'
    await page.getByRole('button', { name: 'Due date', exact: true }).click()
    await expect(rows.nth(0)).toHaveAccessibleName(/^Mid P2/)
    await expect(rows.nth(1)).toHaveAccessibleName(/^High P1/)
    await expect(rows.nth(2)).toHaveAccessibleName(/^Low P3/)
    await expect(rows.nth(3)).toHaveAccessibleName('None')

    // 4. Edit 'Low' and change priority to P1
    await lowRow.click()
    await page.getByRole('button', { name: 'P1', exact: true }).click()
    await page.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.getByRole('button', { name: /^Low P1/ })).toBeVisible()
    await page.getByRole('button', { name: 'Priority', exact: true }).click()
    await expect(rows.nth(0)).toHaveAccessibleName(/^(Low|High) P1/)
    await expect(rows.nth(1)).toHaveAccessibleName(/^(Low|High) P1/)
    await expect(rows.nth(2)).toHaveAccessibleName(/^Mid P2/)
    await expect(rows.nth(3)).toHaveAccessibleName('None')
  })
})
