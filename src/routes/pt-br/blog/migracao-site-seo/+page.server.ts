import { WEBSITE_MIGRATION_PT } from '$lib/server/blog'
import { publishedArticle } from '$lib/server/publishing'

export function load() {
  return { article: publishedArticle(WEBSITE_MIGRATION_PT) }
}
