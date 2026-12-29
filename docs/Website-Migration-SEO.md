---
title: "Website migration SEO: map every URL, test it and watch the launch"
meta_title: "Website Migration SEO: URL Map, Launch Tests, Monitoring"
meta_description: "Planning a website migration? Protect your SEO: match each URL and form to its new page, run 10 launch tests and log every defect until it is fixed."
published: "2027-01-04"
updated: "2027-01-04"
---

# Website migration SEO: map every URL, test it and watch the launch

**Author:** Andrew Philip Weilbacher, founder of Advanced Digital Marketing LTDA (ADM), with 14 years of experience in MarTech development, digital marketing and automation.

## Summary

Website migration SEO is the work of giving every useful page on your old site a tested destination on the new one. A visitor who arrives from Google, an old link or a bookmark should land on a page that does the same job, in one step. Build one list of the URLs that earn clicks, leads and links, and put the forms, calculators and downloads on it too. Match each line to the page that does the same job on the new site. Before launch, test the redirects, the rendered content, the canonical tags and the language versions. After launch, keep two records: defects you can fix, and search numbers you can only watch. The demonstration below follows one invented company through the URL map, the test results and the defect log, and you can copy all three as your website migration SEO checklist.

## Key takeaways

- List functions along with pages. A cost calculator can bring in more leads than a page with five times its clicks.
- Match old and new pages by the job the visitor came to do. The home page is the wrong destination for almost every old URL.
- Use one permanent redirect per URL and keep it for at least a year.
- Block the launch when a redirect, a canonical tag, an indexing rule or a form fails its test.
- Log defects and search movement separately. A broken form has an owner and a fix. A dip in clicks needs a comparison first.

## Decide whether you need a site migration

Move the site when the platform, the domain or the URL structure has to change. If the problem is thin copy or pages that overlap, fix those pages at their current addresses and skip the risk.

