import { ORIGINAL_EVIDENCE_ARTICLE } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(ORIGINAL_EVIDENCE_ARTICLE) }
}
