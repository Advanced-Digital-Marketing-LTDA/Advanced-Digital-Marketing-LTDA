---
title: "Measure SEO through qualified leads and revenue"
meta_title: "SEO ROI: Measure SEO by Qualified Leads and Revenue"
meta_description: "Measure SEO ROI through qualified leads, sales and margin: define each stage, link organic landing pages to CRM outcomes, and report attribution limits."
published: "2026-12-21"
updated: "2026-12-21"
---

# Measure SEO through qualified leads and revenue

**Author:** Andrew Philip Weilbacher, founder of Advanced Digital Marketing LTDA.

## Summary

To measure SEO ROI, follow organic visitors past the click to the inquiry, the qualified lead, the sale and the margin that sale leaves. Write down what counts at each stage. Store the organic source and landing page on the lead record in your CRM, then report the margin from sales credited to organic search next to what SEO cost. Show assisted revenue and leads with no known source as separate rows, and read the result as a range, because attribution assigns credit and a sales cycle delays the answer.

## Key takeaways

- Define four stages before you count anything: inquiry, qualified lead, sale and gross margin.
- Store the first known source, the latest source and the landing page on every lead record. The website cannot see which leads became customers, so the CRM has to send that back.
- Compute SEO ROI from gross margin, not revenue: (margin credited to organic search minus SEO cost) divided by SEO cost.
- Keep credited revenue, assisted revenue and unassigned leads in separate rows. Adding them together counts the same sale twice.
- Group leads by the month they arrived and re-read the cohort as open deals close. A quarter-old cohort can still be missing most of its sales.

## Define inquiry, qualified lead, sale and margin

Most arguments about SEO ROI are about definitions. Agree on these four with sales and finance, and write each one where the whole team can see it.

- **Inquiry.** A person asked for something: a form submission, a booked call, a tracked phone call or a chat that left contact details. Count people, not submissions, so one buyer who fills in two forms is one inquiry.
- **Qualified lead.** An inquiry your team accepts as a fit, judged by written criteria such as service area, budget range, timeline and decision role. The criteria should not change with the channel the lead came from.
- **Sale.** A signed contract or a paid first order, dated on the day it closed.
- **Gross margin.** Revenue from the sale minus the direct cost of delivering it. Use the figure finance already reports, so a sales director and an accountant read the same number.

