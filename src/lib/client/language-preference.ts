import type { Locale } from '$lib/locale'

export function saveLanguagePreference(language: Locale) {
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `language=${language}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
}

/**
 * Whether the visitor chose English. Read in the browser, not on the server,
 * because SvelteKit can preload page data before the language link is clicked.
 */
export function choseEnglish(): boolean {
  return /(?:^|; )language=en-US(?:;|$)/.test(document.cookie)
}
