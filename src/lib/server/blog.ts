/**
 * Blog content pipeline — SERVER/BUILD ONLY (lives in $lib/server so SvelteKit
 * rejects any client import). Keeping the raw Markdown and `marked` here means
 * blog visitors never download the article source or the parser; the routes
 * receive the rendered result through their `+page.server.ts` loaders.
 */
import { marked } from 'marked'
import type { Locale } from '$lib/locale'
import articleMarkdown from '../../../docs/ChatGPT-Ads-Complete-Guide-August-2026.md?raw'
import paperclipMarkdown from '../../../docs/Paperclip-Review-Coolify-Codex-2026.md?raw'
import openclawMarkdown from '../../../docs/OpenClaw-Review-Coolify-Codex-2026.md?raw'
import videoBenchmarkMarkdown from '../../../docs/Agentic-Video-Benchmark-2026.md?raw'
import slopBenchmarkMarkdown from '../../../docs/Slop-Benchmark-AI-Agents-2026.md?raw'
import bilingualSeoMarkdown from '../../../docs/Bilingual-Website-SEO.md?raw'
import trafficWithoutLeadsMarkdown from '../../../docs/Traffic-Without-Qualified-Leads.md?raw'
import searchConsolePrioritiesMarkdown from '../../../docs/Search-Console-Priorities.md?raw'
import measureSeoLeadsRevenueMarkdown from '../../../docs/Measure-SEO-Leads-Revenue.md?raw'
import originalEvidenceMarkdown from '../../../docs/Original-Evidence-Search-Visibility.md?raw'
import coreWebVitalsMarkdown from '../../../docs/Core-Web-Vitals-Priorities.md?raw'
import mergeSeoPagesMarkdown from '../../../docs/When-To-Merge-SEO-Pages.md?raw'
import contentRefreshMarkdown from '../../../docs/SEO-Content-Refresh-Decisions.md?raw'
import evaluateSeoPartnerMarkdown from '../../../docs/Evaluate-SEO-Partner.md?raw'
import localSeoLeadsMarkdown from '../../../docs/Local-SEO-Lead-Measurement.md?raw'
import websiteMigrationMarkdown from '../../../docs/Website-Migration-SEO.md?raw'
import paperclipPortuguese from '$lib/content/paperclip-review-pt-br.md?raw'
import openclawPortuguese from '$lib/content/openclaw-review-coolify-codex-pt-br.md?raw'
import slopBenchmarkPortuguese from '$lib/content/slop-benchmark-ai-agents-pt-br.md?raw'
import videoBenchmarkPortuguese from '$lib/content/agentic-video-benchmark-pt-br.md?raw'
import chatgptAdsPortuguese from '$lib/content/chatgpt-ads-complete-guide-august-2026-pt-br.md?raw'
import verifiableBrandFactsPortuguese from '$lib/content/informacoes-verificaveis-marca-pt-br.md?raw'
import bilingualSeoPortuguese from '$lib/content/seo-site-bilingue-pt-br.md?raw'
import trafficWithoutLeadsPortuguese from '$lib/content/visitas-sem-leads-qualificados-pt-br.md?raw'
import searchConsolePrioritiesPortuguese from '$lib/content/prioridades-search-console-pt-br.md?raw'
import measureSeoLeadsRevenuePortuguese from '$lib/content/medir-seo-leads-receita-pt-br.md?raw'
import originalEvidencePortuguese from '$lib/content/evidencias-originais-visibilidade-pt-br.md?raw'
import coreWebVitalsPortuguese from '$lib/content/prioridades-core-web-vitals-pt-br.md?raw'
import mergeSeoPagesPortuguese from '$lib/content/quando-consolidar-paginas-seo-pt-br.md?raw'
import contentRefreshPortuguese from '$lib/content/atualizar-conteudo-seo-pt-br.md?raw'
import evaluateSeoPartnerPortuguese from '$lib/content/avaliar-parceiro-seo-pt-br.md?raw'
import localSeoLeadsPortuguese from '$lib/content/medir-leads-seo-local-pt-br.md?raw'
import websiteMigrationPortuguese from '$lib/content/migracao-site-seo-pt-br.md?raw'

