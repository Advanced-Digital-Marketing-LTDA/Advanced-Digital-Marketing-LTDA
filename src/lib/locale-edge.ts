/**
 * Visitor country, from the `CF-IPCountry` header Cloudflare adds to every
 * request it proxies. Cloudflare sends `XX` when it does not know the country.
 * Someone who reaches the server directly can send any value, so use it only
 * for the Portuguese suggestion, never for access control.
 */
export function countryFromCloudflare(headers: Headers): string | undefined {
  const country = headers.get('cf-ipcountry')?.trim().toUpperCase()
  if (!country) {
    console.error('[visitor-country] Request without a CF-IPCountry header. Check that Cloudflare proxies this host with IP Geolocation on.')
    return undefined
  }
  return country
}
