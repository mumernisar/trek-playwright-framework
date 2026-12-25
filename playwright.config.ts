import { defineConfig, devices } from '@playwright/test'
import { ADMIN_STATE, BASE_URL, TARGET, VERSION } from './src/env'

const evidence = process.env.EVIDENCE === '1' // record everything, not only failures
const slowMachine = !!process.env.CI // WebKit needs about twice as long on GitHub's machines
const signedIn = { storageState: ADMIN_STATE }
const everyBrowser = /tests\/((ui|mocking|coded|ai-generated|defects|codegen)\/.*|seed)\.spec\.ts/

export default defineConfig({
  testDir: './tests',
  outputDir: `test-results/${TARGET}`,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : Number(process.env.WORKERS ?? 2),
  timeout: slowMachine ? 90_000 : 30_000,
  expect: { timeout: slowMachine ? 15_000 : 8_000, toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' } },
  metadata: { 'TREK version': VERSION },
  reporter: [
    ['list'],
    ['html', { outputFolder: `playwright-report/${TARGET}`, open: 'never', title: `TREK ${VERSION}` }],
    ['json', { outputFile: `results/${TARGET}.json` }],
  ],
  snapshotPathTemplate: '{testDir}/visual/baselines/{platform}/{arg}{ext}',
  use: {
    baseURL: BASE_URL,
    locale: 'en-US',
    timezoneId: 'UTC',
    actionTimeout: slowMachine ? 30_000 : 10_000,
    launchOptions: { slowMo: Number(process.env.SLOW ?? 0) },
    serviceWorkers: 'block', // TREK's offline cache would answer requests before our mocks do
    screenshot: evidence ? 'on' : 'only-on-failure',
    trace: evidence ? 'on' : 'retain-on-failure',
    video: {
      mode: evidence ? 'on' : 'retain-on-failure',
      size: { width: 1280, height: 720 },
      show: { actions: { cursor: 'pointer', position: 'bottom' }, test: { level: 'step', position: 'top-left' } },
    },
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/, use: { video: 'off', trace: 'off' } },
    // The Google Chrome installed on the machine, not Playwright's own Chromium.
    { name: 'chrome', testMatch: everyBrowser, dependencies: ['setup'], use: { ...devices['Desktop Chrome'], channel: 'chrome', ...signedIn } },
    // Safari's engine.
    { name: 'webkit', testMatch: everyBrowser, dependencies: ['setup'], use: { ...devices['Desktop Safari'], ...signedIn } },
    { name: 'api', testMatch: /tests\/api\/.*\.spec\.ts/, dependencies: ['setup'], use: { video: 'off' } },
    // Chromium's version is fixed by package.json. Chrome updates itself, which would change the screenshots.
    { name: 'visual', testMatch: /tests\/visual\/.*\.spec\.ts/, dependencies: ['setup'], use: { ...devices['Desktop Chrome'], ...signedIn } },
    { name: 'responsive', testMatch: /tests\/responsive\/.*\.spec\.ts/, dependencies: ['setup'], use: { ...devices['Desktop Chrome'], ...signedIn } },
    ...(process.env.DEMO
      ? [{ name: 'demo', testMatch: /tests\/demo\/.*\.spec\.ts/, dependencies: ['setup'], timeout: 240_000, use: { ...devices['Desktop Chrome'], channel: 'chrome', ...signedIn, video: 'off' as const, trace: 'off' as const, launchOptions: { slowMo: 250 } } }]
      : []),
    // Firefox runs in GitHub Actions only.
    ...(process.env.CI
      ? [{ name: 'firefox', testMatch: everyBrowser, dependencies: ['setup'], use: { ...devices['Desktop Firefox'], ...signedIn } }]
      : []),
  ],
})
