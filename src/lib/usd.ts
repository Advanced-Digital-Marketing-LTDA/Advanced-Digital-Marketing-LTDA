/**
 * Parses a USD amount typed the American way: "500", "1234.56", "5,000",
 * "5,000.50". Commas count only as well-formed thousands groups; anything else
 * is rejected rather than guessed. Values with more than two decimal places
 * are rejected rather than silently rounded.
 */
import { MAX_MONTHLY_AD_SPEND } from './catalog'

export function parseUSDInput(value: string): number | undefined {
  const raw = value.trim()
  if (!raw) return undefined
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(raw)) return undefined
  const number = Number(raw.replaceAll(',', ''))
  // Same bound as the server validators (shared MAX_MONTHLY_AD_SPEND), so the
  // form and the checkout cannot drift.
  return Number.isFinite(number) && number >= 0 && number <= MAX_MONTHLY_AD_SPEND ? number : undefined
}
