import { VERIFIABLE_BRAND_FACTS_PT } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(VERIFIABLE_BRAND_FACTS_PT) }
}
