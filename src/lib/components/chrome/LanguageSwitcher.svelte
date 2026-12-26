<script lang="ts">
  import { page } from '$app/state'
  import { saveLanguagePreference } from '$lib/client/language-preference'
  import { CHROME_COPY, isCheckoutPath, languageSwitcherPath, languageSwitchQuery, localeForPath } from '$lib/locale'
  import { serverNow } from '$lib/publishing-day'

  let locale = $derived(localeForPath(page.url.pathname))
  let copy = $derived(CHROME_COPY[locale])
  let query = $derived(languageSwitchQuery(page.url))
  let englishPath = $derived(languageSwitcherPath(page.url.pathname, 'en-US', serverNow(page.data)))
  let portuguesePath = $derived(languageSwitcherPath(page.url.pathname, 'pt-BR', serverNow(page.data)))

  // The checkout return page exists only in pt-BR — there is no counterpart
  // to switch to. Rendering the switcher there would drop the customer out of
  // the payment-status flow and discard the session_id query string.
  let hidden = $derived(isCheckoutPath(page.url.pathname))
</script>

{#if !hidden}
  <nav class="language-switcher" aria-label={copy.languageLabel}>
    <span class="language-switcher__flipper">
      {#if englishPath}
        <a href={`${englishPath}${query}`} hreflang="en-US" aria-current={locale === 'en-US' ? 'true' : undefined} onclick={() => saveLanguagePreference('en-US')}>EN</a>
      {/if}
      {#if portuguesePath}
        <a href={`${portuguesePath}${query}`} hreflang="pt-BR" aria-current={locale === 'pt-BR' ? 'true' : undefined} onclick={() => saveLanguagePreference('pt-BR')}>PT</a>
      {/if}
    </span>
  </nav>
{/if}
