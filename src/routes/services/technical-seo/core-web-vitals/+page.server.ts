import { CORE_WEB_VITALS_CONTENT_BY_LOCALE } from '$lib/server/technical-seo'

export function load() {
  return { content: CORE_WEB_VITALS_CONTENT_BY_LOCALE['en-US'] }
}
