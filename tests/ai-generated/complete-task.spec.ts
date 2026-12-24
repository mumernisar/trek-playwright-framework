// spec: specs/todo-list.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures/test'

test.describe('To-Do List', () => {
  test('AI-02 Complete and uncomplete tasks @ai', async ({ page, trip }) => {
    await page.goto(`/trips/${trip.id}`)
    await page.getByRole('button', { name: 'Lists', exact: true }).first().click()
    await page.getByRole('button', { name: /^To-Do/ }).click()

    // 1. Create tasks 'A' and 'B'
    await page.getByRole('button', { name: 'Add new task' }).click()
    await page.getByRole('textbox', { name: 'Task name' }).fill('A')
    await page.getByRole('button', { name: 'Create task' }).click()
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(3).click()
    await page.getByRole('button', { name: 'Add new task' }).click()
    await page.getByRole('textbox', { name: 'Task name' }).fill('B')
    await page.getByRole('button', { name: 'Create task' }).click()
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(4).click()
    await expect(page.getByRole('button', { name: 'A', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'B', exact: true })).toBeVisible()
    await expect(page.getByText('0 / 2 completed')).toBeVisible()

    // 2. Click the checkbox of task 'A'
    await page.getByRole('button', { name: 'A', exact: true }).getByRole('button').click()
    await expect(page.getByText('1 / 2 completed')).toBeVisible()
    await expect(page.getByText('50%')).toBeVisible()

    // 3. Click the checkbox of 'A' again (completed tasks are listed under Done)
    await page.getByRole('button', { name: /^Done/ }).click()
    await page.getByRole('button', { name: 'A', exact: true }).getByRole('button').click()
    await expect(page.getByText('0 / 2 completed')).toBeVisible()
    await page.getByRole('button', { name: /^All/ }).click()

    // 4. Complete both tasks
    await page.getByRole('button', { name: 'A', exact: true }).getByRole('button').click()
    await page.getByRole('button', { name: 'B', exact: true }).getByRole('button').click()
    await expect(page.getByText('2 / 2 completed')).toBeVisible()
    await expect(page.getByText('100%')).toBeVisible()

    // 5. Reload the page
    await page.reload()
    await expect(page.getByText('2 / 2 completed')).toBeVisible()
  })
})
