import type { Locale } from './locale'
import { L, resolveCopy, type CopySource } from './localized-copy'
import { normalizePath } from './path.ts'

/**
 * Terms of Service and Privacy Policy. Like the services index they render no
 * nav entry; the contact form links to them.
 */
export const LEGAL_PAGE_IDS = ['terms', 'privacy'] as const
export type LegalPageId = (typeof LEGAL_PAGE_IDS)[number]

export const LEGAL_ROUTES: Record<LegalPageId, Record<Locale, string>> = {
  terms: { 'en-US': '/terms/', 'pt-BR': '/pt-br/termos/' },
  privacy: { 'en-US': '/privacy/', 'pt-BR': '/pt-br/privacidade/' },
}

type LegalMeta = { title: string; description: string }

const LEGAL_META_SOURCE: CopySource<Record<LegalPageId, LegalMeta>> = {
  terms: {
    title: L('Terms of Service | Advanced Digital Marketing LTDA', 'Termos de Serviço | Advanced Digital Marketing LTDA'),
    description: L(
      'Terms of Service for the Advanced Digital Marketing LTDA website, contact form and SMS messaging program.',
      'Termos de Serviço do site, do formulário de contato e do programa de mensagens SMS da Advanced Digital Marketing LTDA.',
    ),
  },
  privacy: {
    title: L('Privacy Policy | Advanced Digital Marketing LTDA', 'Política de Privacidade | Advanced Digital Marketing LTDA'),
    description: L(
      'How Advanced Digital Marketing LTDA collects, uses and protects the details you share, including your mobile number.',
      'Como a Advanced Digital Marketing LTDA coleta, usa e protege os dados que você informa, incluindo seu número de celular.',
    ),
  },
}

export const LEGAL_META: Record<Locale, Record<LegalPageId, LegalMeta>> = {
  'en-US': resolveCopy<Record<LegalPageId, LegalMeta>>(LEGAL_META_SOURCE, 'en-US'),
  'pt-BR': resolveCopy<Record<LegalPageId, LegalMeta>>(LEGAL_META_SOURCE, 'pt-BR'),
}

/** Returns the legal page of a pathname, if any. */
export function legalPageForPath(pathname: string): LegalPageId | undefined {
  const normalized = normalizePath(pathname)
  return LEGAL_PAGE_IDS.find((page) =>
    Object.values(LEGAL_ROUTES[page]).some((route) => normalizePath(route) === normalized),
  )
}