export type BlogArticle = {
  slug: string
  locale: Locale
  title: string
  category: 'Guide' | 'Review'
  metaTitle: string
  description: string
  published: string
  updated: string
  html: string
  readingMinutes: number
  headings: { id: string; text: string }[]
}

/** Splits the YAML frontmatter block off the article body, parsing `key: value`
 *  scalars (quoted or bare). Unknown keys are ignored. */
function splitFrontmatter(markdown: string): { fields: Record<string, string>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(markdown)
  if (!match) throw new Error('Blog article is missing its frontmatter')
  const fields: Record<string, string> = {}
  for (const line of match[1].split('\n')) {
    const kv = /^([a-z_]+):\s*(.+)$/.exec(line)
    if (kv) fields[kv[1]] = kv[2].trim().replace(/^"(.*)"$/, '$1')
  }
  return { fields, body: markdown.slice(match[0].length) }
}

/** Frontmatter is the single source of truth for article metadata — a missing
 *  key must break the build rather than ship an empty <title> or og tag. */
function requiredField(fields: Record<string, string>, key: string): string {
  const value = fields[key]
  if (!value) throw new Error(`Blog article frontmatter is missing '${key}'`)
  return value
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function requiredDate(fields: Record<string, string>, key: string): string {
  const value = requiredField(fields, key)
  if (!ISO_DATE.test(value)) throw new Error(`Blog article frontmatter '${key}' must be YYYY-MM-DD (got '${value}')`)
  return value
}

function publicArticleMarkdown(markdown: string): string {
  const appendixMarker = '\n## Publishing Appendix:'
  const appendixStart = markdown.indexOf(appendixMarker)
  // Fail closed: a renamed or missing appendix heading must break the build,
  // not silently publish the internal publishing notes.
  if (appendixStart === -1) throw new Error("Blog article is missing its '## Publishing Appendix:' marker")
  let body = markdown.slice(0, appendixStart).trimEnd()
  // Strip the thematic break that separated the article from the appendix so
  // the public page does not end with an empty divider.
  if (body.endsWith('---')) body = body.slice(0, -3).trimEnd()
  return `${body}\n`
}

export function uniqueHeadingId(text: string, used: Set<string>): string {
  const base = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  if (!base) throw new Error(`Heading cannot produce an anchor ID: ${text}`)
  let id = base
  let suffix = 2
  while (used.has(id)) id = `${base}-${suffix++}`
  used.add(id)
  return id
}

function createArticle(
  markdown: string,
  slug: string,
  category: BlogArticle['category'],
  hasPublishingAppendix: boolean,
  locale: Locale,
): BlogArticle {
  const { fields, body } = splitFrontmatter(markdown)
  const content = hasPublishingAppendix ? publicArticleMarkdown(body) : body
  const headings: { id: string; text: string }[] = []
  const usedIds = new Set<string>()
  const renderer = new marked.Renderer()
  renderer.heading = function ({ tokens, depth }) {
    const html = this.parser.parseInline(tokens)
    if (depth !== 2) return `<h${depth}>${html}</h${depth}>\n`
    const text = this.parser.parseInline(tokens, new marked.TextRenderer()).replaceAll('<', '').replaceAll('>', '').replaceAll('&amp;', '&')
    const id = uniqueHeadingId(text, usedIds)
    headings.push({ id, text })
    return `<h2 id="${id}">${html}</h2>\n`
  }
  // External (http/https) links open in a new tab; internal links are untouched.
  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens)
    const titleAttr = title ? ` title="${title.replaceAll('"', '&quot;')}"` : ''
    const external = /^https?:\/\//i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''
    return `<a href="${href}"${titleAttr}${external}>${text}</a>`
  }
  const readingMinutes = Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200))
  const renderedArticle = marked.parse(content, { async: false, gfm: true, renderer })
  if (typeof renderedArticle !== 'string') throw new Error('Blog article rendering must be synchronous')

  return {
    slug,
    locale,
    category,
    title: requiredField(fields, 'title'),
    metaTitle: requiredField(fields, 'meta_title'),
    description: requiredField(fields, 'meta_description'),
    published: requiredDate(fields, 'published'),
    updated: requiredDate(fields, 'updated'),
    html: renderedArticle,
    readingMinutes,
    headings,
  }
}

