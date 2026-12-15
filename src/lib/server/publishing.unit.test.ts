import { describe, expect, it } from 'vitest'
import { BLOG_ARTICLES, PT_BLOG_ARTICLES } from './blog'
import { articleUrl, llmsTxt, publishedArticle, publishedArticles, publishingDay, sitemapXml } from './publishing'

const ALL = [...BLOG_ARTICLES, ...PT_BLOG_ARTICLES]
const bySlug = (slug: string) => ALL.find((article) => article.slug === slug)!

describe('publishing schedule', () => {
  it('turns the day over at midnight in São Paulo, not UTC', () => {
    expect(publishingDay(new Date('2026-12-13T02:59:59Z'))).toBe('2026-12-12')
    expect(publishingDay(new Date('2026-12-13T03:00:00Z'))).toBe('2026-12-13')
  })

  it.each([
    ['2026-12-12T15:00:00Z', ['bilingual-website-seo', 'seo-site-bilingue']],
    ['2026-12-13T15:00:00Z', ['bilingual-website-seo', 'seo-site-bilingue', 'informacoes-verificaveis-marca']],
    ['2026-12-14T15:00:00Z', ['bilingual-website-seo', 'seo-site-bilingue', 'informacoes-verificaveis-marca', 'traffic-without-qualified-leads', 'visitas-sem-leads-qualificados']],
    ['2026-12-19T15:00:00Z', ['bilingual-website-seo', 'seo-site-bilingue', 'informacoes-verificaveis-marca', 'traffic-without-qualified-leads', 'visitas-sem-leads-qualificados', 'search-console-priorities']],
    ['2026-12-20T15:00:00Z', ['bilingual-website-seo', 'seo-site-bilingue', 'informacoes-verificaveis-marca', 'traffic-without-qualified-leads', 'visitas-sem-leads-qualificados', 'search-console-priorities', 'prioridades-search-console']],
    ['2026-12-21T15:00:00Z', ['bilingual-website-seo', 'seo-site-bilingue', 'informacoes-verificaveis-marca', 'traffic-without-qualified-leads', 'visitas-sem-leads-qualificados', 'search-console-priorities', 'prioridades-search-console', 'measure-seo-leads-revenue']],
    ['2026-12-22T15:00:00Z', ['bilingual-website-seo', 'seo-site-bilingue', 'informacoes-verificaveis-marca', 'traffic-without-qualified-leads', 'visitas-sem-leads-qualificados', 'search-console-priorities', 'prioridades-search-console', 'measure-seo-leads-revenue', 'medir-seo-leads-receita']],
  ])('on %s lists only the new articles already due', (now, live) => {
    const date = new Date(now)
    const due = ['bilingual-website-seo', 'seo-site-bilingue', 'informacoes-verificaveis-marca', 'traffic-without-qualified-leads', 'visitas-sem-leads-qualificados', 'search-console-priorities', 'prioridades-search-console', 'measure-seo-leads-revenue', 'medir-seo-leads-receita']
    for (const slug of due) {
      const article = bySlug(slug)
      const isLive = live.includes(slug)
      expect(publishedArticles(ALL, date).includes(article), slug).toBe(isLive)
      expect(sitemapXml(date).includes(`<loc>${articleUrl(article)}</loc>`), slug).toBe(isLive)
      expect(llmsTxt(date).includes(`](${articleUrl(article)})`), slug).toBe(isLive)
    }
  })

  it.each([
    ['search-console-priorities', '2026-12-15'],
    ['prioridades-search-console', '2026-12-20'],
    ['measure-seo-leads-revenue', '2026-12-21'],
    ['medir-seo-leads-receita', '2026-12-22'],
  ])('answers 404 for %s before %s and serves it on the day', (slug, day) => {
    const article = bySlug(slug)
    const midnight = new Date(`${day}T03:00:00Z`)
    expect(() => publishedArticle(article, new Date(midnight.getTime() - 1000))).toThrow(expect.objectContaining({ status: 404 }))
    expect(publishedArticle(article, midnight)).toBe(article)
  })

  it('keeps every article published before this schedule live', () => {
    const date = new Date('2026-12-12T15:00:00Z')
    for (const article of ALL.filter((candidate) => candidate.published < '2026-12-12')) {
      expect(publishedArticles(ALL, date), article.slug).toContain(article)
    }
  })
})
