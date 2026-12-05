# Sourcing execution and revised import economics

**December 5, 2026 · First outreach wave**

Keep inventory on hold. The November freight benchmarks weaken the modeled import case. At the same $0.50 selling price, the 50,000-bag 20GP case earns an estimated 11.6% contribution and consumes $18,420 before collection. It misses both the 15% contribution and $15,000 cash thresholds. Five same-spec RFQs, two freight inquiries and one classification inquiry were sent. Counterparty replies will determine whether a smaller lot or different terms can clear the thresholds.

## Seven execution items

| # | Work | Status on December 5 (Pacific) |
| --- | --- | --- |
| 1 | Contact suppliers and obtain comparable written quotes | Five individual CBTC-01 RFQs sent for 10k / 25k / 50k bags. Written comparable quotes received: 0. |
| 2 | Contact and interview buyers | Deferred. No buyer outreach or interview recorded in this phase. |
| 3 | Obtain actual MOQ, delivery and payment terms | Requested on all five RFQs. No project-specific terms received. A domestic catalog benchmark is available below. |
| 4 | Compare logistics | Public freight comparison completed. Two freight providers were asked to quote the same proposed cargo and delivery ZIP. No tailored written rate received. |
| 5 | Classify and estimate entry charges | Public-source estimate completed. One Los Angeles customs broker was asked to review classification, rates, origin and scope. Professional confirmation pending. |
| 6 | Enter business inputs in P3/P6 | Public catalog, freight and statutory inputs are in the P6 model. Dated cash events were run through P3 and reconciled across four routes. Replace unverified procurement and freight inputs as responses arrive. |
| 7 | Log customer feedback and update the prototype and decision | Prototype and feedback work deferred. The inventory recommendation reflects the revised freight and duty assumptions. |

Supplier outreach used the same civil-use spec throughout. Empty white 14 × 26 inches, plain PP weave, no coating, laminate or liner, sewn bottom, attached tie and 100 bags per bundle. Quote requests use USD and a named FCA handover. They request legal manufacturer, factory, MOQ, tier price, production lead time, deposit and balance milestones, validity, packing and country-of-origin information. Direct manufacturer contacts were verified on their business websites. Alibaba catalog screening returned similar items but no verified quote for the Vietnamese origin and full specification. The private ledger retains the sent items and replies.

## Logistics

Baseline is Hai Phong FCA → Los Angeles/Long Beach → commercial dock in Ontario, CA 91761. Use provisional packing of 5 CBM/750 kg per 10,000 and 25 CBM/3,750 kg per 50,000 pending a factory pack-out. The request used a provisional January 15, 2027 cargo-ready date. Ocean references have different observation dates and omit local charges.

| Equipment | Public ocean reference | P6 input | What remains open |
| --- | --- | ---: | --- |
| LCL, 10k | Flexport displayed $1,305 base for 5 CBM/750 kg, 18 days ocean, expired Sep 16. Navo's Nov 11 indicative $410–570 at 2 CBM implies $1,025–1,425 at 5 CBM if volume scales linearly. | $1,305 | Current shipment-specific rate, CFS charges, W/M minimum and door lead time |
| 20GP, 50k | Navo Nov 9 port-to-port, $5,976 lowest and $7,227 median | $7,227 | Verified stowability of the 25 CBM lot, equipment, local charges and tariffs |
| 40HC, 50k | Navo Nov 9 port-to-port, $8,262 lowest and $8,512 median | $8,512 | Jan space, local charges and forwarder inclusions |

