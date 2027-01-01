import { LOCALE_CURRENCY, optionPrice } from './catalog'
import { absoluteUrl, LOCALE_ROUTES, type Locale } from './locale'
import { SERVICE_CONTENT, SERVICE_META, SERVICE_ROUTES, type SubserviceId } from './services'

/** schema.org data for a subservice page, with an offer for each option that has a fixed one-time price. */
export function serviceSchema(locale: Locale, service: SubserviceId) {
  const url = absoluteUrl(SERVICE_ROUTES[service][locale])
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: SERVICE_CONTENT[locale][service].options[0].name,
    serviceType: SERVICE_CONTENT[locale][service].navLabel,
    description: SERVICE_META[locale][service].description,
    url,
    provider: {
      '@type': 'Organization',
      name: 'Advanced Digital Marketing LTDA',
      url: absoluteUrl(LOCALE_ROUTES.home['en-US']),
      founder: { '@type': 'Person', name: 'Andrew Philip Weilbacher', url: absoluteUrl(LOCALE_ROUTES.about[locale]) },
    },
    offers: SERVICE_CONTENT[locale][service].options.flatMap(({ name, priceBRL }) =>
      priceBRL === null ? [] : [{ '@type': 'Offer', name, price: optionPrice(locale, priceBRL), priceCurrency: LOCALE_CURRENCY[locale], url }],
    ),
  }
}

/** JSON for a script element: no `<`, so no text in it can close the element. */
export function serviceSchemaJson(schema: unknown): string {
  return JSON.stringify(schema).replaceAll('<', String.raw`\u003c`)
}
