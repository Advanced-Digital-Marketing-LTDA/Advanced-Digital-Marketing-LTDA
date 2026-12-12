import { BILINGUAL_SEO_PT } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(BILINGUAL_SEO_PT) }
}
