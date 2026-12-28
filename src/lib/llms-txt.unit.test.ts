import { describe, expect, it } from 'vitest'
import { CASE_STUDY_PATHS } from './case-studies'
import { ENGLISH_ONLY_BLOG_SLUGS, PORTUGUESE_ONLY_BLOG_SLUGS, SITE_ORIGIN, localizedPath } from './locale'
import { llmsTxt, sitemapXml } from './server/publishing'

// A day after every article's publishing date, so both files list them all.
const ALL_LIVE = new Date('2027-01-03T12:00:00Z')
const sitemapUrls = new Set([...sitemapXml(ALL_LIVE).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]))
const llms = llmsTxt(ALL_LIVE)
const linkTargets = (text: string) => [...text.matchAll(/\]\(([^)\s]+)\)/g)].map((match) => match[1])
const [englishPart, portuguesePart] = llms.split(/^## Português \(pt-BR\)$/m)
const llmsUrls = linkTargets(llms)

describe('llms.txt', () => {
  it('links only canonical sitemap pages on this site', () => {
    expect(llmsUrls.length).toBeGreaterThan(0)
    for (const url of llmsUrls) {
      expect(url.startsWith(SITE_ORIGIN), url).toBe(true)
      expect(sitemapUrls.has(url), url).toBe(true)
    }
  })

  it('links every sitemap page', () => {
    expect(new Set(llmsUrls)).toEqual(sitemapUrls)
  })

  it('mirrors every translated English entry in the Portuguese section with its pt-BR counterpart', () => {
    expect(portuguesePart, 'Portuguese section').toBeDefined()
    const portugueseUrls = linkTargets(portuguesePart)
    for (const url of portugueseUrls) expect(url.startsWith(`${SITE_ORIGIN}/pt-br/`), url).toBe(true)
    const englishOnly = [...CASE_STUDY_PATHS, ...ENGLISH_ONLY_BLOG_SLUGS.map((slug) => `/blog/${slug}/`)].map((path) => `${SITE_ORIGIN}${path}`)
    const counterparts = linkTargets(englishPart).filter((url) => !englishOnly.includes(url)).map((url) => {
      const counterpart = localizedPath(new URL(url).pathname, 'pt-BR', ALL_LIVE)
      expect(counterpart, url).toBeDefined()
      return `${SITE_ORIGIN}${counterpart}`
    })
    const portugueseOnly = PORTUGUESE_ONLY_BLOG_SLUGS.map((slug) => `${SITE_ORIGIN}/pt-br/blog/${slug}/`)
    expect([...portugueseUrls].sort()).toEqual([...counterparts, ...portugueseOnly].sort())
  })
})
