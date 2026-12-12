---
title: "Use Search Console to choose the next SEO fix"
meta_title: "Search Console SEO Analysis: Choose Your Next Fix"
meta_description: "Use Search Console SEO analysis to pick your next fix: set date and page boundaries, account for hidden queries, and skip forecasts from small samples."
published: "2026-12-15"
updated: "2026-12-15"
---

# Use Search Console to choose the next SEO fix

**Author:** Andrew Philip Weilbacher, founder of Advanced Digital Marketing LTDA.

## Summary

A Search Console SEO analysis can point you to your next fix, even when the numbers are small. Start by setting the date range, market and pages you will read. Then separate the queries you can see from the data Google hides, and check that each query lands on the right page and that the page is indexed with the canonical you expect. Pick one change the evidence supports, and do not forecast traffic from a small sample.

## Key takeaways

- Search Console dates are in Pacific Time, and recent days can be preliminary, so set a settled date range before you compare anything.
- Chart totals include anonymized queries that the table never lists, so the visible query rows can fall short of the total.
- The table shows at most 1,000 rows, and a page filter can change how data is aggregated.
- Read a small baseline as a list of places to investigate. It cannot predict what a fix will earn.
- Choose the next fix by matching queries to the page that should own them and checking that page's technical state.

## Set settled dates, market and page boundaries in Search Console

Before you read a single query, decide which slice of data you are looking at. Three boundaries matter.

