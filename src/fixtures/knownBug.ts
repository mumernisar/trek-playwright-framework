import { test } from '@playwright/test'
import { SHOW_BUGS, TARGET } from '../env'

/**
 * Marks a bug that exists in 4.3.2 and is fixed in 4.3.3.
 *
 * On 4.3.2 Playwright then EXPECTS the test to fail, so CI stays green while the bug
 * exists, and turns red if it ever stops failing. SHOW_BUGS=1 shows the real failure.
 *
 * Call it right before the assertion that proves the bug, never at the top of the test:
 * an expected failure accepts ANY failure, so a broken setup step would look like a bug found.
 */
export function knownBug(reference: `${'issues' | 'pull'}/${number}`) {
  test.info().annotations.push({ type: 'issue', description: `https://github.com/liketrek/TREK/${reference}` })
  if (!SHOW_BUGS) test.fail(TARGET === 'old', `Known bug in 4.3.2: ${reference}`)
}

/** The same, for a bug we found ourselves that is still present in both 4.3.2 and 4.3.3. */
export function openBug(id: `DEF-${string}`) {
  test.info().annotations.push({ type: 'defect', description: `docs/defects/${id}.md` })
  if (!SHOW_BUGS) test.fail(true, `Open bug, found by us: ${id}`)
}