Google Analytics 4 has [recommended events for each lead stage](https://support.google.com/analytics/answer/9267735): `generate_lead` when someone submits a form or information, `qualify_lead` when the lead is marked as fitting your criteria, `disqualify_lead`, `working_lead`, `close_convert_lead` when the lead becomes a customer, and `close_unconvert_lead` when it does not. The [Lead acquisition report](https://support.google.com/analytics/answer/16376749) counts unique users with `generate_lead`, `qualify_lead` and `close_convert_lead` as new, qualified and converted leads. Those counts are users, so they can differ from the deal count in your CRM. Treat the CRM as the record of sales and margin, and GA4 as the record of how people arrived.

## Connect landing page and source context to CRM outcomes

The website sees the visit and the form. Only your CRM knows which lead became a sale. Measuring SEO by revenue means joining the two.

**Capture source context when the lead is created.** In HubSpot, the [Original Traffic Source property](https://knowledge.hubspot.com/properties/understand-traffic-source-properties) shows the first known web source for a contact, and Latest Traffic Source shows the most recent one. For Organic search, the drill-downs hold the search term when it is available and the search engine site. HubSpot sets these values with tracking cookies, and the same page warns that an ad blocker can block those cookies and change the values. Whatever CRM you use, add the landing page URL of the first visit to the lead record, so you can group sales by the page that started them.

**Send the outcome back.** When a lead is qualified or closed in the CRM, record that stage in GA4 too. The [Measurement Protocol](https://developers.google.com/analytics/devguides/collection/protocol/ga4) sends events to Google Analytics servers in HTTP requests and lists offline conversions as a use. Google also says it is meant to augment tagging on the site, not replace it, so the original visit still has to be tagged.

**Know which source each report shows.** GA4's [traffic-source dimensions](https://support.google.com/analytics/answer/9756891) define Organic Search as arrivals through non-ad links in organic search results, including AI Overviews and AI Mode. The first user dimension credits the channel that first brought the user, the session dimension credits the channel that started each session, and the event-scoped default channel group uses the property's attribution model, which is data-driven by default. One lead can therefore sit under organic search in one report and under paid search in another. Pick the dimension that matches your question and name it in the report.

**Keep the unknowns visible.** Some leads will arrive with no source: phone calls from a number that is not tracked, contacts added by hand, visitors whose cookies were blocked. Give them their own row labeled "Unassigned." Do not spread them across channels in proportion to the known leads, because that hides how much of the result is a guess. An optional, open-ended "How did you hear about us?" field on the form helps here, including for buyers who started in an AI answer. Keep those answers in their own column next to the tracked source, and do not overwrite either one with the other.

## Show costs, assisted versus credited revenue, and SEO ROI

**Costs.** Count what SEO cost in the same period as the cohort: agency or staff time, content production, development work on the site and tools. Leave out costs that would exist without SEO, such as hosting the site you already run.

**Credited revenue.** Pick one rule and keep it: for example, a sale is credited to organic search when organic search is the contact's original source. HubSpot's [attribution reports](https://knowledge.hubspot.com/reports/understand-attribution-reporting) show how much the rule matters. Its first interaction model gives 100% of the credit to the first interaction, last interaction gives 100% to the last, and other models split it. Its revenue attribution reports include only closed-won deals with at least one associated contact and with an amount, create date and close date. In GA4, the [paid and organic last click model](https://support.google.com/analytics/answer/10596866) gives 100% of the value to the last channel clicked before converting, and data-driven attribution distributes credit using the property's data.

**Assisted revenue.** These are sales where organic search appears on the path but your rule did not credit it, such as a buyer who first clicked an ad and later came back through a guide on your site. Report them in a separate row. Never add assisted revenue to credited revenue: the same sale would then count once for paid search and again for SEO.

**The ROI formula.** Use gross margin:

SEO ROI = (gross margin credited to organic search − SEO cost) ÷ SEO cost

Revenue overstates the return whenever delivery has real costs. If you also run paid search, keep its cost and margin in a separate row of the same worksheet, so both channels are judged on the same definitions.

## Review uncertainty, lag and what to change

**Lag.** A sale can close months after the first organic visit. Group leads by the month they arrived and keep re-reading that cohort as deals close. A cohort from last quarter with many qualified leads still open is still in progress, so its low sales count says little yet. Note how many qualified leads are still open in every report.

**Uncertainty.** Attribution assigns credit; it does not prove that SEO caused the sale. Some buyers who arrived through organic search knew your brand and would have found you anyway. In the Search Console Performance report, separate [branded and non-branded queries](https://support.google.com/webmasters/answer/17011259) when the filter is available for your property, and look at non-brand organic leads on their own. Report ROI as a range: the low end with unassigned leads left out, the high end with every unassigned sale counted as organic. If the decision changes between the two ends, fix source capture before you change the SEO plan.

**What to change.** Read the worksheet from left to right and act on the first stage that breaks:

| What the cohort shows | Likely constraint | Next step |
|---|---|---|
| Organic inquiries are few | Search visibility or page fit | Use Search Console to [pick the next technical or page fix](/blog/search-console-priorities/) |
| Many inquiries, few qualified | Query intent or form | Check which queries and pages feed the form, using a [traffic and lead-quality diagnosis](/blog/traffic-without-qualified-leads/) |
| Qualified leads that do not close | Sales process or offer | Review follow-up and the offer with sales. That fix sits outside SEO |
| A large unassigned row | Measurement | Fix source capture first, or the next report will carry the same gap |
| Sales close, but margin is thin | Service mix | Point SEO work at pages for higher-margin services |

## Synthetic demonstration: organic lead-to-sale cohort worksheet

Every number below is a synthetic demonstration built to show the method. The figures are not client results and do not describe any real business. Replace them with your own CRM export.

**Definitions used in this demonstration.** Cohort: inquiries received July 1 to September 30, 2026. Outcomes read on December 1, 2026. Source: the contact's original traffic source. Qualified: accepted by sales against written criteria. Sale: signed contract. Gross margin: 40% of revenue, as finance reports it.

| Source row | Inquiries | Qualified | Sales | Lost | Still open | Revenue | Gross margin |
|---|---|---|---|---|---|---|---|
| Organic search, service pages | 60 | 24 | 6 | 5 | 13 | $54,000 | $21,600 |
| Organic search, guides and blog | 40 | 8 | 1 | 3 | 4 | $7,500 | $3,000 |
| Organic search, landing page not recorded | 12 | 4 | 1 | 1 | 2 | $9,000 | $3,600 |
| Unassigned (untracked calls, manual entries, blocked cookies) | 30 | 12 | 3 | 4 | 5 | $27,000 | $10,800 |
| All other known sources | 90 | 30 | 8 | 10 | 12 | $72,000 | $28,800 |
| **Total** | **232** | **78** | **19** | **23** | **36** | **$169,500** | **$67,800** |

**Organic search, credited by original source.** 8 sales, $70,500 in revenue and $28,200 in gross margin. SEO cost for the quarter in this demonstration: $9,000.

- ROI, low end (unassigned left out): ($28,200 − $9,000) ÷ $9,000 ≈ 2.1, or 213%.
- ROI, high end (all unassigned sales counted as organic): ($39,000 − $9,000) ÷ $9,000 ≈ 3.3, or 333%.

**Assisted, in its own row.** In this demonstration, 3 more sales worth $25,500 had an organic visit on the path after a different original source. They stay in their own row and are not added to the figures above.

**How to read it.** The range is wide because 30 inquiries have no source, so the first fix is source capture on phone calls and manual entries. The service-page row produced most of the credited margin from 60 inquiries, while the guide row produced one sale from 40, so guides that rank for buyer queries should point readers to the matching service page. And 19 of the 36 organic qualified leads are still open, so this cohort should be read again in January before anyone calls it a final number.

## FAQ

**How do you calculate SEO ROI?**
Subtract SEO cost from the gross margin of sales credited to organic search, then divide by SEO cost. Use one written crediting rule, keep assisted sales in a separate row and give a range when some leads have no known source.

**Why use gross margin instead of revenue?**
Revenue ignores the cost of delivering what you sold. Two services with the same price can leave different margins, and SEO that brings in the low-margin one is worth less.

**Can Google Analytics 4 show revenue from SEO on its own?**
Only if the sale reaches GA4. The website sees the visit and the form; the CRM knows the outcome. Send `qualify_lead` and `close_convert_lead` back, for example through the Measurement Protocol, and keep the CRM as the record of sales and margin.

**What is the difference between assisted and credited revenue?**
Credited revenue is what your attribution rule assigns to organic search. Assisted revenue comes from sales where organic search appeared on the path but the rule credited another channel. Report both, and never add them together.

**How long should I wait before judging SEO revenue?**
At least as long as your typical sales cycle after the cohort closes. Group leads by arrival month and keep re-reading each cohort until few qualified leads remain open.

**What should I do with leads that have no source?**
Report them as an "Unassigned" row, use them to set the low and high ends of the ROI range, and fix source capture for the channels that produce them.

## Next step

If your cohort shows too few organic inquiries, or inquiries that start on the wrong pages, the [technical SEO service](/services/technical-seo/) from Advanced Digital Marketing LTDA (ADM) covers crawl, indexing and canonical fixes from diagnosis to validation, and its reports keep Search Console data, site analytics and qualified business outcomes apart. [Contact ADM](/contact/) with your site, the CRM you use and the period you want to measure.
