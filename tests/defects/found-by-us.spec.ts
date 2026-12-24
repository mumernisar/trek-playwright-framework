import { evidence } from '../../src/fixtures/evidence'
import { openBug } from '../../src/fixtures/knownBug'
import { expect, test } from '../../src/fixtures/test'

/** Found in our own exploratory session. Present in 4.3.2 and in 4.3.3. */
test.describe('Defects found by us', { tag: ['@defect', '@regression'] }, () => {
  test('TC-54 a place cannot be saved outside the world', async ({ page, planner, trip }) => {
    await planner.goto(trip.id)
    await planner.addPlaceButton.click()
    await planner.placeName.fill('Nowhere')
    await planner.latitude.fill('999') // latitude only goes from -90 to 90
    await planner.longitude.fill('999')
    const answer = page.waitForResponse(r => /\/places$/.test(r.url()) && r.request().method() === 'POST', { timeout: 3000 }).catch(() => null)
    await planner.savePlace.click()
    const status = (await answer)?.status() // undefined when the form blocks it, which would also be right
    await evidence(page, 'DEF-05', planner.place('Nowhere'), true)
    openBug('DEF-05')
    expect(status).not.toBe(201)
  })

  test('TC-55 a tick box tells screen readers what it is for', async ({ page, api, packing, trip }) => {
    await api.addPackingItem(trip.id, { name: 'Passport' })
    await packing.goto(trip.id)
    await expect(packing.tickBox('Passport')).toBeVisible()
    await evidence(page, 'DEF-06', packing.tickBox('Passport'), true)
    openBug('DEF-06')
    await expect(packing.tickBox('Passport')).toHaveAccessibleName(/.+/)
  })

  test('TC-56 a trip cannot use a currency that does not exist', async ({ api }) => {
    const response = await api.request.post('/api/trips', { data: { title: 'Bad currency', currency: 'NOPE' } })
    const status = response.status()
    if (status === 201) await api.deleteTrip((await response.json()).trip.id)
    openBug('DEF-07')
    expect(status).toBe(400)
  })
})
