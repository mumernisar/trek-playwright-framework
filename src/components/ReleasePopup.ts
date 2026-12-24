import type { Page } from '@playwright/test'

/**
 * TREK's "what's new" popup can open late and cover the page. The handler runs only
 * when the popup is in the way of an action, closes it, and lets the test carry on.
 */
export async function closeReleasePopupWhenShown(page: Page) {
  const popup = page.locator('.rn-overlay')
  await page.addLocatorHandler(popup, async () => {
    await popup.getByRole('button', { name: 'Close' }).first().click()
  })
}
