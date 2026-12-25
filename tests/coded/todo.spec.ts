import { expect, test } from '../../src/fixtures/test'

// Compared with the Generator's AI-01 and AI-02 in docs/ai-comparison.md
test.describe('To-Do list', { tag: '@coded' }, () => {
  test.beforeEach(({ todo, trip }) => todo.goto(trip.id))

  test('TC-57 add a task', async ({ todo }) => {
    await expect(todo.counter(0, 0)).toBeVisible() // new trip, empty list
    await todo.addTask('Book hotel')
    await expect(todo.task('Book hotel')).toBeVisible()
    await expect(todo.counter(0, 1)).toBeVisible()
  })

  test('TC-58 complete a task', async ({ page, todo }) => {
    await todo.addTask('Book hotel')
    await todo.tickBox('Book hotel').click()
    await expect(todo.counter(1, 1)).toBeVisible()
    await page.reload() // still done after a refresh?
    await expect(todo.counter(1, 1)).toBeVisible()
  })
})