export const CHATGPT_ADS_ARTICLE = createArticle(
  articleMarkdown, 'chatgpt-ads-complete-guide-august-2026', 'Guide', true, 'en-US',
)

export const PAPERCLIP_REVIEW_ARTICLE = createArticle(
  paperclipMarkdown, 'paperclip-review-coolify-codex', 'Review', false, 'en-US',
)

export const OPENCLAW_REVIEW_ARTICLE = createArticle(
  openclawMarkdown, 'openclaw-review-coolify-codex', 'Review', false, 'en-US',
)

export const SLOP_BENCHMARK_ARTICLE = createArticle(
  slopBenchmarkMarkdown, 'slop-benchmark-ai-agents', 'Review', false, 'en-US',
)

export const VIDEO_BENCHMARK_ARTICLE = createArticle(
  videoBenchmarkMarkdown, 'agentic-video-benchmark', 'Review', false, 'en-US',
)

export const BILINGUAL_SEO_ARTICLE = createArticle(
  bilingualSeoMarkdown, 'bilingual-website-seo', 'Guide', false, 'en-US',
)

export const TRAFFIC_WITHOUT_LEADS_ARTICLE = createArticle(
  trafficWithoutLeadsMarkdown, 'traffic-without-qualified-leads', 'Guide', false, 'en-US',
)

export const SEARCH_CONSOLE_PRIORITIES_ARTICLE = createArticle(
  searchConsolePrioritiesMarkdown, 'search-console-priorities', 'Guide', false, 'en-US',
)

export const MEASURE_SEO_LEADS_REVENUE_ARTICLE = createArticle(
  measureSeoLeadsRevenueMarkdown, 'measure-seo-leads-revenue', 'Guide', false, 'en-US',
)

export const ORIGINAL_EVIDENCE_ARTICLE = createArticle(
  originalEvidenceMarkdown, 'original-evidence-search-visibility', 'Guide', false, 'en-US',
)

export const CORE_WEB_VITALS_ARTICLE = createArticle(
  coreWebVitalsMarkdown, 'core-web-vitals-priorities', 'Guide', false, 'en-US',
)

export const MERGE_SEO_PAGES_ARTICLE = createArticle(
  mergeSeoPagesMarkdown, 'when-to-merge-seo-pages', 'Guide', false, 'en-US',
)

export const CONTENT_REFRESH_ARTICLE = createArticle(
  contentRefreshMarkdown, 'seo-content-refresh-decisions', 'Guide', false, 'en-US',
)

export const EVALUATE_SEO_PARTNER_ARTICLE = createArticle(
  evaluateSeoPartnerMarkdown, 'evaluate-seo-partner', 'Guide', false, 'en-US',
)

export const LOCAL_SEO_LEADS_ARTICLE = createArticle(
  localSeoLeadsMarkdown, 'local-seo-lead-measurement', 'Guide', false, 'en-US',
)

export const WEBSITE_MIGRATION_ARTICLE = createArticle(
  websiteMigrationMarkdown, 'website-migration-seo', 'Guide', false, 'en-US',
)

export const BLOG_ARTICLES: readonly BlogArticle[] = [WEBSITE_MIGRATION_ARTICLE, LOCAL_SEO_LEADS_ARTICLE, EVALUATE_SEO_PARTNER_ARTICLE, CONTENT_REFRESH_ARTICLE, MERGE_SEO_PAGES_ARTICLE, CORE_WEB_VITALS_ARTICLE, ORIGINAL_EVIDENCE_ARTICLE, MEASURE_SEO_LEADS_REVENUE_ARTICLE, SEARCH_CONSOLE_PRIORITIES_ARTICLE, TRAFFIC_WITHOUT_LEADS_ARTICLE, BILINGUAL_SEO_ARTICLE, VIDEO_BENCHMARK_ARTICLE, SLOP_BENCHMARK_ARTICLE, OPENCLAW_REVIEW_ARTICLE, PAPERCLIP_REVIEW_ARTICLE, CHATGPT_ADS_ARTICLE]

