import type { Locator, Page } from '@playwright/test'

export type TripTab = 'Plan' | 'Transports' | 'Bookings' | 'Lists' | 'Costs' | 'Files' | 'Collab'

/** The trip page: its tabs, the day plan, the place list and the map. */
export class TripPlannerPage {
  readonly addPlaceButton: Locator
  readonly placeName: Locator
  readonly latitude: Locator
  readonly longitude: Locator
  readonly savePlace: Locator
  readonly searchPlaces: Locator
  readonly map: Locator
  readonly pins: Locator
  readonly shareButton: Locator

  constructor(readonly page: Page) {
    this.addPlaceButton = page.getByRole('button', { name: 'Add Place/Activity' }).first() // an empty trip shows a second one
    this.placeName = page.getByPlaceholder('e.g. Eiffel Tower')
    this.latitude = page.getByPlaceholder('Latitude (e.g. 48.8566)')
    this.longitude = page.getByPlaceholder('Longitude (e.g. 2.3522)')
    this.savePlace = page.getByRole('button', { name: 'Add', exact: true })
    this.searchPlaces = page.getByPlaceholder('Search places...')
    this.map = page.locator('.leaflet-container')
    this.pins = page.locator('.leaflet-marker-pane .leaflet-marker-icon')
    this.shareButton = page.getByRole('button', { name: 'Share' })
  }

  async goto(tripId: number) {
    await this.page.goto(`/trips/${tripId}`)
    await this.tab('Plan').waitFor()
  }

  tab(name: TripTab) {
    return this.page.getByRole('button', { name, exact: true }).first()
  }

  async openTab(name: TripTab) {
    await this.tab(name).click()
  }

  place(name: string) {
    return this.page.getByRole('option', { name })
  }

  day(number: number) {
    return this.page.getByRole('button', { name: new RegExp(`^${number} Day ${number}\\b`) })
  }

  async addPlace(name: string, latitude: number, longitude: number) {
    await this.addPlaceButton.click()
    await this.placeName.fill(name)
    await this.latitude.fill(String(latitude))
    await this.longitude.fill(String(longitude))
    const saved = this.page.waitForResponse(r => /\/places$/.test(r.url()) && r.request().method() === 'POST')
    await this.savePlace.click()
    await saved
  }

  /** Coordinates shown in the details card that opens for a selected place. */
  placeDetails(latitude: number) {
    return this.page.getByText(latitude.toFixed(6))
  }

  /** Drags the empty map sideways, the way a visitor pans it. */
  async panMap(dx: number, dy: number) {
    const box = (await this.map.boundingBox())!
    const x = box.x + box.width / 2
    const y = box.y + box.height * 0.8
    await this.page.mouse.move(x, y)
    await this.page.mouse.down()
    await this.page.mouse.move(x + dx, y + dy, { steps: 12 })
    await this.page.mouse.up()
  }
}
