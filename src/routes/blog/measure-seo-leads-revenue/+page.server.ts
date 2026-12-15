import { MEASURE_SEO_LEADS_REVENUE_ARTICLE } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(MEASURE_SEO_LEADS_REVENUE_ARTICLE) }
}
