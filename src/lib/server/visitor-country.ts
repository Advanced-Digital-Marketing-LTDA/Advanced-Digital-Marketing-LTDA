/**
 * Visitor country from the client IP, looked up on this server in the free
 * DB-IP Country Lite database (CC BY 4.0, credited in the privacy policy).
 * DB-IP publishes one file a month. The server downloads it at startup, checks
 * daily for a new month's file, and keeps it in memory.
 */
import { BlockList, isIP } from 'node:net'
import { gunzipSync } from 'node:zlib'
import { Reader, type CountryResponse } from 'maxmind'
import { clientIpAddress } from './client-ip'

const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000
const DOWNLOAD_TIMEOUT_MS = 60 * 1000

const privateAddresses = new BlockList()
for (const [network, prefix] of [['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16]] as const) {
  privateAddresses.addSubnet(network, prefix, 'ipv4')
}
for (const [network, prefix] of [['::1', 128], ['fc00::', 7], ['fe80::', 10]] as const) {
  privateAddresses.addSubnet(network, prefix, 'ipv6')
}

let database: { month: string; reader: Reader<CountryResponse> } | undefined

/** Downloads this month's database unless it is already loaded. A failure is logged and leaves the loaded data as it is. */
export async function refreshCountryDatabase(now = new Date()): Promise<void> {
  const month = now.toISOString().slice(0, 7)
  if (database?.month === month) return
  try {
    const response = await fetch(`https://download.db-ip.com/free/dbip-country-lite-${month}.mmdb.gz`, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) })
    if (!response.ok) throw new Error(`DB-IP answered ${response.status}`)
    database = { month, reader: new Reader<CountryResponse>(gunzipSync(Buffer.from(await response.arrayBuffer()))) }
  } catch (error) {
    console.error(`[visitor-country] Could not load the ${month} country database (in use: ${database?.month ?? 'none'})`, error)
  }
}

export function startCountryDatabaseUpdates(): void {
  void refreshCountryDatabase()
  setInterval(() => void refreshCountryDatabase(), CHECK_INTERVAL_MS).unref()
}

/** ISO country code of the visitor, or undefined when it is unknown. */
export function visitorCountry(getClientAddress: () => string): string | undefined {
  let address: string
  try {
    address = clientIpAddress(getClientAddress)
  } catch (error) {
    console.error('[visitor-country] No visitor address', error)
    return undefined
  }
  const family = isIP(address)
  if (family === 0 || privateAddresses.check(address, family === 6 ? 'ipv6' : 'ipv4')) {
    console.error('[visitor-country] The visitor address is private or invalid. Check ADDRESS_HEADER and XFF_DEPTH.')
    return undefined
  }
  return database?.reader.get(address)?.country?.iso_code
}
