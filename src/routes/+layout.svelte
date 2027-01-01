<script lang="ts">
  import { onMount } from 'svelte'
  import { beforeNavigate } from '$app/navigation'
  import { page } from '$app/state'
  import '../app.css'
  import Curtain from '$lib/components/chrome/Curtain.svelte'
  import MotionProvider from '$lib/components/chrome/MotionProvider.svelte'
  import LanguageSuggestion from '$lib/components/chrome/LanguageSuggestion.svelte'
  import Nav from '$lib/components/chrome/Nav.svelte'
  import Rail from '$lib/components/chrome/Rail.svelte'
  import Footer from '$lib/components/chrome/Footer.svelte'
  import CanonicalHead from '$lib/components/chrome/CanonicalHead.svelte'
  import { captureAttribution } from '$lib/attribution'
  import type { Snippet } from 'svelte'

  let { children }: { children: Snippet } = $props()

  // Only the first page opens with a late layout (`.late-layout` in app.css).
  // Going back to a page restores its scroll position, which needs real heights.
  beforeNavigate(({ willUnload }) => {
    if (!willUnload) document.documentElement.classList.add('navigated')
  })

  // First-touch marketing attribution (UTM / gclid / fbclid / landing page).
  // `motion-ready` is only added once Svelte has hydrated and this onMount
  // actually ran — a visitor with JS disabled/blocked never gets the class,
  // so `[data-hero-reveal]` elements stay visible instead of being hidden
  // forever by the motion CSS.
  onMount(() => {
    captureAttribution()
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.add('motion-ready')
    }
  })
</script>

<CanonicalHead pathname={page.url.pathname} status={page.status} />

<MotionProvider>
  <Curtain />
  <Nav />
  <Rail />
  <LanguageSuggestion />
  <main id="main-content" class="page-shell" tabindex="-1">
    {@render children()}
  </main>
  <Footer />
</MotionProvider>
