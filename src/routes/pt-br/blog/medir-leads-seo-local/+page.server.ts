import { LOCAL_SEO_LEADS_PT } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(LOCAL_SEO_LEADS_PT) }
}
