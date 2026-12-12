import { llmsTxt } from '$lib/server/publishing'

export function GET() {
  return new Response(llmsTxt(new Date()), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
