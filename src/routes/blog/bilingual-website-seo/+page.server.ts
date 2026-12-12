import { BILINGUAL_SEO_ARTICLE } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(BILINGUAL_SEO_ARTICLE) }
}
