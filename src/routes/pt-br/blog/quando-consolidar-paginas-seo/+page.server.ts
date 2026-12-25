import { MERGE_SEO_PAGES_PT } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(MERGE_SEO_PAGES_PT) }
}
