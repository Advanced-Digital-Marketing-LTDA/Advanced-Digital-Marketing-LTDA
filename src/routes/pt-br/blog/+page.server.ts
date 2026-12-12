import { PT_BLOG_ARTICLES } from '$lib/server/blog'
import { publishedArticles } from '$lib/server/publishing'

export function load() {
  return {
    articles: publishedArticles(PT_BLOG_ARTICLES, new Date()).map(({ slug, title, category, description, published }) => ({ slug, title, category, description, published })),
  }
}