**Dates.** The Performance report records [all dates in Pacific Time](https://support.google.com/webmasters/answer/17011259), shows only complete days by default, and recent periods can include preliminary data. Collected data is [usually available in 2 to 3 days](https://support.google.com/webmasters/answer/17010575). End your range at least three days before today, and write the range down with "Pacific Time" next to it. If you work in São Paulo or New York, your "yesterday" can cover different hours than Google's.

**Market.** If your site serves more than one country or language, decide which one you are diagnosing. Google [determines page language from visible content](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites), not from the lang attribute or the URL, and recommends one language per page. If your English and Portuguese pages sit in separate subdirectories, such as /pt-br/, you can isolate each market with a page filter. Use the Country filter when the question is about where searchers are, and the page filter when the question is about which version of the site they reached.

**Pages.** Decide whether you are reading the whole property or one page. Google [always aggregates chart data by property](https://support.google.com/webmasters/answer/17011259), while the table can aggregate by page through the Pages dimension. Google also credits most data to the canonical URL, so a duplicate URL you expected may appear under its canonical instead. Write down which view you chose.

## Separate visible queries from suppressed query data

If you treat the query table as complete, you will misread a small site.

Google [omits some queries to protect user privacy](https://support.google.com/webmasters/answer/17011259). Those queries still count toward the chart totals unless you apply a query filter. The table also [shows at most 1,000 rows](https://support.google.com/webmasters/answer/17010575), and Search Console stores only the most important rows. For the most complete query list, Google points to bulk data export, which still [withholds the text of anonymized queries](https://support.google.com/webmasters/answer/12917991).

Keep two numbers side by side:

1. **Chart total.** Clicks and impressions for the property in your settled range, including anonymized queries.
2. **Visible query sum.** The clicks and impressions you can add up from the rows the table lists.

The gap between them is data you know exists but cannot attribute to a query. On a small site that gap can be most of the total. Leave it unattributed; guessing what those searches were adds noise to every later decision.

Filters add a second trap. When you add a page filter, [aggregation can change](https://support.google.com/webmasters/answer/17010575), and a "match" filter plus a "does not match" filter may not sum to the unfiltered total. If you split your site into sections with filters, compare each section to itself over time rather than adding the sections together.

## Inspect query-to-owner and technical evidence for each page

Once you know what is visible, ask two questions of each query or page that shows up.

**Does the right page own the query?** Every query you care about should have one page that is meant to answer it. List the visible queries, note the page Google showed for each (switch the table to the Pages dimension, or filter by query and check pages), and compare that to the page you intended. Three patterns are worth recording:

- The intended page appears. The owner is correct; the question becomes whether that page answers the query well enough.
- A different page appears, such as a blog post showing for a service query. That points to unclear page ownership or weak internal signals.
- Several pages share impressions for the same query. That suggests overlap between pages that needs a clear owner.

**Is the owner technically sound?** For the pages that matter, open the URL Inspection tool and check that the page is indexed and that Google uses the canonical you expect. Most performance data is [credited to the canonical URL](https://support.google.com/webmasters/answer/17011259), so a page reporting nothing may be passing its data to another URL. If the site has [language versions](/blog/bilingual-website-seo/), confirm that each version [lists itself and all the other versions](https://developers.google.com/search/docs/specialty/international/localized-versions) in its hreflang annotations; Google ignores the tags when two pages do not point to each other.

Record what you find in a short worksheet. The example below shows the format only.

### Demonstration worksheet (illustrative values, not client data)

| Observation | Owner check | Technical check | Candidate fix |
|---|---|---|---|
| Service query shows a blog post | Intended owner is the service page | Service page indexed, canonical correct | Strengthen internal links and on-page match to the service page |
| Impressions split across two similar pages | No single owner | Both indexed | Merge or differentiate the two pages |
| Portuguese page appears for English searches | Wrong locale owner | hreflang missing the return link | Add reciprocal hreflang annotations |
| Page has no data in the range | Unknown | Canonical points elsewhere | Fix the canonical, then re-read |

## Select the next SEO fix without forecasting from tiny samples

With a small baseline, your job is to pick the next investigation and the next fix.

Rank candidate fixes by the strength of the evidence behind them:

1. **Technical blockers first.** A page that is not indexed cannot appear in search, and a page whose data goes to an unexpected canonical is not the URL Google shows. These fixes have a clear before and after you can verify in Search Console.
2. **Ownership conflicts second.** When the wrong page shows for an important query, fixing ownership is a structural change that does not depend on volume.
3. **Content and snippet changes last.** Rewriting titles or copy to improve click-through needs enough impressions to read the result, which a small site may not have.

Then make one change at a time, note the date, and re-read the same settled range after enough days have passed for complete data. Compare against the same boundaries you set at the start. With low counts, a single click can swing a rate a long way, so describe what changed in counts rather than declaring a trend.

## ADM baseline walkthrough: reading 2 clicks and 155 impressions

We retained this baseline from an audit of the Advanced Digital Marketing LTDA property. The two counts below are real ADM data.

| Item | ADM baseline |
|---|---|
| Date range | July 7 to October 4, 2026 (Pacific Time), 90 days |
| Scope | Whole property (chart totals) |
| Clicks | 2 |
| Impressions | 155 |
| CTR (derived: 2 ÷ 155) | About 1.3% |
| Visible query list | Incomplete: the totals include searches the table does not list |

**Reading the totals.** Google showed the site in results 155 times over 90 days, about 1.7 impressions a day, and searchers clicked twice. That confirms Google shows the site for some searches. Because the visible rows do not cover the full total, we cannot rank which queries matter most.

**Limits.** The derived CTR of about 1.3% rests on two clicks. One more click would move it to roughly 1.9%, so it says nothing reliable about titles or snippets. The totals are property-level chart data, so they cannot be split cleanly by page or market by adding filtered views. And because the visible query list is incomplete, any query list we pull describes only part of those 155 impressions.

**Our next step.** Following the order above, we would start with technical checks: confirm that each service page is indexed with the expected canonical, that English and Portuguese versions reference each other correctly, and that the pages showing for our visible queries are the pages we want to own them. We can verify each check in Search Console, and none of them depends on a sample this small producing a reliable rate.

## FAQ

**Why don't my query rows add up to the total in Search Console?**
Anonymized queries are left out of the table but included in chart totals, and the table shows at most 1,000 rows. The difference is real data that cannot be attributed to a listed query.

**Which time zone does Search Console use?**
Pacific Time for all dates. Recent days can be preliminary, and data usually arrives within 2 to 3 days, so end your range a few days before today.

**Can I add page-filtered views together to get the site total?**
Not with confidence. A page filter can change aggregation, and "match" plus "does not match" may not sum to the total. Compare each filtered view with itself over time instead.

**How much data do I need before I judge a title or snippet change?**
There is no fixed threshold, but with only a handful of clicks a single click can swing CTR by a large margin. Start with technical and ownership fixes, which you can verify without a large sample.

**Should I use bulk data export?**
If you need more query rows than the report keeps, Google points to bulk data export for the most complete query list, though it still withholds the text of anonymized queries. Apply the same boundary checks when you work from it.

## Next step

If your Search Console data is thin and you are not sure which fix comes first, our [technical SEO service](/services/technical-seo/) identifies crawl, indexing and canonical issues and gives you a scoped path from diagnosis to implementation and validation. [Contact us](/contact/) with your site and the market you serve to start that diagnosis.
