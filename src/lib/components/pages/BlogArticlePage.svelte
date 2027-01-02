<script lang="ts">
  import { browser } from '$app/environment'
  import { page } from '$app/state'
  import { SITE_ORIGIN, BLOG_ARTICLE_COPY, LOCALE_ROUTES, localizedPath, type Locale } from '$lib/locale'
  import { resolveCopy } from '$lib/localized-copy'
  import { serverNow } from '$lib/publishing-day'
  import { longDate } from '$lib/long-date'
  import type { BlogArticle } from '$lib/server/blog'
  import { formatBenchmarkHtml, groupContents, isBenchmarkArticle } from './benchmarkArticle'
  import { currentSection } from './currentSection'

  let { article, showReadingEstimate = false }: { article: BlogArticle; showReadingEstimate?: boolean } = $props()
  // Charts are never drawn narrower than their own size, so their 16px text stays
  // 16px: the wide version from 1140px, the narrow one below, with the same
  // accessible image description.
  let benchmark = $derived(isBenchmarkArticle(article.headings))
  let articleHtml = $derived.by(() => {
    const html = article.html.replace(
      /<img src="(\/images\/blog\/(?:slop-benchmark|agentic-video-benchmark|slop-pareto|agentic-video-pareto))\.svg"[^>]*>/g,
      (image, stem: string) => `<picture><source media="(max-width: 1139px)" srcset="${stem}-mobile.svg">${image}</picture>`,
    )
    return benchmark ? formatBenchmarkHtml(html) : html
  })
  let contents = $derived(groupContents(article.headings, benchmark))
  let locale: Locale = $derived(article.locale)
  let copy = $derived(resolveCopy<{review:string;guide:string;reading:string;readingEstimate:string;contents:string;onPage:string;author:string;bio:string;about:string}>(BLOG_ARTICLE_COPY, locale))
  let pt = $derived(locale === 'pt-BR')
  let titleSuffix = $derived(article.category === 'Review' ? 'ADM' : 'Advanced Digital Marketing LTDA')
  let articlePath = $derived(`${pt ? '/pt-br' : ''}/blog/${article.slug}/`)
  let articleUrl = $derived(`${SITE_ORIGIN}${articlePath}`)
  let englishPath = $derived(localizedPath(articlePath, 'en-US', serverNow(page.data)))
  let portuguesePath = $derived(localizedPath(articlePath, 'pt-BR', serverNow(page.data)))
  let tocOpen = $state(false)
  // A heading counts as being read once it reaches the upper quarter of the screen.
  let activeIndex = $state(-1)
  let activeId = $derived(article.headings[activeIndex]?.id)
  let activeText = $derived(article.headings[activeIndex]?.text)
  const read = (id: string) => article.headings.findIndex((heading) => heading.id === id) < activeIndex
  let toc = $state<HTMLElement>()

  $effect(() => {
    const headings = article.headings
    let frame = 0
    const update = () => {
      frame = 0
      const tops = headings.map((heading) => {
        const element = document.getElementById(heading.id)
        if (!element) throw new Error(`Contents entry #${heading.id} has no heading in the article`)
        return element.getBoundingClientRect().top
      })
      activeIndex = currentSection(tops, window.innerHeight / 4)
    }
    const schedule = () => { frame ||= requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  })

  // Keep the current entry in view when the list is taller than the screen.
  $effect(() => {
    const link = activeId && toc?.querySelector<HTMLElement>(`a[href="#${activeId}"]`)
    if (!toc || !link || !link.offsetParent) return
    const box = toc.getBoundingClientRect()
    const at = link.getBoundingClientRect()
    if (at.top < box.top) toc.scrollTop += at.top - box.top
    else if (at.bottom > box.bottom) toc.scrollTop += at.bottom - box.bottom
  })
  const imageUrl = `${SITE_ORIGIN}/favicon.png`
  let structuredData = $derived(JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.description,
    datePublished: article.published,
    dateModified: article.updated,
    inLanguage: locale,
    url: articleUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
    image: imageUrl,
    author: {
      '@type': 'Person',
      name: 'Andrew Philip Weilbacher',
      url: `${SITE_ORIGIN}/about/`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Advanced Digital Marketing LTDA',
      url: `${SITE_ORIGIN}/`,
      logo: { '@type': 'ImageObject', url: imageUrl },
    },
  }).replace(/</g, '\\u003c'))

  // Blog articles are English-only: keep <html lang> in sync after client-side
  // navigation from a pt-BR page (mirrors LocalizedHead's effect).
  $effect(() => {
    if (browser) document.documentElement.lang = locale
  })
</script>

