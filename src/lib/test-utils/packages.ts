/** Generated packages of the services the checkout sells, for property tests. */
import fc from 'fast-check'
import { SERVICES, isSubscribable, type CatalogServiceId } from '$lib/catalog'

const sellable = Object.values(SERVICES).filter(isSubscribable)
const oneTimeIds = sellable.filter(({ pricing }) => pricing.kind === 'one-time').map(({ id }) => id)
const monthlyIds = sellable.filter(({ pricing }) => pricing.kind !== 'one-time').map(({ id }) => id)

export const isOneTime = (id: CatalogServiceId) => oneTimeIds.includes(id)

/** No ad spend for every service, so the ads services are charged their minimum. */
export const NO_AD_SPEND = Object.fromEntries(sellable.map(({ id }) => [id, { monthlyAdSpend: 0 }]))

const someOf = (ids: CatalogServiceId[]) => fc.oneof(fc.constant([]), fc.uniqueArray(fc.constantFrom(...ids), { minLength: 1 }))

/** Half the packages lack one-time services and half lack monthly ones, so each kind is also sold alone. */
export const packages = fc
  .tuple(someOf(oneTimeIds), someOf(monthlyIds))
  .map((parts) => parts.flat())
  .filter((ids) => ids.length > 0)
