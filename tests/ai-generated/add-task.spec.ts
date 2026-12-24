// spec: specs/todo-list.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures/test'

test.describe('To-Do List', () => {
  test('AI-01 Add a task with all fields @ai', async ({ page, trip }) => {
    // 1. Open the trip, click Lists, then the To-Do tab
    await page.goto(`/trips/${trip.id}`)
    await page.getByRole('button', { name: 'Lists', exact: true }).first().click()
    await page.getByRole('button', { name: /^To-Do/ }).click()
    await expect(page.getByText('No tasks yet. Add a task to get started!')).toBeVisible()
    await expect(page.getByText('0 / 0 completed')).toBeVisible()

    // 2. Click 'Add new task'
    await page.getByRole('button', { name: 'Add new task' }).click()
    await expect(page.getByRole('button', { name: 'Create task' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Create task' })).toBeDisabled()

    // 3. Enter name 'Book hotel', description 'Near Karimabad', select priority P1, set a due date, then click 'Create task'
    await page.getByRole('textbox', { name: 'Task name' }).fill('Book hotel')
    await page.getByRole('textbox', { name: 'Description (optional)' }).fill('Near Karimabad')
    await page.getByRole('button', { name: 'P1' }).click()
    await page.getByRole('button', { name: 'Enter date manually' }).click()
    await page.getByRole('textbox', { name: 'Enter date manually' }).fill('2027-01-15')
    await page.getByRole('button', { name: 'Create task' }).click()
    await expect(
      page.getByRole('button', { name: 'Book hotel Near Karimabad P1 Fri, Jan 15, 2027' }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'To-Do 1' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'All 1' })).toBeVisible()
    await expect(page.getByText('0 / 1 completed')).toBeVisible()

    // 4. Add a second task with only a name and no priority
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(3).click()
    await page.getByRole('button', { name: 'Add new task' }).click()
    await page.getByRole('textbox', { name: 'Task name' }).fill('Pack bags')
    await page.getByRole('button', { name: 'Create task' }).click()
    await expect(page.getByText('0 / 2 completed')).toBeVisible()
  })
})
