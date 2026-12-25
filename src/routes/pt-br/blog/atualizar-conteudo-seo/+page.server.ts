import { CONTENT_REFRESH_PT } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(CONTENT_REFRESH_PT) }
}