<svelte:head>
  <title>{article.metaTitle} | {titleSuffix}</title>
  <meta name="description" content={article.description} />
  {#if englishPath && portuguesePath}
    <link rel="alternate" hreflang="en-US" href={`${SITE_ORIGIN}${englishPath}`} />
    <link rel="alternate" hreflang="pt-BR" href={`${SITE_ORIGIN}${portuguesePath}`} />
    <link rel="alternate" hreflang="x-default" href={`${SITE_ORIGIN}${englishPath}`} />
  {/if}
  <meta property="og:type" content="article" />
  <meta property="og:url" content={articleUrl} />
  <meta property="og:image" content={imageUrl} />
  <meta property="og:image:width" content="1560" />
  <meta property="og:image:height" content="1560" />
  <meta property="og:image:alt" content="Advanced Digital Marketing LTDA logo" />
  <meta property="og:title" content={article.metaTitle} />
  <meta property="og:description" content={article.description} />
  <meta property="article:published_time" content={article.published} />
  <meta property="article:modified_time" content={article.updated} />
  {@html `<script type="application/ld+json">${structuredData}</script>`}
</svelte:head>

<article class="blog-article" class:blog-article--wide={benchmark}>
  <header class="blog-article__header">
    <a class="blog-article__back" href={pt ? "/pt-br/blog/" : "/blog/"}>← Blog</a>
    <p class="section-label"><span class="font-jp">記事</span> {article.category === 'Review' ? copy.review : article.category === 'Guide' ? copy.guide : article.category} · {longDate(locale, article.published)}{#if !showReadingEstimate}{' · '}{article.readingMinutes} {copy.reading}{/if}</p>
    <h1>{article.title}</h1>
    <p class="blog-article__dek">{article.description}</p>
    {#if showReadingEstimate}
      <p class="blog-article__reading-time">{copy.readingEstimate}: {article.readingMinutes} {copy.reading}</p>
    {/if}
  </header>

  <div class="article-layout">
  <nav class="article-toc" aria-label={copy.contents} bind:this={toc}>
    <strong>{copy.onPage}</strong>
    {@render contentsLinks()}
  </nav>
  <div class="blog-article__body" class:late-layout={article.slug === 'agentic-video-benchmark'} class:benchmark class:video-benchmark={article.slug === 'agentic-video-benchmark'} class:agent-benchmark={article.slug === 'slop-benchmark-ai-agents'}>
    {@html articleHtml}
    <section class="article-author" aria-label={copy.author}>
      <h2>{copy.author}</h2>
      <p>{copy.bio}</p>
      <a href={LOCALE_ROUTES.about[locale]}>{copy.about}</a>
    </section>
  </div>
  </div>
  <div class="mobile-toc">
    {#if tocOpen}
      <nav aria-label={copy.contents}>
        {@render contentsLinks(() => tocOpen = false)}
      </nav>
    {/if}
    <button type="button" aria-expanded={tocOpen} onclick={() => tocOpen = !tocOpen}>
      <span class="mobile-toc__label">
        <span>{copy.contents}</span>
        {#if activeText}<strong>{activeText}</strong>{/if}
      </span>
      <span aria-hidden="true">{tocOpen ? '×' : '↑'}</span>
    </button>
  </div>
</article>

{#snippet contentsLinks(onnavigate?: () => void)}
  {#each contents as entry}
    {#if entry.kind === 'link'}
      <a href={`#${entry.link.id}`} class:read={read(entry.link.id)} aria-current={entry.link.id === activeId ? 'location' : undefined} onclick={onnavigate}>{entry.link.text}</a>
    {:else}
      <details class="toc-projects" open={entry.links.some((link) => link.id === activeId)}>
        <summary>{pt ? 'Projetos' : 'Projects'} ({entry.links.length})</summary>
        {#each entry.links as link}
          <a href={`#${link.id}`} class:read={read(link.id)} aria-current={link.id === activeId ? 'location' : undefined} onclick={onnavigate}>{link.text}</a>
        {/each}
      </details>
    {/if}
  {/each}
{/snippet}

<style>
  .blog-article__reading-time { margin-top: 1rem; color: var(--ink-muted); }
  .blog-article__body { width: 100%; }
  .blog-article__body :global(h2[id]) { scroll-margin-top: 6rem; }
  @media (max-width: 900px) {
    .blog-article__header h1 { overflow-wrap: anywhere; }
  }
  .blog-article__body :global(p:has(> picture)) { max-width: none; }
  .blog-article__body :global(picture img) { display: block; width: 100%; max-width: 54rem; height: auto; outline: 1px solid var(--ink-faint); }
  @media (max-width: 1139px) { .blog-article__body :global(picture img) { max-width: 22rem; } }
  .blog-article { --shell: min(100% - 3rem, 1100px); padding-left: var(--rail-w); }
  .blog-article--wide { --shell: min(100% - 3rem, 1320px); }
  @media (max-width: 700px) { .blog-article { --shell: calc(100% - 40px); } }
  .blog-article__header, .article-layout { width: var(--shell); margin-inline: auto; }
  .article-layout { display: grid; grid-template-columns: minmax(13rem, 17rem) minmax(0, 1fr); gap: clamp(2rem, 4vw, 3.5rem); padding-top: 3rem; }
  /* Slop Benchmark articles: a wide, pinned data table, compact project
     sections and mobile summary cards. Wording and numbers come unchanged
     from the article; benchmarkArticle.ts only adds structure and classes. */
  .benchmark :global(.benchmark-anchor) { display: block; scroll-margin-top: 6rem; }
  .benchmark :global(.benchmark-table) { width: 100%; max-height: min(80vh, 48rem); margin: 2rem 0 2.5rem; overflow: auto; border: 1px solid var(--ink-faint); background: var(--paper); }
  .benchmark :global(.benchmark-table:focus-visible) { outline: 2px solid var(--verm); outline-offset: 3px; }
  .benchmark :global(.benchmark-table table) { display: table; width: 100%; margin: 0; white-space: normal; font-size: 1rem; font-variant-numeric: tabular-nums; }
  .benchmark :global(.benchmark-table th) { position: sticky; top: 0; z-index: 2; min-width: 0; padding: .75rem .6rem; border-bottom: 1px solid var(--ink); background: var(--paper); font-size: 1rem; line-height: 1.3; vertical-align: bottom; }
  .benchmark :global(.benchmark-table td) { min-width: 0; padding: .6rem; background: var(--paper); vertical-align: middle; }
  .benchmark :global(.benchmark-table tbody tr:nth-child(even) td) { background: #ebe7e0; }
  .benchmark :global(.benchmark-table tbody tr:hover td) { background: #e3ded5; }
  .benchmark :global(.benchmark-cell--stat), .benchmark :global(.benchmark-cell--meta), .benchmark :global(.benchmark-cell--score) { text-align: right; white-space: nowrap; }
  .benchmark :global(.benchmark-table .benchmark-cell--name) { position: sticky; left: 0; z-index: 1; min-width: 11rem; box-shadow: inset -1px 0 0 var(--ink-faint); }
  .benchmark :global(.benchmark-table .benchmark-cell--score) { position: sticky; right: 0; z-index: 1; box-shadow: inset 1px 0 0 var(--ink-faint); }
  .benchmark :global(.benchmark-table th.benchmark-cell--name), .benchmark :global(.benchmark-table th.benchmark-cell--score) { z-index: 3; }
  .benchmark :global(.benchmark-table td.benchmark-cell--category) { min-width: 8.5rem; color: var(--ink-muted); }
  .benchmark :global(td.benchmark-cell--score) { color: var(--verm-deep); font-weight: 700; }
  .benchmark :global(h2.benchmark-project) { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .6rem 1rem; margin: 4rem 0 1.1rem; padding-top: 1.4rem; border-top: 1px solid var(--ink); font-family: 'ADM Semi', sans-serif; font-size: clamp(1.3rem, 2.2vw, 1.7rem); letter-spacing: -.01em; line-height: 1.2; text-transform: none; }
  .benchmark :global(.benchmark-project__name) { min-width: 0; overflow-wrap: anywhere; }
  .benchmark :global(.benchmark-project__sep) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .benchmark :global(.benchmark-project__score) { display: inline-flex; align-items: baseline; gap: .45rem; padding: .35rem .7rem; background: var(--verm-deep); color: var(--paper); font-family: 'ADM Semi', sans-serif; font-size: 1rem; white-space: nowrap; }
  .benchmark :global(.benchmark-project__value) { font-size: 1rem; font-weight: 700; letter-spacing: 0; }
  .benchmark :global(.benchmark-threads__label) { margin: 1.6rem 0 .35rem; color: var(--ink-muted); font-family: 'ADM Semi', sans-serif; font-size: 1rem; }
  .benchmark :global(ul.benchmark-threads) { max-width: 72ch; margin: 0 0 1.75rem; padding: 0; border-top: 1px solid var(--ink-faint); list-style: none; }
  .benchmark :global(.benchmark-threads li) { position: relative; margin: 0; padding: .65rem 0 .65rem 1.5rem; border-bottom: 1px solid var(--ink-faint); line-height: 1.5; }
  .benchmark :global(.benchmark-threads li::before) { position: absolute; left: 0; color: var(--verm-deep); content: '↗' / ''; }
  @media (max-width: 700px) {
    .benchmark :global(.benchmark-table) { width: 100%; max-height: none; overflow: visible; border: 0; background: none; }
    .benchmark :global(.benchmark-table table) { display: block; font-size: 1rem; }
    .benchmark :global(.benchmark-table thead) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    .benchmark :global(.benchmark-table tbody) { display: grid; gap: .9rem; }
    .benchmark :global(.benchmark-table tr) { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .6rem .5rem; padding: .85rem .9rem; border: 1px solid var(--ink-faint); background: var(--paper); }
    .benchmark :global(.benchmark-table td),
    .benchmark :global(.benchmark-table tbody tr:nth-child(even) td),
    .benchmark :global(.benchmark-table tbody tr:hover td) { display: block; position: static; min-width: 0; padding: 0; border: 0; background: none; box-shadow: none; text-align: left; white-space: normal; }
    .benchmark :global(.benchmark-table td.benchmark-cell--name) { position: static; min-width: 0; box-shadow: none; grid-column: 1; order: 0; align-self: center; font-weight: 700; overflow-wrap: anywhere; }
    .benchmark :global(.benchmark-table td.benchmark-cell--score) { position: static; box-shadow: none; grid-column: 2; order: 1; justify-self: end; align-self: start; padding: .2rem .45rem; background: var(--verm-deep); color: var(--paper); font-family: 'ADM Semi', sans-serif; text-align: right; }
    .benchmark :global(.benchmark-table td.benchmark-cell--category) { min-width: 0; grid-column: 1 / -1; order: 2; margin-top: -.35rem; }
    .benchmark :global(td.benchmark-cell--stat) { order: 3; padding-top: .55rem; border-top: 1px solid var(--ink-faint); font-weight: 600; }
    .benchmark :global(td.benchmark-cell--meta) { order: 4; color: var(--ink-muted); }
    .benchmark :global(td.benchmark-cell--stat::before), .benchmark :global(td.benchmark-cell--meta::before), .benchmark :global(td.benchmark-cell--score::before) { display: block; color: var(--ink-muted); content: attr(data-label); font-family: 'ADM Semi', sans-serif; font-size: 1rem; font-weight: 400; line-height: 1.25; }
    .benchmark :global(td.benchmark-cell--score::before) { color: var(--paper); }
    /* AI agent cards divide every figure with a rule. */
    .agent-benchmark :global(.benchmark-table tbody tr td:is(.benchmark-cell--stat, .benchmark-cell--meta)) { padding-top: .55rem; border-top: 1px solid var(--ink-faint); }
    .benchmark :global(h2.benchmark-project) { margin-top: 3rem; }
  }
  .article-toc { position: sticky; align-self: start; top: 6rem; max-height: calc(100vh - 8rem); overflow: auto; font-size: 1rem; line-height: 1.35; }
  .article-toc strong { display: block; margin-bottom: .75rem; font-family: 'ADM Semi', sans-serif; font-weight: 400; }
  /* The line beside the list darkens as sections are read; red marks the current one. */
  .article-toc a, .mobile-toc a { display: block; padding: .6rem .75rem .6rem 1rem; border-left: 3px solid var(--ink-faint); color: var(--ink-muted); }
  .article-toc a:hover { color: var(--ink); }
  .article-toc a.read { border-left-color: var(--ink); }
  .article-toc a[aria-current] { border-left-color: var(--verm); background: #e4dfd6; color: var(--ink); }
  .toc-projects summary { padding: .6rem .75rem .6rem 1rem; border-left: 3px solid var(--ink-faint); color: var(--ink-muted); cursor: pointer; }
  .toc-projects a { padding-left: 2rem; overflow-wrap: anywhere; }
  .article-author { margin-top: 4rem; padding: 2rem; background: var(--ink); color: var(--paper); }
  .article-author h2 { margin: 0 0 .75rem; font-size: 1.5rem; }
  .article-author a { color: var(--paper); }
  .mobile-toc { display: none; }
  @media (max-width: 900px) {
    .article-layout { display: block; padding-top: 2rem; }
    .article-toc { display: none; }
    .mobile-toc { display: block; position: sticky; z-index: 30; bottom: 0; background: var(--ink); color: var(--paper); font-size: 1rem; line-height: 1.35; }
    .mobile-toc button { display: flex; width: 100%; min-height: 60px; align-items: center; justify-content: space-between; gap: 1rem; padding: .5rem 1.25rem; text-align: left; }
    .mobile-toc__label { display: grid; min-width: 0; }
    .mobile-toc__label span { color: var(--paper-muted); }
    .mobile-toc__label strong { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .mobile-toc nav { position: absolute; right: 0; bottom: 100%; left: 0; max-height: 65vh; overflow: auto; padding: .75rem 1.25rem; background: var(--ink); border-bottom: 1px solid #444; }
    .mobile-toc a, .mobile-toc summary { border-left-color: #444; color: var(--paper-muted); }
    .mobile-toc a.read { border-left-color: var(--paper-muted); }
    .mobile-toc a[aria-current] { border-left-color: var(--verm); background: #262626; color: var(--paper); }
    .mobile-toc .toc-projects a { padding-left: 2rem; }
  }
</style>
