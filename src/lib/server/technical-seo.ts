// Approved project copy is rendered on the server. The browser receives HTML,
// never the Markdown source or a Markdown parser.
import { marked } from 'marked'
import markdown from '../content/technical-seo-en.md?raw'
import portugueseMarkdown from '../content/technical-seo-pt-br.md?raw'
import coreWebVitalsMarkdown from '../content/core-web-vitals-en.md?raw'
import portugueseCoreWebVitalsMarkdown from '../content/core-web-vitals-pt-br.md?raw'
import { L, resolveCopy, type CopySource } from '$lib/localized-copy'
import { resolveServiceSlug } from '$lib/services'
import type { Locale } from '$lib/locale'
import type { CopySection, TechnicalSeoContent } from '$lib/technical-seo'

function sections(source: string, depth: 2 | 3): { intro: string; items: (CopySection & { source: string })[] } {
  const parts = source.split(depth === 2 ? /^## ([^\r\n]+)\r?\n/m : /^### ([^\r\n]+)\r?\n/m)
  const items: (CopySection & { source: string })[] = []
  for (let index = 1; index < parts.length; index += 2) {
    items.push({ heading: parts[index], html: marked.parse(parts[index + 1], { async: false }), source: parts[index + 1] })
  }
  return { intro: parts[0], items }
}

const SECTION_NAMES = {
  symptoms: L('Problems we fix', 'Problemas que resolvemos'),
  scope: L('What the audit covers', 'O que a auditoria cobre'),
  deliverables: L('What you receive', 'O que você recebe'),
  access: L('What we need from you', 'O que precisamos de você'),
  faqs: L('Frequently asked questions', 'Perguntas frequentes'),
  contact: L('Tell us which page is stuck', 'Conte qual página está travada'),
}

const CORE_WEB_VITALS_SECTION_NAMES = {
  symptoms: L('Signs your site needs this', 'Sinais de que seu site precisa disso'),
  scope: L('What the optimization covers', 'O que a otimização cobre'),
  deliverables: L('What you receive', 'O que você recebe'),
  access: L('What Andrew needs from you', 'O que Andrew precisa de você'),
  faqs: L('Frequently asked questions', 'Perguntas frequentes'),
  contact: L('Send Andrew your slowest page', 'Mande sua página mais lenta para o Andrew'),
}

type SectionNames = { [K in keyof typeof SECTION_NAMES]: string }

function parseServiceCopy(page: string, source: string, sectionNames: CopySource<SectionNames>, locale: Locale): TechnicalSeoContent {
  const names = resolveCopy<SectionNames>(sectionNames, locale)
  const heading = /^# ([^\r\n]+)\r?\n/.exec(source)
  if (!heading) throw new Error(`${page} copy is missing its page heading (${locale})`)
  const copy = sections(source.slice(heading[0].length), 2)

  function required(name: string) {
    const matches = copy.items.filter((item) => item.heading === name)
    if (matches.length !== 1) throw new Error(`${page} copy needs exactly one '${name}' section (${locale})`)
    return matches[0]
  }

  const scope = required(names.scope)
  const faqs = required(names.faqs)
  const scopeItems = sections(scope.source, 3).items
  const faqItems = sections(faqs.source, 3).items
  if (scopeItems.length !== 4 || faqItems.length !== 5) throw new Error(`${page} scope or FAQ sections are incomplete (${locale})`)

  function publicCopy(name: string): CopySection {
    const { heading, html } = required(name)
    return { heading, html }
  }

  return {
    title: heading[1],
    intro: marked.parse(copy.intro, { async: false }),
    symptoms: publicCopy(names.symptoms),
    scopeHeading: scope.heading,
    scope: scopeItems.map(({ heading, html }) => ({ heading, html })),
    deliverables: publicCopy(names.deliverables),
    access: publicCopy(names.access),
    faqHeading: faqs.heading,
    faqs: faqItems.map(({ heading, html }) => ({ heading, html })),
    contact: publicCopy(names.contact),
  }
}

export const TECHNICAL_SEO_CONTENT_BY_LOCALE: Record<Locale, TechnicalSeoContent> = {
  'en-US': parseServiceCopy('Technical SEO', markdown, SECTION_NAMES, 'en-US'),
  'pt-BR': parseServiceCopy('Technical SEO', portugueseMarkdown, SECTION_NAMES, 'pt-BR'),
}

export const CORE_WEB_VITALS_CONTENT_BY_LOCALE: Record<Locale, TechnicalSeoContent> = {
  'en-US': parseServiceCopy('Core Web Vitals', coreWebVitalsMarkdown, CORE_WEB_VITALS_SECTION_NAMES, 'en-US'),
  'pt-BR': parseServiceCopy('Core Web Vitals', portugueseCoreWebVitalsMarkdown, CORE_WEB_VITALS_SECTION_NAMES, 'pt-BR'),
}

export const TECHNICAL_SEO_CONTENT = TECHNICAL_SEO_CONTENT_BY_LOCALE['en-US']

export function loadTechnicalSeoPage(locale: Locale, slug: string) {
  return {
    technicalSeo: resolveServiceSlug(locale, slug) === 'technical-seo' ? TECHNICAL_SEO_CONTENT_BY_LOCALE[locale] : null,
  }
}
