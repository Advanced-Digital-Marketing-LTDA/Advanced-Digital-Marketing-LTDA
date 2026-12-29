import { WEBSITE_MIGRATION_ARTICLE } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(WEBSITE_MIGRATION_ARTICLE) }
}