export const PAPERCLIP_REVIEW_PT = createArticle(
  paperclipPortuguese, 'paperclip-review-coolify-codex', 'Review', false, 'pt-BR',
)

export const OPENCLAW_REVIEW_PT = createArticle(
  openclawPortuguese, 'openclaw-review-coolify-codex', 'Review', false, 'pt-BR',
)

export const SLOP_BENCHMARK_PT = createArticle(
  slopBenchmarkPortuguese, 'slop-benchmark-ai-agents', 'Review', false, 'pt-BR',
)

export const VIDEO_BENCHMARK_PT = createArticle(
  videoBenchmarkPortuguese, 'agentic-video-benchmark', 'Review', false, 'pt-BR',
)

export const CHATGPT_ADS_PT = createArticle(
  chatgptAdsPortuguese, 'chatgpt-ads-complete-guide-august-2026', 'Guide', false, 'pt-BR',
)

export const VERIFIABLE_BRAND_FACTS_PT = createArticle(
  verifiableBrandFactsPortuguese, 'informacoes-verificaveis-marca', 'Guide', false, 'pt-BR',
)

export const BILINGUAL_SEO_PT = createArticle(
  bilingualSeoPortuguese, 'seo-site-bilingue', 'Guide', false, 'pt-BR',
)

export const TRAFFIC_WITHOUT_LEADS_PT = createArticle(
  trafficWithoutLeadsPortuguese, 'visitas-sem-leads-qualificados', 'Guide', false, 'pt-BR',
)

export const SEARCH_CONSOLE_PRIORITIES_PT = createArticle(
  searchConsolePrioritiesPortuguese, 'prioridades-search-console', 'Guide', false, 'pt-BR',
)

export const MEASURE_SEO_LEADS_REVENUE_PT = createArticle(
  measureSeoLeadsRevenuePortuguese, 'medir-seo-leads-receita', 'Guide', false, 'pt-BR',
)

export const ORIGINAL_EVIDENCE_PT = createArticle(
  originalEvidencePortuguese, 'evidencias-originais-visibilidade', 'Guide', false, 'pt-BR',
)

export const CORE_WEB_VITALS_PT = createArticle(
  coreWebVitalsPortuguese, 'prioridades-core-web-vitals', 'Guide', false, 'pt-BR',
)

export const MERGE_SEO_PAGES_PT = createArticle(
  mergeSeoPagesPortuguese, 'quando-consolidar-paginas-seo', 'Guide', false, 'pt-BR',
)

export const CONTENT_REFRESH_PT = createArticle(
  contentRefreshPortuguese, 'atualizar-conteudo-seo', 'Guide', false, 'pt-BR',
)

export const EVALUATE_SEO_PARTNER_PT = createArticle(
  evaluateSeoPartnerPortuguese, 'avaliar-parceiro-seo', 'Guide', false, 'pt-BR',
)

export const LOCAL_SEO_LEADS_PT = createArticle(
  localSeoLeadsPortuguese, 'medir-leads-seo-local', 'Guide', false, 'pt-BR',
)

export const WEBSITE_MIGRATION_PT = createArticle(
  websiteMigrationPortuguese, 'migracao-site-seo', 'Guide', false, 'pt-BR',
)

export const PT_BLOG_ARTICLES: readonly BlogArticle[] = [WEBSITE_MIGRATION_PT, LOCAL_SEO_LEADS_PT, EVALUATE_SEO_PARTNER_PT, CONTENT_REFRESH_PT, MERGE_SEO_PAGES_PT, CORE_WEB_VITALS_PT, ORIGINAL_EVIDENCE_PT, MEASURE_SEO_LEADS_REVENUE_PT, SEARCH_CONSOLE_PRIORITIES_PT, TRAFFIC_WITHOUT_LEADS_PT, VERIFIABLE_BRAND_FACTS_PT, BILINGUAL_SEO_PT, VIDEO_BENCHMARK_PT, SLOP_BENCHMARK_PT, OPENCLAW_REVIEW_PT, PAPERCLIP_REVIEW_PT, CHATGPT_ADS_PT]
