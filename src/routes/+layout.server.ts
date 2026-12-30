import { portugueseSuggestionCountry } from '$lib/locale'
import { visitorCountry } from '$lib/server/visitor-country'
import type { LayoutServerLoad } from './$types'

// The server's clock, sent with every page so client code dates blog
// translations by the server's publishing day rather than the device clock.
// Reading the pathname makes SvelteKit rerun this load on every navigation,
// so a tab left open across midnight gets a fresh time.
export const load: LayoutServerLoad = ({ url, cookies, getClientAddress }) => {
  void url.pathname
  return {
    serverNow: new Date(),
    portugueseSuggestion: portugueseSuggestionCountry(visitorCountry(getClientAddress), cookies.get('language')),
  }
}
