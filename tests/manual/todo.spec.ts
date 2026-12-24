import { expect, test } from '../../src/fixtures/test'

/**
 * WRITTEN BY HAND, without AI. These two tests are compared with AI-01 and AI-02.
 * How to start: tests/manual/README.md
 */
test.describe('To-Do list, written by hand', { tag: '@manual' }, () => {
  test.beforeEach(async ({ page, trip }) => {
    await page.goto(`/trips/${trip.id}`)
    // TODO: open the Lists tab, then the To-Do tab
  })

  // Remove `.fixme` when you start writing.
  test.fixme('TC-57 add a task', async ({ page }) => {
    // TODO: click "Add new task", type a name, click "Create task"
    // TODO: assert that the task is visible and the counter says "0 / 1 completed"
  })

  test.fixme('TC-58 complete a task', async ({ page }) => {
    // TODO: add a task, tick it, assert "1 / 1 completed"
    // Challenge: the tick box has no name. How do you find it without nth()?
  })
})
