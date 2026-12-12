import { SEARCH_CONSOLE_PRIORITIES_ARTICLE } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(SEARCH_CONSOLE_PRIORITIES_ARTICLE) }
}
