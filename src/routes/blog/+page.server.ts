import { BLOG_ARTICLES } from '$lib/server/blog'
import { publishedArticles } from '$lib/server/publishing'

export function load() {
  // The index renders only cards — keep the rendered article HTML out of the
  // page data payload.
  return {
    articles: publishedArticles(BLOG_ARTICLES, new Date()).map((article) => ({
      slug: article.slug,
      title: article.title,
      category: article.category,
      description: article.description,
      published: article.published,
    })),
  }
}
