import type { BrowserContext, Page } from '@playwright/test'

export type Rates = Record<string, number>
/** Units of each currency per 1 EUR. Fixed, so no result depends on today's market. */
export const FIXED_RATES: Rates = { EUR: 1, USD: 1.1551, GBP: 0.85, JPY: 160, PKR: 320, AUD: 1.75, VND: 29000 }

const json = (body: unknown) => ({ json: body, headers: { 'access-control-allow-origin': '*' } })

export async function mockExchangeRates(target: Page | BrowserContext, rates: Rates = FIXED_RATES) {
  await target.route('https://api.frankfurter.dev/**', route => {
    const base = new URL(route.request().url()).searchParams.get('base') ?? 'EUR'
    const quotes = Object.keys(rates).filter(quote => quote !== base)
    return route.fulfill(json(quotes.map(quote => ({ date: '2026-12-01', base, quote, rate: rates[quote] / rates[base] }))))
  })
}

/** Replaces the online map with a plain background: faster, and the same on every run. */
export async function mockMapTiles(target: Page | BrowserContext) {
  const emptyStyle = {
    version: 8,
    sources: {},
    layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#dfe8ee' } }],
  }
  await target.route('https://tiles.openfreemap.org/**', route =>
    route.request().url().includes('/styles/') ? route.fulfill(json(emptyStyle)) : route.abort(),
  )
  await target.route(/tile\.openstreetmap|basemaps\.cartocdn|arcgisonline/, route => route.abort())
}
