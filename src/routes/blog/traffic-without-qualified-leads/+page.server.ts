import { TRAFFIC_WITHOUT_LEADS_ARTICLE } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(TRAFFIC_WITHOUT_LEADS_ARTICLE) }
}
