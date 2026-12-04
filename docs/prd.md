# PRD | Guided replenishment comparison

**Status** — prototype ready for buyer sessions. Launch decisions depend on field evidence.

A regional buyer comparing flood-control bag supply needs a clear quote on quantity, comparable spec, delivered price and timing. During discovery, test whether a scheduled option is valuable enough to accept its timing or minimum versus local fulfillment.

## Scope and test

The facilitator opens the lightweight comparison during a call after discussing the buyer's most recent real order. Ask the participant to enter the same quantity and required delivery window. Show an assumed local-stock offer and scheduled import option side by side. The buyer should be able to identify when each misses the stated deadline, estimate scenario spend, and export a plain-language discussion brief. Requests and responses are recorded separately by the researcher in the private CRM.

| Requirement | Acceptance |
| --- | --- |
| R1. Compare the same item | Both cards clearly specify empty 14 × 26 in woven PP and display example pricing, minimum and approximate readiness. |
| R2. Reflect the buyer's baseline | Enter positive whole units and days. The app recomputes spend and flags a missed minimum or deadline without silently changing the request. |
| R3. Capture a portable brief | Export a local text file containing the entered constraints and both scenarios. It labels price and dates as assumptions. |
| R4. Observe study behavior | Export local event counts for opened concept, compared options and exported brief. Fields cover event name, anonymous session ID and UTC time. |
| R5. Preserve a clear decision | No payment or submission. The buyer and facilitator can select incumbent / local / scheduled / none in the interview. Only dated, evidence-backed CRM entries count toward validation. |

## Success criteria

Task success is the buyer identifying the cheaper feasible option or saying neither meets their constraints, then explaining the decision in their own words. Target six of eight concept sessions completing this unaided. Track mistaken unit assumptions and reasons for choosing incumbent. Target at least three distinct accounts with a written price-and-quantity next step before treating the concept as commercially promising. Follow actual paid pilot, on-time and in-full delivery and repeat purchase when they occur.

## Design handoff

Structure: heading → requirement form → comparable offer cards → export actions. Desktop places cards side by side and mobile stacks them. Use native labels and controls, prominent status text and an explicit comparison action. Duplicate this flow in Figma only when a design handoff is needed. The runnable [prototype](../prototype/index.html) is the reference for buyer sessions.