Port pricing stays separate from origin handling, destination fees, insurance, brokerage, ISF, bond, government fees and trucking. Estimate or confirm each from the actual FCA handover. [Flexport historical lane](https://www.flexport.com/rates/vnhph/uslax) · [Navo lane snapshot](https://www.navo24.com/freight-rates/lanes/from-vietnam-to-united-states/from-haiphong-to-los-angeles/).

The domestic benchmark is Uline S-8419W at $43 per 100 on ten or more bundles. The listing showed 100 as the smallest order unit and indicated in-stock shipping. That is dispatch, with delivery time and pricing subject to stock and destination. Its published options include card at order and net 30 subject to approved credit. Model the 10,000-bag order at the catalog tier plus the earlier unverified local freight input. [Uline product and price](https://www.uline.com/Product/Detail/S-8419W/Sandbags/Sandbags-14-x-26-White) · [Uline payment terms](https://www.uline.com/CustomerService/ULINE_FAQ_Ans?FAQ_id=15).

## Classification and entry

- CBP NY I89540 distinguished construction sandbags from packing sacks. It used 6307.90.9889 for the historical sandbag. Current statistical suffix .91 under 6307.90.98 is the working candidate with a 7.0% general rate. The earlier HS 630533 trade series remains upstream context for woven packing sacks. A product-specific determination needs the full sample, width of the PP strips and intended use. [CBP ruling reproduced in the USITC hearing record](https://www.usitc.gov/press_room/documents/testimony/701_601_003.pdf#page=77) · [Current USITC tariff lines](https://hts.usitc.gov/reststop/search?keyword=6307.90.98).
- The budget carries 12.5% provisionally under Vietnam Section 301 heading 9903.05.84, giving 19.5% with MFN before user fees. The matched 6307.90.98 entries in the CBP exemption attachment fall under country-specific headings for other origins. Check for subsequent entry-date changes and any case-specific exception. The separate structural excess-capacity measure was proposed as of this review and is excluded from the base. [USTR July action](https://www.govinfo.gov/content/pkg/FR-2026-07-28/html/2026-15181.htm) · [CBP implementation and attachment](https://content.govdelivery.com/accounts/USDHSCBP/bulletins/421d887) · [USTR later proposal](https://ustr.gov/sites/default/files/files/Press/Releases/2026/Vietnam%20FRN%20Final%20Signed.pdf).
- Apply 0.3464% formal MPF with FY2027 floor of $34.58 and cap of $670.86, plus 0.125% ocean HMF on assumed entered value. Formal entry is a budget assumption even for the smaller lot. Brokerage, ISF and bond remain estimates. [FY2027 fee notice](https://www.govinfo.gov/content/pkg/FR-2026-07-31/html/2026-15530.htm) · [CBP HMF guidance](https://www.help.cbp.gov/s/article/Article-1105?language=en_US).
- Confirm the declared origin, construction, marking and AD/CVD scope before committing. The Vietnam laminated-woven-sacks orders describe particular laminated and printed constructions. The RFQ calls for plain unlaminated material. Record the factory spec and the broker's written scope view. [Commerce continuation and scope](https://public-inspection.federalregister.gov/2024-28022.pdf).

## Revised cost decision

All rows use the same $0.50 selling-price hypothesis. Vietnam goods price, supplier payment terms, packing, landed local charges and sales assumptions still come from the first model. Public observations are logged by input and date. [Source register](../data/phase2_benchmarks.csv) · [Phase 2 workbook](../outputs/commercial-model/Phase%202%20Trade%20Economics.xlsx).

| Route | Landed / saleable bag | Contribution | Margin | Cash before collection | Price for 15% margin |
| --- | ---: | ---: | ---: | ---: | ---: |
| U.S. catalog, 10k | $0.510 | −$577 | −12.1% | $5,252 | $0.661 |
| Vietnam LCL, 10k | $0.498 | −$506 | −10.8% | $5,089 | $0.653 |
| Vietnam 20GP, 50k | $0.357 | $2,503 | 11.6% | $18,420 | $0.521 |
| Vietnam 40HC, 50k | $0.383 | $1,170 | 5.4% | $19,705 | $0.558 |

At unchanged goods, timing and selling assumptions, a 50k lot needs about **$6,522 or less in ocean freight** to reach 15% margin and about **$3,807 or less** to stay within $15,000 pre-collection cash. At the lowest published 20GP sailings, the model can clear the margin hurdle while cash still exceeds the budget. A signed customer deposit, a smaller consolidated lot or terms that actually defer payment beyond initial collections could change peak cash. A reduced supplier deposit alone changes early exposure and financing but preserves the modeled peak where the balance is due before collection.

Export the reproducible P6 inputs, outputs and USD cash events with `python3 model/phase2.py`. From the local P3 checkout run `PYTHONPATH=src python3 scripts/review_sourcing_cash.py '../Cross-Border Trade Commercial Validation/build/p3_cash_events.csv'`. P3 uses the same deposit, departure, arrival and buyer-collection events with ACT/365 for this case. Its standard copper model retains ACT/360. P3 and P6 agree for financing expense, peak cash and contribution on all four routes.

## When replies arrive

Enter one row per supplier, quantity tier and revision in the private quote ledger. Preserve original PDFs or email evidence. Use the actual MOQ and currency. Map deposit and balance triggers to dated events, recalculate packing-based charges and replace the modeled freight, customs and payment assumptions only when the terms align with the requested route. Compare costs at the same finished bag spec and destination. The first supplier follow-up window is December 11 after five U.S. business days.
