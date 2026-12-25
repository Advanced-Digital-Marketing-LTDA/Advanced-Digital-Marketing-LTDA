import { describe, expect, it } from 'vitest'
import { PORTUGUESE_ONLY_BLOG_SLUGS, BLOG_PAIR_LIVE_FROM, TRANSLATED_BLOG_SLUGS, englishBlogSlug, portugueseBlogSlug } from '$lib/locale'
import { BLOG_ARTICLES, PT_BLOG_ARTICLES, uniqueHeadingId } from './blog'

describe('blog rendering', () => {
  it('does not collide with headings whose base already includes a suffix', () => {
    const used = new Set<string>()
    expect(['A', 'A', 'A-2'].map((heading) => uniqueHeadingId(heading, used))).toEqual(['a', 'a-2', 'a-2-2'])
  })

  // The blog index features the first article as the newest one.
  it.each([
    ['English', BLOG_ARTICLES],
    ['Portuguese', PT_BLOG_ARTICLES],
  ])('puts the newest %s article first', (_label, articles) => {
    const newest = articles.map((article) => article.published).sort((a, b) => b.localeCompare(a))[0]
    expect(articles[0].published).toBe(newest)
  })

  it('provides heading navigation and reading time', () => {
    for (const article of [...PT_BLOG_ARTICLES, ...BLOG_ARTICLES]) {
      expect(article.readingMinutes).toBeGreaterThan(0)
      expect(article.headings.length).toBeGreaterThan(0)
      for (const heading of article.headings) expect(article.html).toContain(`id="${heading.id}"`)
      expect(new Set(article.headings.map((heading) => heading.id)).size).toBe(article.headings.length)
    }
  })

  it('opens every external Markdown link in a new tab', () => {
    for (const article of [...PT_BLOG_ARTICLES, ...BLOG_ARTICLES]) {
      const anchors = article.html.match(/<a [^>]*href="https?:\/\/[^"]*"[^>]*>/g) ?? []
      for (const anchor of anchors) {
        expect(anchor).toContain('target="_blank"')
        expect(anchor).toContain('rel="noopener noreferrer"')
      }
    }
  })

  it('does not expose frontmatter or the internal publishing appendix', () => {
    for (const article of [...PT_BLOG_ARTICLES, ...BLOG_ARTICLES]) {
      expect(article.html).not.toContain('meta_description')
      expect(article.html).not.toContain('primary_entity')
      expect(article.html).not.toContain('Publishing Appendix')
      expect(article.html.trimEnd()).not.toMatch(/<hr\s*\/?>$/)
    }
  })

  it('pairs every translated Portuguese article with its full English original', () => {
    expect(PT_BLOG_ARTICLES.map((article) => article.slug).sort((a, b) => a.localeCompare(b)))
      .toEqual([...TRANSLATED_BLOG_SLUGS.map(portugueseBlogSlug), ...PORTUGUESE_ONLY_BLOG_SLUGS].sort((a, b) => a.localeCompare(b)))
    for (const slug of Object.keys(BLOG_PAIR_LIVE_FROM)) expect(TRANSLATED_BLOG_SLUGS, slug).toContain(slug)
    for (const portuguese of PT_BLOG_ARTICLES.filter((article) => !PORTUGUESE_ONLY_BLOG_SLUGS.includes(article.slug))) {
      const english = BLOG_ARTICLES.find((article) => article.slug === englishBlogSlug(portuguese.slug))
      expect(english, portuguese.slug).toBeDefined()
      expect(portuguese.locale).toBe('pt-BR')
      expect(portuguese.category).toBe(english!.category)
      const liveFrom = BLOG_PAIR_LIVE_FROM[english!.slug]
      if (liveFrom === undefined) {
        expect(portuguese.published).toEqual(english!.published)
      } else {
        const laterDay = [portuguese.published, english!.published].sort((a, b) => a.localeCompare(b))[1]
        expect(portuguese.published, portuguese.slug).not.toEqual(english!.published)
        expect(liveFrom, portuguese.slug).toBe(laterDay)
      }
      expect(portuguese.headings.length, portuguese.slug).toBe(english!.headings.length)
    }
  })

  it('keeps Portuguese-only articles out of the English list', () => {
    for (const slug of PORTUGUESE_ONLY_BLOG_SLUGS) {
      expect(PT_BLOG_ARTICLES.find((article) => article.slug === slug)?.locale, slug).toBe('pt-BR')
      expect(BLOG_ARTICLES.some((article) => article.slug === slug), slug).toBe(false)
    }
  })
})
