import { request, type APIRequestContext } from '@playwright/test'
import { BASE_URL, USER_STATE } from '../../src/env'
import { expect, ownAddress, test } from '../../src/fixtures/test'

test.describe('REST API', { tag: ['@api', '@regression'] }, () => {
  // Two extra sessions that only read or get refused, so the tests can safely share them.
  let visitor: APIRequestContext
  let other: APIRequestContext
  test.beforeAll(async () => {
    visitor = await request.newContext({ baseURL: BASE_URL })
    other = await request.newContext({ baseURL: BASE_URL, storageState: USER_STATE })
  })
  test.afterAll(async () => {
    await visitor.dispose()
    await other.dispose()
  })

  test('TC-34 trip life cycle: POST, GET, PUT, DELETE', { tag: '@smoke' }, async ({ api: { request }, uniqueName }) => {
    const title = uniqueName('API trip')
    const created = await request.post('/api/trips', { data: { title, currency: 'EUR' } })
    expect(created.status()).toBe(201)
    const { id } = (await created.json()).trip

    const read = await request.get(`/api/trips/${id}`)
    expect(read.status()).toBe(200)
    expect((await read.json()).trip).toMatchObject({ id, title, currency: 'EUR' })

    const updated = await request.put(`/api/trips/${id}`, { data: { title: `${title} v2` } })
    expect(updated.status()).toBe(200)
    expect((await updated.json()).trip.title).toBe(`${title} v2`)

    expect((await request.delete(`/api/trips/${id}`)).ok()).toBeTruthy()
    expect((await request.get(`/api/trips/${id}`)).status()).toBe(404)
  })

  test('TC-35 expense life cycle: POST, GET, PUT, DELETE', async ({ api, trip }) => {
    const url = `/api/trips/${trip.id}/budget`
    const expense = await api.addExpense(trip.id, { name: 'Tent', total_price: 80, currency: 'EUR' })
    const list = async () => (await (await api.request.get(url)).json()).items as { id: number; name: string }[]
    expect(await list()).toEqual([expect.objectContaining({ id: expense.id, name: 'Tent' })])

    const updated = await api.request.put(`${url}/${expense.id}`, { data: { name: 'Big tent' } })
    expect(updated.ok()).toBeTruthy()
    expect((await list())[0].name).toBe('Big tent')

    expect((await api.request.delete(`${url}/${expense.id}`)).ok()).toBeTruthy()
    expect(await list()).toEqual([])
  })

  test('TC-36 PATCH stars a file and stars it off again', async ({ api, trip }) => {
    const file = await api.uploadFile(trip.id, { name: 'visa.txt', mimeType: 'text/plain', buffer: Buffer.from('visa') })
    const star = async () => {
      const response = await api.request.patch(`/api/trips/${trip.id}/files/${file.id}/star`)
      expect(response.status()).toBe(200)
      return Boolean((await response.json()).file.starred)
    }
    expect(await star()).toBe(true)
    expect(await star()).toBe(false)
  })

  test('TC-37 requests without a session get 401', async () => {
    for (const path of ['/api/trips', '/api/auth/me', '/api/admin/users']) {
      expect.soft((await visitor.get(path)).status(), path).toBe(401)
    }
  })

  test('TC-38 one user cannot read, change or delete another user\'s trip', async ({ trip }) => {
    const url = `/api/trips/${trip.id}`
    expect.soft((await other.get(url)).status()).toBe(404)
    expect.soft((await other.put(url, { data: { title: 'Mine now' } })).status()).toBe(404)
    expect.soft((await other.delete(url)).status()).toBe(404)
    expect.soft((await other.get('/api/admin/users')).status()).toBe(403)
  })

  test('TC-39 a trip without a title gets 400', async ({ api: { request } }) => {
    const response = await request.post('/api/trips', { data: { currency: 'EUR' } })
    expect(response.status()).toBe(400)
  })

  test('TC-40 the 11th login attempt in a row is blocked', async () => {
    const attacker = await request.newContext({ baseURL: BASE_URL, extraHTTPHeaders: { 'X-Forwarded-For': ownAddress() } })
    const statuses: number[] = []
    for (let i = 0; i < 11; i++) {
      const response = await attacker.post('/api/auth/login', { data: { email: 'nobody@trek.test', password: `guess-${i}` } })
      statuses.push(response.status())
    }
    expect(statuses).toEqual([...Array(10).fill(401), 429])
    await attacker.dispose()
  })
})
