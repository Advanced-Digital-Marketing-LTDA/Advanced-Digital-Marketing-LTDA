import { sitemapXml } from '$lib/server/publishing'

export function GET() {
  return new Response(sitemapXml(new Date()), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
