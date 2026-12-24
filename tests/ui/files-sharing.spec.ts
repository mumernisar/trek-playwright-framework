import { readFileSync } from 'node:fs'
import { expect, SharedTripPage, test } from '../../src/fixtures/test'

const ticket = { name: 'bus-ticket.txt', mimeType: 'text/plain', buffer: Buffer.from('Seat 12A, Islamabad to Gilgit') }

test.describe('Trip files', { tag: '@regression' }, () => {
  test('TC-26 upload a file', async ({ files, trip }) => {
    await files.goto(trip.id)
    expect((await files.upload(ticket)).status()).toBe(201)
    await expect(files.row(ticket.name)).toBeVisible()
  })

  test('TC-27 a downloaded file has the same content', async ({ page, api, files, trip }) => {
    await api.uploadFile(trip.id, ticket)
    await files.goto(trip.id)
    const download = page.waitForEvent('download')
    await files.action(ticket.name, 'Download').click()
    expect(readFileSync(await (await download).path(), 'utf8')).toBe(ticket.buffer.toString())
  })
})

test.describe('Sharing a trip', { tag: '@regression' }, () => {
  test('TC-28 a visitor can open a share link without an account', { tag: '@smoke' }, async ({ planner, shareDialog, trip, visitorContext }) => {
    await planner.goto(trip.id)
    await planner.shareButton.click()
    const token = await shareDialog.createPublicLink()

    const shared = new SharedTripPage(await visitorContext.newPage())
    await shared.goto(token)
    await expect(shared.title(trip.title)).toBeVisible()
    await expect(shared.readOnlyNote).toBeVisible()
  })

  test('TC-29 a deleted share link stops working', async ({ api, trip, visitorContext }) => {
    const token = await api.createShareLink(trip.id)
    expect((await api.request.delete(`/api/trips/${trip.id}/share-link`)).ok()).toBeTruthy()
    const shared = new SharedTripPage(await visitorContext.newPage())
    await shared.goto(token)
    await expect(shared.expired).toBeVisible()
  })
})
