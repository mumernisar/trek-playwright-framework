import { expect, test } from '../../src/fixtures/test'

test.describe('Packing list', { tag: '@regression' }, () => {
  test.beforeEach(async ({ api, trip, packing }) => {
    await api.addPackingItem(trip.id, { name: 'Passport', category: 'Documents' })
    await api.addPackingItem(trip.id, { name: 'Charger', category: 'Documents' })
    await packing.goto(trip.id)
  })

  test('TC-17 add an item with the keyboard', async ({ packing }) => {
    await packing.addItem('Rain jacket')
    await expect(packing.item('Rain jacket')).toBeVisible()
  })

  test('TC-18 ticking items moves the progress', { tag: '@smoke' }, async ({ packing }) => {
    await expect(packing.progress).toHaveText('0%')
    await packing.toggle('Passport')
    await expect(packing.progress).toHaveText('50%')
    await packing.toggle('Charger')
    await expect(packing.allPacked).toBeVisible()
    await expect(packing.progress).toBeHidden()
  })

  test('TC-19 the Open and Done filters split the list', async ({ packing }) => {
    await packing.toggle('Passport')
    await packing.filter('Open').click()
    await expect(packing.item('Charger')).toBeVisible()
    await expect(packing.item('Passport')).toBeHidden()
    await packing.filter('Done').click()
    await expect(packing.item('Passport')).toBeVisible()
    await expect(packing.item('Charger')).toBeHidden()
  })

  test('TC-20 delete an item', async ({ packing }) => {
    await packing.deleteItem('Charger')
    await expect(packing.item('Charger')).toHaveCount(0)
    await expect(packing.item('Passport')).toBeVisible()
  })
})
