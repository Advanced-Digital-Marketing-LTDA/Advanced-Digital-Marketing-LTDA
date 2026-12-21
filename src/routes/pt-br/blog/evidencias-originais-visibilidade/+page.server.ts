import { ORIGINAL_EVIDENCE_PT } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(ORIGINAL_EVIDENCE_PT) }
}
