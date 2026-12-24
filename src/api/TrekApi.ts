import { VERSION } from '../env'
import { expect, type APIRequestContext, type APIResponse } from '@playwright/test'

export type Trip = { id: number; title: string; currency: string; [key: string]: unknown }
export type Place = { id: number; name: string; [key: string]: unknown }
export type PackingItem = { id: number; name: string; checked: number | boolean; category: string | null }
export type Expense = { id: number; name: string; total_price: number; currency: string | null; [key: string]: unknown }
export type User = { id: number; username: string; email: string; role: string; must_change_password?: boolean }

/** Fails with the server's own message, so a broken setup step is easy to read. */
async function body<T>(response: APIResponse): Promise<T> {
  expect(response.ok(), `${response.url()} answered ${response.status()}: ${await response.text()}`).toBeTruthy()
  return response.json() as Promise<T>
}

/**
 * Small client for TREK's REST API. Tests use it to prepare data quickly, so that
 * the browser part of a test covers only the thing being tested.
 */
export class TrekApi {
  constructor(readonly request: APIRequestContext) {}

  async me() {
    return (await body<{ user: User }>(await this.request.get('/api/auth/me'))).user
  }

  async createTrip(data: { title: string; currency?: string; description?: string; start_date?: string; end_date?: string }) {
    return (await body<{ trip: Trip }>(await this.request.post('/api/trips', { data }))).trip
  }

  async listTrips() {
    return (await body<{ trips: Trip[] }>(await this.request.get('/api/trips'))).trips
  }

  async deleteTrip(id: number) {
    await this.request.delete(`/api/trips/${id}`)
  }

  async addPlace(tripId: number, data: { name: string; lat?: number; lng?: number; [key: string]: unknown }) {
    return (await body<{ place: Place }>(await this.request.post(`/api/trips/${tripId}/places`, { data }))).place
  }

  async addPackingItem(tripId: number, data: { name: string; category?: string }) {
    return (await body<{ item: PackingItem }>(await this.request.post(`/api/trips/${tripId}/packing`, { data }))).item
  }

  async addExpense(tripId: number, data: { name: string; total_price: number; currency?: string; exchange_rate?: number; [key: string]: unknown }) {
    const me = await this.me()
    return (
      await body<{ item: Expense }>(
        await this.request.post(`/api/trips/${tripId}/budget`, {
          data: {
            category: 'accommodation',
            payers: [{ user_id: me.id, amount: data.total_price }],
            member_ids: [me.id],
            ...data,
          },
        }),
      )
    ).item
  }

  async uploadFile(tripId: number, file: { name: string; mimeType: string; buffer: Buffer }) {
    return (await body<{ file: { id: number; starred: number; original_name: string } }>(
      await this.request.post(`/api/trips/${tripId}/files`, { multipart: { file } }),
    )).file
  }

  async createShareLink(tripId: number, options: Record<string, boolean> = {}) {
    const data = { share_map: true, share_bookings: true, share_packing: true, share_budget: true, share_collab: false, ...options }
    return (await body<{ token: string }>(await this.request.post(`/api/trips/${tripId}/share-link`, { data }))).token
  }

  async setSetting(key: string, value: unknown) {
    await body(await this.request.put('/api/settings', { data: { key, value } }))
  }

  /** Closes every "what's new" notice for this user, so it never covers the page. */
  async dismissNotices() {
    for (let round = 0; round < 5; round++) {
      const response = await this.request.get('/api/system-notices/active', {
        params: { supports: 'release', ui: VERSION }, // without these the release popup is left out of the answer
      })
      const notices = (await response.json()) as { id: string }[]
      if (!notices.length) return
      for (const { id } of notices) await this.request.post(`/api/system-notices/${id}/dismiss`)
    }
  }
}
