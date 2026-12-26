import { LOCAL_SEO_LEADS_ARTICLE } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(LOCAL_SEO_LEADS_ARTICLE) }
}
