import { mkdirSync } from 'node:fs'
import { test, type Locator, type Page } from '@playwright/test'
import { TARGET } from '../env'

/**
 * In an evidence run (EVIDENCE=1) saves a screenshot for the report and the dashboard,
 * with a coloured frame around the part to look at. Does nothing in a normal run.
 */
export async function evidence(page: Page, name: string, focus?: Locator) {
  if (process.env.EVIDENCE !== '1' || test.info().project.name !== 'chrome') return
  await page.waitForTimeout(1200) // let animations finish, for the picture only
  const colour = TARGET === 'old' ? '#e5484d' : '#30a46c'
  if (focus && (await focus.count())) {
    await focus.first().evaluate((el, c) => {
      el.style.outline = `4px solid ${c}`
      el.style.outlineOffset = '4px'
    }, colour)
  }
  mkdirSync('docs/evidence', { recursive: true })
  await page.screenshot({ path: `docs/evidence/${name}-${TARGET}.png` })
}
