---
title: "Bilingual website SEO for English and Portuguese businesses"
meta_title: "Bilingual Website SEO: Hreflang for English and Portuguese"
meta_description: "Bilingual website SEO for English and Portuguese sites: pair equivalent pages, set reciprocal hreflang and canonicals, and research US and Brazil intent."
published: "2026-12-12"
updated: "2026-12-12"
---

# Bilingual website SEO for English and Portuguese businesses

**Author:** Andrew Philip Weilbacher, founder of Advanced Digital Marketing LTDA.

## Summary

A bilingual English and Portuguese business site sends each buyer to the right version when four things hold: each page pair serves the same buyer task, both pages list each other in valid hreflang annotations, each page keeps its own canonical, and the language switcher opens the counterpart page. Most routing problems come from pairing pages that serve different tasks, redirecting visitors by browser language, or pointing the switcher at the home page. Research US and Brazilian queries separately before you decide a page needs a counterpart.

## Key takeaways

- Pair pages by buyer task. A Portuguese menu label that opens an English page is a translated label, and Google treats it as one English page.
- Every language version lists itself and every other version. Google ignores the annotations when two pages don't point to each other.
- Give each language a self-referencing canonical.
- Link to the counterpart page and let visitors choose. Skip automatic redirects by browser language.
- Write US and Brazil seed queries natively, and keep tool estimates in a separate column from Search Console results.
- Run a routing matrix before launch and after each template change.

## Define equivalent pages and market tasks

Start with an inventory. List every English and Portuguese URL with the buyer task it serves in one line, such as "request a quote for export packaging." Two pages are equivalent when a US buyer and a Brazilian buyer arrive with the same task and leave with the same next step. The examples, currency and proof can differ.

Three patterns break the pairing:

