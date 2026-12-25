/**
 * Checkouts for products the site no longer sells: the one-time website builds
 * and the US$ 60 Hosting service. No new session is ever created for them, but
 * a customer can still pay one opened before the products were retired (Stripe
 * sessions stay open for 24 hours), so the completion pages must recognize it.
 */
import { authoritativeSubscriptionTotalUSD } from './pricing.ts'

const RETIRED_BUILDS_USD: ReadonlyMap<string, number> = new Map([
  ['website-build:website:new', 750],
  ['website-build:website:migration', 1500],
  ['website-build:ecommerce:new', 1500],
  ['website-build:ecommerce:migration', 3000],
])

const RETIRED_HOSTING_ID = 'hosting'
const RETIRED_HOSTING_USD = 60

/** Total of a package that included Hosting, or null when it did not. */
function retiredHostingPackageUSD(reference: string): number | null {
  const ids = reference.split('+')
  const others = ids.filter((id) => id !== RETIRED_HOSTING_ID)
  if (ids.length - others.length !== 1) return null
  if (others.length === 0) return RETIRED_HOSTING_USD
  const othersTotal = authoritativeSubscriptionTotalUSD(others.join('+'))
  return othersTotal === null ? null : othersTotal + RETIRED_HOSTING_USD
}

/** The USD total (a floor for ads packages) of a retired checkout, or null. */
export function retiredCheckoutTotalUSD(reference: string): number | null {
  return RETIRED_BUILDS_USD.get(reference) ?? retiredHostingPackageUSD(reference)
}
