// spec: specs/todo-list.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures/test'

test.describe('To-Do List', () => {
  test('AI-04 Delete tasks @ai', async ({ page, trip }) => {
    await page.goto(`/trips/${trip.id}`)
    await page.getByRole('button', { name: 'Lists', exact: true }).first().click()
    await page.getByRole('button', { name: /^To-Do/ }).click()

    // 1. Create tasks 'Keep' and 'Remove'
    await page.getByRole('button', { name: 'New to-do entry' }).click()
    await page.getByRole('textbox', { name: 'Task name' }).fill('Keep')
    await page.getByRole('button', { name: 'Create task' }).click()
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(3).click()
    await page.getByRole('button', { name: 'New to-do entry' }).click()
    await page.getByRole('textbox', { name: 'Task name' }).fill('Remove')
    await page.getByRole('button', { name: 'Create task' }).click()
    await expect(page.getByText('0 of 2 completed')).toBeVisible()
    await expect(page.getByRole('button', { name: 'To-Do 2' })).toBeVisible()

    // 2. Open 'Remove' and use its delete action (the details panel opens after creation)
    // 3. No confirmation appears in this app, so the task is removed immediately
    await page.getByRole('button', { name: 'Delete' }).click()

    // 4. Check counters and progress
    await expect(page.getByRole('button', { name: 'To-Do 1' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'All 1' })).toBeVisible()
    await expect(page.getByText('0 / 1 completed')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Keep', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Remove', exact: true })).toHaveCount(0)

    // 5. Delete 'Keep' and reload the page
    await page.getByRole('button', { name: 'Keep', exact: true }).click()
    await page.getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByText('No tasks yet. Add a task to get started!')).toBeVisible()
    await page.reload()
    await expect(page.getByText('No tasks yet. Add a task to get started!')).toBeVisible()
  })
})