1. **Label-only localization.** The Portuguese menu says "Serviços" and the link opens the English page.
2. **Market-only pages.** A page about shipping to US warehouses has no Brazilian task behind it. Keep it in English only, with no Portuguese pair and no hreflang.
3. **Partial translation.** [Google's guide to localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions) treats localized versions as duplicates only when the main content stays untranslated. A Portuguese template around English body copy is that case.

Google's [multi-regional and multilingual sites guide](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) calls subdirectories such as example.com/pt-br/ easy to set up and low maintenance, recommends against URL parameters for language, and asks for one language per page in content and navigation.

Both languages describe one company. Put [Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization) on the home page or the about page, and match taxID to the country of the address: for a Brazilian company, the CNPJ with the Brazilian address.

## Test language navigation and canonical ownership

Click the language switcher on an English service page. It should open the Portuguese version of that service. A switcher that always opens /pt-br/ makes the buyer search again.

Skip redirects by browser language. [Google warns](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) that automatic redirects based on a guess about the user's language "could prevent users (and search engines) from viewing all the versions of your site." A Brazilian manager may run an English browser. Show both versions and link between them.

Canonicals signal which URL owns the data. Each language version declares itself as canonical. If the Portuguese page sets its canonical to the English page, you tell Google the Portuguese page is a copy. Search Console credits most data to the canonical URL, as its [Performance report documentation](https://support.google.com/webmasters/answer/17011259) explains, so the Portuguese page drops out of your reports.

[Google reads a page's language from its visible content](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites), so a /pt-br/ path with English text is an English page to Google.

## Verify reciprocal hreflang annotations

Hreflang tells Google which URL serves which language and region. [Google's localized versions guide](https://developers.google.com/search/docs/specialty/international/localized-versions) sets these rules:

- Each version lists itself and all other versions. If two pages don't both point to each other, Google ignores the tags.
- Codes use ISO 639-1 for language plus an optional ISO 3166-1 Alpha-2 region. en-US and pt-BR are valid. A country code alone, such as "br," is invalid.
- x-default covers visitors whose browser language matches none of your versions. Point it at your fallback, usually the English page or a language chooser.
- HTML link elements, HTTP headers and the sitemap work the same way. Pick one method for the whole site so you maintain a single source.

The guide states that "Google doesn't use hreflang or the HTML lang attribute to detect the language of a page." The annotation connects versions, and the visible text defines each one. Fix untranslated content before you debug tags.

## Compare market-specific queries and inquiries

Two equivalent pages can perform differently because the markets differ. Compare each pair in Search Console with the Pages dimension, one URL at a time. Google's [notes on Performance report discrepancies](https://support.google.com/webmasters/answer/17010575) list the limits: the table shows at most 1,000 rows, anonymized queries stay out of the table but count in chart totals, and data usually arrives in 2 to 3 days. Dates are in Pacific Time, so shift the window when you match Brazilian inquiries by day.

Then compare inquiries alongside clicks. In Google Analytics 4, the [Lead acquisition report](https://support.google.com/analytics/answer/16376749) counts new leads from the generate_lead event, qualified leads from qualify_lead and converted leads from close_convert_lead. Add page language as a parameter or segment to see whether the Portuguese page brings fewer leads with a higher qualified share. WordStream's [lead quality guide](https://www.wordstream.com/blog/lead-quality) makes the matching point for ads: form fills alone no longer tell you enough, and a qualifying question such as budget range filters poor fits.

## Research US and Brazil search intent separately

A Portuguese keyword list translated from English describes how you talk, and Brazilian buyers may type something else. Research each market in its own language:

- **Compare native seed wording.** Write Brazilian seeds the way a Brazilian buyer types them, then set them beside the US list. Some pairs match. Some have no counterpart.
- **Keep provider estimates separate from actual results.** Keyword tools give estimates. Search Console impressions come from your own pages. Record each in its own column and leave a gap empty when you have no data.
- **Adapt examples and conversion expectations.** A US buyer may look for USD pricing and delivery terms to the US. A Brazilian buyer may look for a proposal in R$, a nota fiscal and a WhatsApp contact option.
- **Decide whether an equivalent page is warranted.** When Brazil has no matching task, keep the page English-only and outside the hreflang set.

### Demonstration: US vs Brazil query comparison (illustrative queries, not client data)

We collected no search volume for these queries. The rows stay in the table so the gap stays visible until you record real data.

| US query (English) | Brazil query (Portuguese) | Intent | What the searcher wants on the page | Search volume / data |
|---|---|---|---|---|
| bilingual website seo | seo site bilíngue | Implementation | How to structure and connect two language versions | No data collected |
| hreflang english portuguese | hreflang português e inglês | Implementation | Valid en-US and pt-BR code examples and a way to test them | No data collected |
| custom software development company | empresa de desenvolvimento de software sob medida | Commercial | US: delivery proof, time zone overlap, USD contract. Brazil: proposal in R$, nota fiscal, local references | No data collected |
| nearshore software team brazil | No natural Portuguese pair (US-only task) | Commercial | Team model, English fluency, working-hour overlap | No data collected |
| industrial packaging supplier quote | orçamento embalagem industrial | Transactional | US: lead time and shipping to the US. Brazil: freight, delivery time, invoicing to the buyer's CNPJ | No data collected |

## Demonstration: routing and alternate-page test matrix (illustrative URLs, not client data)

Run this matrix on each page pair before launch and after each template, plugin or CMS change. The example pair is https://example.com/services/export-packaging/ and https://example.com/pt-br/servicos/embalagem-exportacao/. Fill the Actual column with what you see in the page source, the HTTP response and the live switcher.

| Check | Expected | Actual | Pass |
|---|---|---|---|
| EN page lists itself and the PT alternate | hreflang="en-US" to the EN URL and hreflang="pt-BR" to the PT URL | (record your result) | (yes / no) |
| PT page returns the link | PT page lists itself as pt-BR and the EN page as en-US | (record your result) | (yes / no) |
| x-default target | Same fallback (EN page or language chooser) on both pages | (record your result) | (yes / no) |
| EN language switcher | Opens the PT counterpart page, not the /pt-br/ home page | (record your result) | (yes / no) |
| PT language switcher | Opens the EN counterpart page, not the home page | (record your result) | (yes / no) |
| No automatic redirect by browser language | EN URL requested with a Portuguese browser returns the EN page | (record your result) | (yes / no) |
| Canonical in each language | Each page's canonical points to itself | (record your result) | (yes / no) |
| Sitemap | Both URLs listed and returning 200 | (record your result) | (yes / no) |
| One language per page | PT body and navigation in Portuguese, EN body and navigation in English | (record your result) | (yes / no) |
| Market-only pages | No hreflang pair on pages without a counterpart | (record your result) | (yes / no) |

## FAQ

**Do I need hreflang if my English and Portuguese pages already sit in different folders?**
Yes. Folders help people, but Google needs hreflang to know which pages are alternates.

**Should the Portuguese page's canonical point to the English page?**
No. A cross-language canonical marks the translated page as a copy, and Search Console credits most of its data to the other URL.

**What should x-default point to?**
To the version visitors should see when their browser language matches none of yours. For a site that sells to US and Brazilian buyers, that is usually the English page or a language chooser.

**Can I redirect Brazilian visitors to the Portuguese site automatically?**
Google advises against it because guessed redirects can keep users and search engines from reaching every version. Link to the counterpart page instead.

**Does every English page need a Portuguese version?**
No. Create a counterpart when Brazilian buyers have the same task. Leave pages without one out of the hreflang set.

## Next step

Send the URLs of one English page and its Portuguese counterpart through our [contact page](/contact/) to request a review of routing, hreflang and canonicals. Our [technical SEO service](/services/technical-seo/) page explains how we check canonicals, redirects, internal links and sitemaps.
