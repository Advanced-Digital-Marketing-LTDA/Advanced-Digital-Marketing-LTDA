import { EVALUATE_SEO_PARTNER_ARTICLE } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(EVALUATE_SEO_PARTNER_ARTICLE) }
}
