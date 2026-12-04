# Go-to-market plan | U.S. stock first

## Target buyer and positioning

Lead with independent building-materials yards and regional erosion-control distributors in Orange, Los Angeles and San Diego counties. Their owner, category buyer or branch manager should have recent storm-related orders and discretion to qualify an alternate source. Use contractors to understand specifications and service failure, and government agencies to research bids and seasonality. Ask about upcoming stock checks and buyer decision dates.

The offer is a same-spec evaluation sample plus a delivered per-case quote for scheduled replenishment and regional availability. Compare the quote against the buyer's most recent incumbent purchase at the same volume, ZIP, spec and deadline. Capture delivery timing, minimum units and failure resolution in writing. Present local stock and scheduled import as two separate service options.

## Four-week field plan

| Window | Work | Evidence to capture |
| --- | --- | --- |
| Week 1 | Verify the first 12 buyer routes, send small-batch outreach, screen S01–S09 | Named buying role, actual last reorder and source, current spec, supplier legal entity |
| Week 2 | Interview ≥5 buyers, send first five supplier RFQs, request domestic and forwarder pricing | Dated work notes, quote terms, freight inclusions and tier validity |
| Week 3 | Reach 10 qualified interviews; secure five written RFQs; compare local vs scheduled offer | Cohort-level results, normalized quotes, scorecards and accepted or rejected price tests |
| Week 4 | Review margin, cash and buying intent; decide proceed, pivot or stop | Dated decision memo with observed evidence IDs, objections and owner for the next action |

## CAC, LTV and product-market fit

Plan cost per acquired **paying** organization using (research/outreach hours × hourly cost + sample and acquisition spend) divided by paying accounts from the same measured cohort. If no accounts paid, CAC is unavailable. Contribution LTV uses contribution per paid order × expected annual paid orders × modeled active years, less annual support cost over those years. Track forecast and realized separately. At a planning cost of $750 for 3 acquisitions, CAC is $250. If a customer generates $350 contribution per order, buys twice annually for two years and costs $75/year to serve, modeled LTV is $1,250 and LTV/CAC is 5×. These assumptions have no paying cohort. Compare against acquisition cost including founder time once buyers pay. Track first-order contribution net of acquisition cost, post-season repeat purchase, and reason for loss.

Price acceptance requires a written next step at a known quantity and price. Repeat purchase after successful service would provide early PMF evidence. A pilot or letter of interest alone does not establish retention. Use a cohort of qualified buyers and collect reasons for both wins and losses.

## Operating tools

- Import buyers and suppliers into Airtable as separate tables keyed by research ID. Link buyer events, quotes and scorecards to those records. Views: A-priority, next-action due, unqualified, current quote revisions and cleared suppliers.
- In HubSpot map company name and research ID to Company records, attach opportunity notes privately, and map the discovery stages to a dedicated pipeline. Keep concept review and written intent distinct. Import raw buyer or supplier communications only into the authorized private workspace.
- Power BI can import the generated CSVs project-wide. Use the buyer and supplier IDs as dimensions, set quote and model metrics to distinct account or case grain, and set Data Category to Web URL for source links. Use `DIVIDE(SUM(BuyerProgress[replied]),COUNT(BuyerProgress[cohort_date]))` to display reply conversion after typing cohort dates as dates. Filter the same outreach cohort and export the underlying records.
- Run the local refresh after CRM export. The SQL view produces readiness counts without needing cloud credentials. The local test app works for scheduled buyer interviews. Figma, Airtable, HubSpot, Power BI, Forms and hosted analytics are integration paths in this release.
