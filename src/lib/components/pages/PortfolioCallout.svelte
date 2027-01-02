<script lang="ts">
  /** Portfolio section of the service pages, with a link to the work behind the service. */
  import type { Locale } from '$lib/locale'
  import { C, L, resolveCopy, type CopySource } from '$lib/localized-copy'
  import { PORTFOLIO_INDEX_ROUTES, portfolioNavItem, portfolioProjectRoutes } from '$lib/portfolio-routes'
  import SectionHeading from './SectionHeading.svelte'

  type CalloutService = 'web-development' | 'technical-seo' | 'crm-management'

  let { locale, service }: { locale: Locale; service: CalloutService } = $props()

  type CalloutCopy = { heading: string; text: string; projects: { name: string; text: string }[]; button: string }
  const copy: CopySource<Record<CalloutService, CalloutCopy>> = {
    'web-development': {
      heading: L('Websites and apps we\'ve built', 'Sites e aplicativos que criamos'),
      text: L('See the brief, the design and the build behind each one.', 'Veja o pedido, o design e como cada um foi feito.'),
      projects: [
        { name: C('The Lippincott Team:'), text: L('real estate website, Cypress, Texas', 'site de imobiliária, Cypress, Texas') },
        { name: C('Island Life Custom Pools:'), text: L('pool builder website, Tomball, Texas', 'site de construtora de piscinas, Tomball, Texas') },
        { name: C('Moderaty:'), text: L('comment moderation app for YouTube creators', 'app de moderação de comentários para criadores do YouTube') },
      ],
      button: L('See all websites and apps', 'Ver todos os sites e aplicativos'),
    },
    'technical-seo': {
      heading: L('The research tool we built', 'A ferramenta de pesquisa que criamos'),
      text: L('SEO Research starts with one keyword and studies the pages that already rank. It runs on a computer, with no website or account.', 'O SEO Research parte de uma palavra-chave e estuda as páginas que já estão bem posicionadas na busca. Ele roda no computador, sem site nem conta.'),
      projects: [],
      button: L('See SEO Research', 'Ver o SEO Research'),
    },
    'crm-management': {
      heading: L('Texts and calls inside your CRM', 'Mensagens e ligações dentro do seu CRM'),
      text: L('We built a texting add-on for Frappe CRM. Conversations, photos and calls sit on the lead they belong to.', 'Criamos um complemento de mensagens para o Frappe CRM. Conversas, fotos e ligações ficam no lead a que pertencem.'),
      projects: [],
      button: L('See the CRM with texting', 'Ver o CRM com mensagens'),
    },
  }
  const ROUTES: Record<CalloutService, Record<Locale, string>> = {
    'web-development': PORTFOLIO_INDEX_ROUTES,
    'technical-seo': portfolioProjectRoutes('seo-research'),
    'crm-management': portfolioProjectRoutes('crm-with-texting'),
  }

  let text = $derived(resolveCopy<CalloutCopy>(copy[service], locale))
  let nav = $derived(portfolioNavItem(locale))
</script>

<section class="paper-sec" id="portfolio" aria-labelledby="portfolio-title">
  <div class="sec-inner">
    <SectionHeading id="portfolio-title" label={nav.label} jp={nav.jp} text={text.heading} />
    <p class="sec-lead">{text.text}</p>
    {#if text.projects.length > 0}
      <ul class="opt-list">{#each text.projects as project (project.name)}<li><span><b>{project.name}</b> {project.text}</span></li>{/each}</ul>
    {/if}
    <a class="btn btn-solid" href={ROUTES[service][locale]}>{text.button}</a>
  </div>
</section>
