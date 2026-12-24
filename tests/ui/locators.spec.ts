import { expect, test } from '../../src/fixtures/test'

/**
 * The same three elements found in three ways.
 *  - Role/text: reads like the page does for a user, and survives restyling. Our default.
 *  - CSS:       short, but breaks when a class name changes.
 *  - XPath:     can walk up and sideways in the page, but is the hardest to read.
 */
test.describe('Locator strategies', { tag: '@regression' }, () => {
  test('TC-33 role, CSS and XPath find the same elements', async ({ page, dashboard, trip }) => {
    await dashboard.goto()
    const sameElement = async (...selectors: import('@playwright/test').Locator[]) => {
      const boxes = await Promise.all(selectors.map(s => s.first().boundingBox()))
      for (const box of boxes) expect(box).toEqual(boxes[0])
    }

    await test.step('the logo link', () =>
      sameElement(
        page.getByRole('link', { name: 'TREK' }),
        page.locator('nav a[href="/dashboard"]'),
        page.locator('xpath=//nav//a[@href="/dashboard"]'),
      ))

    await test.step('the theme button', () =>
      sameElement(
        page.getByRole('button', { name: 'Dark Mode' }),
        page.locator('nav button[title="Dark Mode"], nav button[aria-label="Dark Mode"]'),
        page.locator('xpath=//nav//button[@title="Dark Mode" or @aria-label="Dark Mode"]'),
      ))

    await test.step('a trip title', () =>
      sameElement(
        page.getByRole('heading', { name: trip.title }),
        page.locator(`h2:has-text("${trip.title}"), h3:has-text("${trip.title}")`),
        page.locator(`xpath=//*[self::h2 or self::h3][contains(normalize-space(.), "${trip.title}")]`),
      ))
  })
})
