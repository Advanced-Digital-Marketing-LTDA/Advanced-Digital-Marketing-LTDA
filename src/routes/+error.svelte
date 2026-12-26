<script lang="ts">
  import { page } from '$app/state'
  import StatusHero from '$lib/components/pages/StatusHero.svelte'
  import { CHROME_COPY, LOCALE_ROUTES, localeForPath, SERVICES_INDEX_ROUTES } from '$lib/locale'
  import { L, resolveCopy, type CopySource } from '$lib/localized-copy'

  type ErrorCopy = { label: string; headingStart: string; headingEnd: string; text: string }
  const LABEL = L('Error', 'Erro')
  const NOT_FOUND: CopySource<ErrorCopy> = {
    label: LABEL,
    headingStart: L('Page', 'Página'),
    headingEnd: L('not found.', 'não encontrada.'),
    text: L(
      'This address has no page. Check the spelling, or pick up from one of these.',
      'Este endereço não tem uma página. Confira a digitação ou continue por um destes links.',
    ),
  }
  const FAILED: CopySource<ErrorCopy> = {
    label: LABEL,
    headingStart: L('This page', 'Esta página'),
    headingEnd: L('did not load.', 'não carregou.'),
    text: L(
      'Something failed on our side. Reload the page in a minute, or write to us.',
      'Algo falhou do nosso lado. Recarregue a página em um minuto ou escreva para nós.',
    ),
  }

  let locale = $derived(localeForPath(page.url.pathname))
  let copy = $derived(resolveCopy<ErrorCopy>(page.status === 404 ? NOT_FOUND : FAILED, locale))
  let chrome = $derived(CHROME_COPY[locale])
</script>

<svelte:head>
  <title>{page.status} | Advanced Digital Marketing LTDA</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<StatusHero
  jp="検索"
  kicker={`${copy.label} ${page.status}`}
  heading={[copy.headingStart, copy.headingEnd]}
  text={copy.text}
  links={[
    { to: LOCALE_ROUTES.home[locale], label: chrome.navigation.home },
    { to: SERVICES_INDEX_ROUTES[locale], label: chrome.services },
    { to: LOCALE_ROUTES.contact[locale], label: chrome.navigation.contact },
  ]}
/>
