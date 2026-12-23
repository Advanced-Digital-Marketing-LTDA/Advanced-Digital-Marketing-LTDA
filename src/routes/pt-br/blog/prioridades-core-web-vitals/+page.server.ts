import { CORE_WEB_VITALS_PT } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(CORE_WEB_VITALS_PT) }
}
