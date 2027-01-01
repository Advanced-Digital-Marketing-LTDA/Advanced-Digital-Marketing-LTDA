<script lang="ts">
  import { browser } from '$app/environment'
  import { page } from '$app/state'
  import { getSessionItem, setSessionItem } from '$lib/client/session-storage'
  import { choseEnglish, saveLanguagePreference } from '$lib/client/language-preference'
  import { languageSwitchQuery, localeForPath, localizedPath, pageForPath, portugueseSuggestion, servicesIndexForPath, type PortugueseSuggestionCountry } from '$lib/locale'
  import { legalPageForPath } from '$lib/legal-routes'
  import { serviceForPath } from '$lib/services'
  import { serverNow } from '$lib/publishing-day'

  const dismissedKey = 'adm-language-suggestion-dismissed'
  const messages: Record<PortugueseSuggestionCountry, string> = {
    BR: 'Você está no Brasil. Veja esta página em português.',
    PT: 'Veja esta página em português.',
  }

  let visible = $state(false)
  let message = $state('')
  let destination = $derived(localizedPath(page.url.pathname, 'pt-BR', serverNow(page.data)))

  $effect(() => {
    if (!browser) return

    visible = false
    const known =
      pageForPath(page.url.pathname) ?? servicesIndexForPath(page.url.pathname) ?? serviceForPath(page.url.pathname) ?? legalPageForPath(page.url.pathname)
    if (localeForPath(page.url.pathname) === 'pt-BR' || !known || !destination) return
    if (getSessionItem(dismissedKey)) return

    const country = portugueseSuggestion(page.data)
    if (!country || choseEnglish()) return

    message = messages[country]
    visible = true
  })

  function dismiss() {
    // Keep the prompt closed in memory even when storage is blocked.
    visible = false
    setSessionItem(dismissedKey, '1')
  }
</script>

{#if visible && destination}
  <aside class="language-suggestion" aria-label="Sugestão de idioma">
    <span>{message}</span>
    <a href={`${destination}${languageSwitchQuery(page.url)}`} onclick={() => saveLanguagePreference('pt-BR')}>Ver em português <span aria-hidden="true">→</span></a>
    <button type="button" aria-label="Fechar sugestão de idioma" onclick={dismiss}>×</button>
  </aside>
{/if}