A [PageSpeed Matters study of 982 sites](https://www.pagespeedmatters.com/resources/data-studies/migration-recovery), published in October 2026, tracked estimated US search traffic for sites that changed platform. In the first three months, 48.1% fell more than 10% below their earlier level. Of those, 42.6% climbed back to at least 90% of that level, and the median recovery took four months. Three to five months after the switch, the typical site had 78.4% of its earlier traffic, against 87.8% for comparable sites that stayed put.

Your type of change sets the amount of work:

| What changes | URL map and redirects | Change of Address in Search Console | Tests to run |
|---|---|---|---|
| Design only, same URLs | No | No | Rendering, canonical, functions |
| Platform or URL structure, same domain | Yes | No | All of them |
| Domain or subdomain | Yes | Yes | All of them |
| HTTP to HTTPS | Yes | No | Redirects, canonical, sitemap |
| Hosting only | No | No | Functions, speed, server errors |

Google's help page for the [Change of Address tool](https://support.google.com/webmasters/answer/9370220?hl=en) covers the third column: the tool is for moves between domains or subdomains, after the redirects are live.

## Inventory important URLs, functions and links

Build one list from several sources, because each one misses pages the others catch. Google's [site move guide](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes) names sitemaps, your most visited pages, server logs, the CMS and the Links report, and it reminds you to include images, videos and downloads.

Collect these for each URL:

- **Clicks** from Search Console over the last three months. Save the same months from last year if your business is seasonal.
- **Leads or sales** that started on the page, from your analytics or CRM.
- **Links** from other sites, from the Search Console Links report or your backlink tool.
- **The job**, in one sentence: what does the visitor come here to do?

Then walk the site as a customer and list what it does. Forms, calculators, phone links, file downloads, booking tools, customer logins, chat and tracking events rarely appear in a URL export. For each function, write what happens after the click: who gets the email, which CRM field is filled and which event fires.

Export everything before you touch the old site. After launch, this file is your only record of how it used to work.

## Map old tasks to equivalent destinations

Send each old URL to the new page that does the same job. If no page does, choose one of three things: build that page, merge the content into the closest page that can answer the visitor, or let the URL go.

Google's guide recommends [permanent server-side redirects straight to the final address](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes), warns against sending many old URLs to one irrelevant page such as the new home page, and says content you delete should return a 404 or 410. When two old pages share one job, the guide to [when to merge SEO pages](/blog/when-to-merge-seo-pages/) shows how to choose the owner before you move.

### Demonstration URL and function map (illustrative, not client data)

An invented commercial flooring contractor in Texas moves from an old `.html` site to a new platform on the same domain. It has pages in English and Spanish.

| Row | Old URL | What the visitor does there | Clicks, 90 days | Leads, 90 days | Linking sites | New URL | Decision |
|---|---|---|---|---|---|---|---|
| 1 | `/epoxy-flooring.html` | Asks for a warehouse floor quote | 640 | 18 | 12 | `/services/epoxy-flooring/` | Move |
| 2 | `/polished-concrete.html` | Compares finishes, asks for a quote | 410 | 9 | 5 | `/services/polished-concrete/` | Move |
| 3 | `/concrete-polishing-dallas.html` | Same job as row 2 | 35 | 0 | 0 | `/services/polished-concrete/` | Merge into row 2 |
| 4 | `/blog/epoxy-cost.html` | Sets a budget before calling | 1,150 | 4 | 21 | `/guides/epoxy-floor-cost/` | Move with the cost table |
| 5 | `/calc.php` | Estimates cost by square foot | 220 | 11 | 8 | `/tools/floor-cost-calculator/` | Rebuild the calculator, then redirect |
| 6 | `/files/epoxy-spec.pdf` | Downloads a spec sheet for a bid | 95 | 0 | 6 | Same address | Keep |
| 7 | `/es/pisos-epoxicos.html` | Asks for a quote in Spanish | 130 | 5 | 2 | `/es/servicios/pisos-epoxicos/` | Move, pair with row 1 |
| 8 | `/spring-2023-promo.html` | Nothing, the offer ended | 0 | 0 | 0 | None | Remove, return 410 |
| 9 | `/team.html` | Checks who does the work | 60 | 0 | 1 | `/about/` | Move the crew bios and licenses |

Watch row 5, because a redesign can drop it without anyone noticing. The calculator ranks fourth in clicks and second in leads: 8% of the clicks on this list and 23% of the leads. An export sorted by traffic puts it below three pages, and a designer who sees a plain old form may leave it out of the new site.

The function list sits next to the map:

| Function | What it did on the old site | Proof it works on the new one |
|---|---|---|
| Quote form, English | Emails sales and creates a CRM record with the page name | Test record in the CRM with the right page |
| Quote form, Spanish | Same, with the language saved | Test record marked Spanish |
| Cost calculator | Shows a range and offers a callback | Same input gives the same range as the old one |
| Phone link | Dials the tracking number | Test call shows up in the call log |
| Spec sheet | Opens the PDF | The old address returns the file |
| Lead event | Fires once per form sent | One event for one test |

## Test redirects, rendering, canonical and language versions

Run the same tests three times: on staging, on staging again after the fixes, and on the live site on launch day. Write down each result, so "we checked it" has a table behind it.

**Redirects.** Every mapped URL should answer with one permanent redirect and land on the exact page in your map. Google's [redirect documentation](https://developers.google.com/search/docs/crawling-indexing/301-redirects) lists 301 and 308 as the permanent codes and recommends server-side redirects over JavaScript, because Google might never see a JavaScript redirect if the page fails to render. Save your map as `redirects.csv`, with the full old address, a comma and the full new address on each line. Then run this in a terminal:

```bash
while IFS=, read -r old new || [ -n "$old" ]; do
  first=$(curl -s -o /dev/null -w '%{http_code}' "$old")
  read -r last hops final < <(curl -sL -o /dev/null -w '%{http_code} %{num_redirects} %{url_effective}\n' "$old")
  case "$first $last $hops $final" in
    "301 200 1 $new"|"308 200 1 $new") echo "PASS $old" ;;
    *) echo "FAIL $old: first $first, final $last, hops $hops, landed on $final" ;;
  esac
done < <(tr -d '\r' < redirects.csv)
```

It fails a temporary redirect, a chain, a dead end and a redirect that lands on the wrong page. Leave out the URLs that keep their address or return 410, and check those by hand.

**Rendering.** Compare the page source with the finished page. The main text, prices, links and headings should be in both. On the live site, URL Inspection in Search Console shows the page Google rendered.

**Canonical.** Each new page should name its own final address. Google's guide to [duplicate URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) says to use the same address in every signal, so the canonical tag, the sitemap and the internal links must all agree with the redirect.

**Language versions.** Each version must [list itself and every other version, with the full address](https://developers.google.com/search/docs/specialty/international/localized-versions), and the pages must point back to each other. Then use the language switcher on a service page and confirm that it opens the same service. The guide to [bilingual website SEO](/blog/bilingual-website-seo/) has a full test matrix.

### Demonstration release validation packet (same invented company)

| # | Check | Expected | Staging, first run | Staging, retest | Live, launch day |
|---|---|---|---|---|---|
| 1 | Redirect script | PASS on every redirected row | Fail: row 3 takes two hops | Pass | Pass |
| 2 | Removed page | Row 8 returns 410 | Pass | Pass | Pass |
| 3 | Indexing rules | Staging behind a password; live site open, with no `noindex` | Pass | Pass | Pass |
| 4 | Rendering | Cost table is in the page source | Fail: it loads after a click | Pass | Pass |
| 5 | Canonical | Each page names itself | Fail: Spanish page names the English page | Pass | Pass |
| 6 | Language versions | English and Spanish list each other; the switcher opens the pair | Pass | Pass | Pass |
| 7 | Sitemap | New URLs only, all returning 200 | Pass | Pass | Pass |
| 8 | Internal links | None points to an old URL | Fail: 14 footer links to `.html` pages | Pass | Pass |
| 9 | Forms and calculator | Each one works on phone and desktop, in both languages | Fail: Spanish form sends no email | Pass | Pass |
| 10 | Lead event | One event per form sent | Pass | Pass | Fail: fires twice |

**Launch rule for this company:** checks 1, 3, 5 and 9 block the launch. The others get an owner and a date.

Run check 3 twice on launch day. A leftover `noindex` or robots.txt block from staging is on Google's own list of [common site move mistakes](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes), and it can take the new site out of search. It also takes the pages out of AI answers in Search: Google says a page has to be [indexed and eligible to appear with a snippet](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) to show up there.

## Monitor unresolved defects and search observations

Keep two lists after launch. A defect is something broken that a person can fix. A search observation is a number that moved, and you need to compare it before you act on it.

### Demonstration defect log (same invented company, December 2026)

| ID | Found | Page | Defect | Who it hurts | Status |
|---|---|---|---|---|---|
| D-01 | Dec 2, launch check 10 | All quote forms | Lead event fires twice | Reports show double the leads | Fixed Dec 2, retested |
| D-02 | Dec 4, server log | `/brochure.pdf` | 404; it was missing from the inventory and 3 sites link to it | Buyers coming from trade sites | Redirect added Dec 4 |
| D-03 | Dec 9, URL Inspection | `/guides/epoxy-floor-cost/` | Google still shows the old URL as canonical | Nobody yet: the redirect works | Watching, recheck Dec 16 |

D-02 is why you read the 404s every day in the first week. The inventory missed a file, and the server log found it.

For search numbers, use the same baseline you saved before the move:

| What you see | What it usually means | What to do |
|---|---|---|
| Old URLs leave the index while new ones enter | The move is being processed | Keep going, compare weekly |
| One page type falls, the rest hold | A template problem | Check canonical, indexing rules and rendered text on that template |
| Clicks hold, leads fall | A form, a phone link or an event broke | Rerun checks 9 and 10 today |
| Searches for your company name hold, service searches fall | Service pages lost content, links or their match with the search | Compare the old and new page side by side |
| Everything falls on the same day | Tracking, indexing rules or a server error | Rerun checks 1, 3 and 10 first |

Check every day for the first week, every week for two months, then every month for a year. Google's guide says a medium-sized site can take [a few weeks or more](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes) to show its new URLs, and larger sites take longer. A domain change needs one more check. In October 2026, answering a site owner whose move had gone wrong after four months, Google's John Mueller advised setting up the change of address [for both the www and non-www versions](https://www.searchenginejournal.com/google-says-why-site-migrations-can-exceed-4-months/592757/).

Keep the redirects for at least a year, as Google's guide recommends, and longer if old links still send people. The guide to [choosing your next fix in Search Console](/blog/search-console-priorities/) helps once the defect log is empty.

**If you are an agency launching a client site,** attach the URL map, the validation packet and the defect log to the project before sign-off. When the client asks in month three why a page fell, you both open the same file.

## FAQ

**How do I migrate a website without losing SEO?**
List every URL that earns clicks, leads or links. Give each one a new page that does the same job, and connect them with one permanent redirect. Test redirects, rendering, canonical tags, language versions and forms before launch, then log defects every day for the first week. Rankings can still move for a few weeks while Google processes the change.

**Does changing website platform affect SEO?**
Yes, when the URLs, content, links or speed change with it. In the 982-site study above, 48.1% of the sites that changed platform fell more than 10% in the first three months. If the new platform can keep your current URLs, keep them.

**How long does an SEO migration take to settle?**
Google says a medium-sized site can take a few weeks or more. Among the sites in the study that recovered from a drop, the median was four months.

**Do 301 redirects lose ranking power?**
No. Google's site move guide says 301 and other permanent redirects do not cause a loss in PageRank. Its list of common mistakes names redirects that point to the wrong place, leftover `noindex` rules and an outdated sitemap, so test those three first.

**Can I redirect all my old pages to the home page?**
Google advises against it. The visitor loses the page they wanted, and Google sees an irrelevant destination. Redirect to the page that does the same job, and return a 404 or 410 when none exists.

**When is the best time to launch?**
Pick a period with less traffic, and a day when the people who can fix things are working. Leave a few normal working days after launch before any holiday or campaign.

## Next step

Planning a move? [Send ADM your current site address](/contact/), what is changing and your launch date, and ask for a review of your URL map before anything goes live. The [technical SEO service](/services/technical-seo/) covers redirects, canonical tags, indexing and server logs. If you also need the new site built, see [web development](/services/web-development/), where redirects, testing and monitoring are part of the migration.
