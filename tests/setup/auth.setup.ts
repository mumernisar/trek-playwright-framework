import { existsSync } from 'node:fs'
import { test as setup, expect, request, type APIRequestContext } from '@playwright/test'
import { TrekApi } from '../../src/api/TrekApi'
import { ADMIN, ADMIN_STATE, BASE_URL, USER, USER_STATE } from '../../src/env'

setup.describe.configure({ mode: 'serial' }) // the admin creates the normal user

/**
 * Signs in once and saves the session, so no other test has to.
 * TREK allows only 10 logins per 15 minutes, so a saved session is reused while it still works.
 */
async function savedSessionWorks(file: string) {
  if (!existsSync(file)) return false
  const saved = await request.newContext({ baseURL: BASE_URL, storageState: file })
  const ok = (await saved.get('/api/auth/me')).ok()
  await saved.dispose()
  return ok
}

const login = (context: APIRequestContext, email: string, password: string) =>
  context.post('/api/auth/login', { data: { email, password } })

async function prepareAccount(context: APIRequestContext) {
  const api = new TrekApi(context)
  await api.setSetting('default_currency', 'USD')
  await api.setSetting('language', 'en')
  await api.dismissNotices()
}

setup('sign in as admin', async ({ request: context }) => {
  if (await savedSessionWorks(ADMIN_STATE)) return

  let response = await login(context, ADMIN.email, ADMIN.password)
  if (!response.ok()) {
    // Fresh database: TREK forces the first admin to replace the boot password.
    response = await login(context, ADMIN.email, ADMIN.bootPassword)
    expect(response.ok(), await response.text()).toBeTruthy()
    const change = await context.put('/api/auth/me/password', {
      data: { current_password: ADMIN.bootPassword, new_password: ADMIN.password },
    })
    expect(change.ok(), await change.text()).toBeTruthy()
  }
  await prepareAccount(context)
  await context.storageState({ path: ADMIN_STATE })
})

setup('sign in as a normal user', async ({ request: context }) => {
  if (await savedSessionWorks(USER_STATE)) return

  const admin = await request.newContext({ baseURL: BASE_URL, storageState: ADMIN_STATE })
  const { username, email, password } = USER
  const created = await admin.post('/api/admin/users', { data: { username, email, password, role: 'user' } })
  expect([201, 409], await created.text()).toContain(created.status()) // 409: already there
  await admin.dispose()

  expect((await login(context, email, password)).ok()).toBeTruthy()
  await prepareAccount(context)
  await context.storageState({ path: USER_STATE })
})
