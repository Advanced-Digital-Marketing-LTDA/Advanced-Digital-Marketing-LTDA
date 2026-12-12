import { error } from '@sveltejs/kit'
import { SITE_ORIGIN } from '$lib/locale'
import { BLOG_ARTICLES, PT_BLOG_ARTICLES, type BlogArticle } from './blog'
import sitemapBase from './sitemap-base.xml?raw'
import llmsBase from './llms-base.txt?raw'

/** Articles go live at midnight in the agency's time zone. */
const PUBLISHING_TIME_ZONE = 'America/Sao_Paulo'

/** Today's date (YYYY-MM-DD) in the publishing time zone. */
export function publishingDay(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: PUBLISHING_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

export function isPublished(article: BlogArticle, now: Date): boolean {
  return article.published <= publishingDay(now)
}

export function publishedArticles(articles: readonly BlogArticle[], now: Date): BlogArticle[] {
  return articles.filter((article) => isPublished(article, now))
}

/** Returns the article for its page load, or a 404 before its publishing day. */
export function publishedArticle(article: BlogArticle, now = new Date()): BlogArticle {
  if (!isPublished(article, now)) error(404, 'Not found')
  return article
}

export function articleUrl(article: BlogArticle): string {
  return `${SITE_ORIGIN}${article.locale === 'pt-BR' ? '/pt-br' : ''}/blog/${article.slug}/`
}

/** Live articles the base file doesn't list yet, newest first. */
function unlistedArticles(articles: readonly BlogArticle[], now: Date, isListed: (url: string) => boolean) {
  return publishedArticles(articles, now).filter((article) => !isListed(articleUrl(article)))
}

function insertAfterLine(text: string, line: string, added: string[]): string {
  if (!added.length) return text
  const at = text.indexOf(`${line}\n`)
  if (at < 0) throw new Error(`llms.txt base is missing the line '${line}'`)
  const end = at + line.length + 1
  return `${text.slice(0, end)}${added.join('\n')}\n${text.slice(end)}`
}

/** sitemap.xml with every live article added to the base list. */
export function sitemapXml(now: Date): string {
  const isListed = (url: string) => sitemapBase.includes(`<loc>${url}</loc>`)
  const added = unlistedArticles([...BLOG_ARTICLES, ...PT_BLOG_ARTICLES], now, isListed)
    .map((article) => `  <url><loc>${articleUrl(article)}</loc><lastmod>${article.updated}</lastmod></url>\n`)
  const close = sitemapBase.lastIndexOf('</urlset>')
  if (close < 0) throw new Error('sitemap base is missing </urlset>')
  return `${sitemapBase.slice(0, close)}${added.join('')}${sitemapBase.slice(close)}`
}

/** llms.txt with every live article listed under its language's Blog line. */
export function llmsTxt(now: Date): string {
  const isListed = (url: string) => llmsBase.includes(`](${url})`)
  const line = (article: BlogArticle) => `- [${article.title}](${articleUrl(article)})`
  const english = unlistedArticles(BLOG_ARTICLES, now, isListed).map(line)
  const portuguese = unlistedArticles(PT_BLOG_ARTICLES, now, isListed).map(line)
  const withEnglish = insertAfterLine(llmsBase, `- [Blog](${SITE_ORIGIN}/blog/): Guides, reviews and benchmarks.`, english)
  return insertAfterLine(withEnglish, `- [Blog](${SITE_ORIGIN}/pt-br/blog/)`, portuguese)
}
