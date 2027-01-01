import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { BRL_USD_REFERENCE_RATE, formatOptionPrice, formatPrice, LOCALE_CURRENCY, optionPrice } from './catalog'
import { LOCALES, SITE_ORIGIN } from './locale'
import { serviceSchema, serviceSchemaJson } from './service-schema'
import { SERVICE_CONTENT, SERVICE_ROUTES, SUBSERVICE_IDS } from './services'

describe('service schema', () => {
  it('offers exactly the fixed prices the page shows, in the page currency', () => {
    fc.assert(fc.property(fc.constantFrom(...SUBSERVICE_IDS), fc.constantFrom(...LOCALES), (service, locale) => {
      const schema = serviceSchema(locale, service)
      const shown = SERVICE_CONTENT[locale][service].options.flatMap((option) => (option.priceBRL === null ? [] : [formatOptionPrice(locale, option.priceBRL)]))
      expect(schema.offers.map((offer) => formatPrice(locale, offer.price))).toEqual(shown)
      for (const offer of schema.offers) expect(offer.priceCurrency).toBe(LOCALE_CURRENCY[locale])
      expect(schema.url).toBe(`${SITE_ORIGIN}${SERVICE_ROUTES[service][locale]}`)
    }))
  })

  it('keeps the reais price at the reference rate over the dollar price', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 1_000_000 }), fc.integer({ min: 1, max: 1_000_000 }), (price, rise) => {
      expect(optionPrice('pt-BR', price)).toBeCloseTo(optionPrice('en-US', price) * BRL_USD_REFERENCE_RATE, 6)
      for (const locale of LOCALES) expect(optionPrice(locale, price + rise)).toBeGreaterThan(optionPrice(locale, price))
    }))
  })

  it('serializes any text without closing its script element, and loses none of it', () => {
    const text = fc.oneof(fc.string(), fc.string().map((value) => `</script>${value}<!--`))
    fc.assert(fc.property(fc.dictionary(fc.string(), text), (value) => {
      const json = serviceSchemaJson(value)
      expect(json).not.toContain('<')
      expect(JSON.stringify(JSON.parse(json))).toBe(JSON.stringify(value))
    }))
  })
})
