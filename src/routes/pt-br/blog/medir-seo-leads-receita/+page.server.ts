import { MEASURE_SEO_LEADS_REVENUE_PT } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(MEASURE_SEO_LEADS_REVENUE_PT) }
}
