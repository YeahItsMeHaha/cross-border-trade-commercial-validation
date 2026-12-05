# Cross-Border Trade Commercial Validation

**Case study · Vietnam → Southern California · Civil flood-control supply**

Can independent U.S. distributors buy an equivalent 14 × 26 inch plain woven polypropylene sandbag from a new source at an acceptable price, minimum order and delivery window?

**Decision · Continue evidence collection. Hold imported inventory.** Five supplier RFQs, two freight inquiries and one broker inquiry were sent on December 5, 2026. With public freight benchmarks and preliminary duties, the revised 50,000-bag 20GP case earns 11.6% modeled contribution and uses $18,420 before collection, missing the 15% and $15,000 thresholds. Counterparty replies are pending. [Phase 2 execution and model](docs/phase2-execution.md) · [Initial feasibility report](docs/market-and-decision.md)

## Evidence available today

| Evidence | Target | Current |
| --- | ---: | --- |
| Supplier research | 30 | 30 public-source candidate screens · [supplier register](data/suppliers.csv) |
| Buyer research | 30 | 30 public-source account screens · [buyer register](data/buyers.csv) |
| Qualified buyer interviews | 10 | 0 · [interview guide and CRM stages](ops/customer-discovery.md) |
| Comparable written supplier quotes | 5 | 0 · [RFQ and negotiation plan](ops/supplier-sourcing.md) |
| Cost and profitability cases | 3 | 3 assumption-based cases · [Excel workbook](outputs/commercial-model/Trade%20Economics%20and%20Scorecard.xlsx) |
| Supplier scorecard | 1 | Formula rubric and gates in the workbook · supplier grades await evidence |
| Product prototype and PRD | 1 | [Runnable concept tester](prototype/index.html) · [PRD](docs/prd.md) |
| GTM and feasibility | 1 each | [GTM plan](docs/go-to-market.md) · [feasibility report](docs/market-and-decision.md) |

The registers are a public research snapshot as of December 4, 2026. They include adjacent manufacturers, alternate channels and public agencies with different levels of fit. Each row shows the source and open question. The December 5 outreach is logged separately. Supplier performance and buyer demand still await field validation.

## Run locally

Python 3.10+ and a browser are sufficient. The Excel workbook opens independently.

```bash
python3 model/trade.py
python3 model/phase2.py
python3 model/refresh.py --as-of 2026-12-04
python3 -m http.server 8000 --bind 127.0.0.1 --directory prototype
```

Open [the concept tester](http://localhost:8000/) after starting the server. Try 10,000 bags due in 14 days, then a longer delivery window. Export a comparison brief and session events from the page. Research responses stay separate in the CRM ledger.

The model writes three cases and stress results to `build/`. The refresh produces account-stage rows, current comparable quote counts and review decisions. For real research, copy the three ledger CSVs from `ops/` to `private/`, populate them with dated evidence references, and run `python3 model/refresh.py --ledger private --out private/report --as-of YYYY-MM-DD`. Keep emails, contact details, vendor attachments, interview notes and identifiable raw analytics in private storage. The public workbook contains editable illustrative inputs and blank diligence fields. To rebuild it with the Codex workspace spreadsheet runtime, run `node model/workbook.mjs "$PWD"` with `@oai/artifact-tool` available.

## Role evidence

| Direction | Artifacts and decisions to discuss |
| --- | --- |
| Venture Building & Product | Research cohort, buyer interview guide, price and service tests, PRD, working concept, conversion and PMF criteria, CAC/LTV assumptions |
| Physical Trading & Commercial | Public trade research, FCA normalization, three-route contribution and cash comparison, quotes and negotiation protocol, proceed / pivot / stop criteria |
| Procurement & Logistics | 30 sourced supplier screens, RFQ specification, hard diligence gates, weighted scorecard, MOQ and lead-time comparison, downside and backup plan |

Implemented tools include Excel, Python, SQLite, CSV-based CRM/KPI refresh and browser-based concept analytics. The [GTM plan](docs/go-to-market.md) maps the operating data to Airtable, HubSpot, Google Forms, Power BI and hosted analytics. Those integrations require account setup. The app is a concept test built for conversations with buyers.
