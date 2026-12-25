import { randomUUID } from 'node:crypto'
import { test as base, expect, request, type BrowserContext } from '@playwright/test'
import { TrekApi, type Trip } from '../api/TrekApi'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { NavBar } from '../components/NavBar'
import { closeReleasePopupWhenShown } from '../components/ReleasePopup'
import { ShareDialog } from '../components/ShareDialog'
import { ADMIN_STATE, BASE_URL } from '../env'
import { mockExchangeRates, mockMapTiles } from '../mocks/external'
import { AdminPage } from '../pages/AdminPage'
import { CostsPage } from '../pages/CostsPage'
import { DashboardPage } from '../pages/DashboardPage'
import { FilesPage } from '../pages/FilesPage'
import { LoginPage } from '../pages/LoginPage'
import { PackingListPage } from '../pages/PackingListPage'
import { SettingsPage } from '../pages/SettingsPage'
import { SharedTripPage } from '../pages/SharedTripPage'
import { TodoPage } from '../pages/TodoPage'
import { TripPlannerPage } from '../pages/TripPlannerPage'

type TempUser = { username: string; email: string; password: string }

type Fixtures = {
  /** Set LIVE_MAP=1 to see the real map, for example in the demo. */
  stableNetwork: void
  api: TrekApi
  uniqueName: (label: string) => string
  /** A trip made through the API before the test and deleted after it, pass or fail. */
  trip: Trip
  /** A brand-new account, for tests that change personal settings. Deleted afterwards. */
  tempUser: TempUser
  /** A second browser window, signed in as `tempUser`. */
  tempUserContext: BrowserContext
  /** A visitor who is not signed in. */
  visitorContext: BrowserContext
  navBar: NavBar
  confirmDialog: ConfirmDialog
  shareDialog: ShareDialog
  loginPage: LoginPage
  dashboard: DashboardPage
  planner: TripPlannerPage
  costs: CostsPage
  packing: PackingListPage
  todo: TodoPage
  files: FilesPage
  settings: SettingsPage
  admin: AdminPage
}

/** A made-up client address. TREK counts login attempts per address, so tests cannot lock each other out. */
export const ownAddress = () =>
  `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`

async function prepare(context: BrowserContext) {
  await mockExchangeRates(context)
  if (!process.env.LIVE_MAP) await mockMapTiles(context)
}

export const test = base.extend<Fixtures>({
  stableNetwork: [
    async ({ context, page }, use) => {
      await prepare(context)
      await closeReleasePopupWhenShown(page)
      await use()
    },
    { auto: true },
  ],

  api: async ({}, use) => {
    const context = await request.newContext({ baseURL: BASE_URL, storageState: ADMIN_STATE })
    await use(new TrekApi(context))
    await context.dispose()
  },

  uniqueName: async ({}, use) => {
    await use(label => `${label} ${randomUUID().slice(0, 6)}`)
  },

  trip: async ({ api, uniqueName }, use) => {
    const trip = await api.createTrip({
      title: uniqueName('Hunza Road Trip'),
      currency: 'EUR',
      start_date: '2027-05-10',
      end_date: '2027-05-14',
    })
    await use(trip)
    await api.deleteTrip(trip.id)
  },

  tempUser: async ({ api }, use) => {
    const name = `temp${randomUUID().slice(0, 8)}`
    const user = { username: name, email: `${name}@trek.test`, password: 'Temp-Pass-2026!' }
    const created = await api.request.post('/api/admin/users', { data: { ...user, role: 'user' } })
    expect(created.status()).toBe(201)
    const id = (await created.json()).user.id
    await use(user)
    await api.request.delete(`/api/admin/users/${id}`)
  },

  tempUserContext: async ({ browser, tempUser }, use) => {
    const signIn = await request.newContext({ baseURL: BASE_URL, extraHTTPHeaders: { 'X-Forwarded-For': ownAddress() } })
    const { email, password } = tempUser
    expect((await signIn.post('/api/auth/login', { data: { email, password } })).ok()).toBeTruthy()
    await new TrekApi(signIn).dismissNotices()
    const context = await browser.newContext({ storageState: await signIn.storageState() })
    await signIn.dispose()
    await prepare(context)
    await use(context)
    await context.close()
  },

  visitorContext: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } })
    await prepare(context)
    await use(context)
    await context.close()
  },

  navBar: async ({ page }, use) => use(new NavBar(page)),
  confirmDialog: async ({ page }, use) => use(new ConfirmDialog(page)),
  shareDialog: async ({ page }, use) => use(new ShareDialog(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  dashboard: async ({ page }, use) => use(new DashboardPage(page)),
  planner: async ({ page }, use) => use(new TripPlannerPage(page)),
  costs: async ({ page }, use) => use(new CostsPage(page)),
  packing: async ({ page }, use) => use(new PackingListPage(page)),
  todo: async ({ page }, use) => use(new TodoPage(page)),
  files: async ({ page }, use) => use(new FilesPage(page)),
  settings: async ({ page }, use) => use(new SettingsPage(page)),
  admin: async ({ page }, use) => use(new AdminPage(page)),
})

export { expect, SharedTripPage }
