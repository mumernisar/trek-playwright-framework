import { expect, test } from '../../src/fixtures/test'

const screens = [
  { name: 'small phone', width: 360, height: 740 },
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'desktop', width: 1440, height: 900 },
]

test.describe('Responsive layout', { tag: '@regression' }, () => {
  for (const { name, width, height } of screens) {
    test.describe(`${name} ${width}x${height}`, () => {
      test.use({ viewport: { width, height } })

      test(`TC-48 the dashboard fits the screen: ${name}`, async ({ page, trip }) => {
        await page.goto('/dashboard')
        await expect(page.getByText(trip.title).first()).toBeVisible()
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, 'the page must not scroll sideways').toBeLessThanOrEqual(0)
      })
    })
  }

  test.describe('phone layout', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

    test('TC-49 a trip has its menu at the bottom of the screen', async ({ page, trip }) => {
      await page.goto(`/trips/${trip.id}`)
      const menu = page.getByRole('navigation')
      await expect(menu.getByRole('button', { name: 'More' })).toBeVisible()
      const box = (await menu.boundingBox())!
      expect(box.y).toBeGreaterThan(844 / 2)
      await menu.getByRole('button', { name: 'Costs' }).tap()
      await expect(page.getByText('Total trip spend').first()).toBeVisible()
    })
  })
})
