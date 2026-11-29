# Supporting Analysis — CampusFest Delhi NCR / Attendee Growth

**Prepared for Yash Baheti · Roll No. 23155126 · Mining Engineering · IIT (BHU), Varanasi**

## Decision

Select **Challenge A — Attendee Growth**. The attendee workbook supports a measurable end-to-end acquisition funnel from identified external people through registrations to distinct admitted-and-verified attendees. The analysis can compare campaign spend with attributed attendance while retaining unattributed records separately.

## Source facts recomputed from Attendee Dataset.xlsx

- 3,685 people rows: 3,625 external, 40 internal, 10 staff and 10 test.
- 2,840 distinct registration IDs across 2,840 people IDs.
- Latest registration status per registration ID: 2,540 confirmed, 183 cancelled, 88 waitlisted and 29 interested.
- 3,390 check-in event rows; do not treat event rows as people.
- 2,050 distinct external people have at least one admitted + verified check-in.
- 2,090 distinct people across all person types have admitted + verified check-ins; external attendance is 2,050.
- 2,800 campaign-attributed registrations and 40 unattributed registrations.
- 1,925 campaign-attributed external attendees and 125 unattributed external attendees.
- Total marketing spend ₹2,74,000; platform sums: 1,032,918 impressions, 668,711 reported reach, 24,736 sessions and 5,574 registration starts.

## Formulas

1. Identified-to-registration conversion = 2,840 / 3,625 = 78.34%.
2. Registration-to-attendance conversion = 2,050 / 2,840 = 72.18%.
3. Cost per attendee = campaign spend / distinct attributed attendees.
4. Campaign show rate = distinct attributed attendees / campaign-attributed registrations.
5. Overall cost per attendee = ₹274,000 / 2,050 = ₹133.66.
6. Base planning bridge = 2,050 + 269 + 397 + 107 + 114 + 30 − 464 = 2,503.
7. Budget total = ₹49k + ₹102k + ₹20k + ₹64k + ₹15k + ₹18k + ₹32k = ₹300k.

## Five ranked strategic bets

1. **Referral engine — ₹49k.** Use a unique link per registrant and reward only a referred friend who has a verified check-in. Modelled contribution +269.
2. **Society partnerships — ₹102k.** Pilot ten DU/NCR societies, then scale up to sixty with group codes and group passes. Modelled contribution +397.
3. **Show-up programme — ₹20k.** Reconfirm at T−7 days and message at T−2/T−0; use a 10% holdout and verified check-ins to measure lift. Modelled contribution +107.
4. **Ambassadors 2.0 — ₹64k.** Recruit fifty ambassadors in nearby NCR campuses and pay for verified attendee quality. Modelled contribution +114.
5. **Paid retargeting test — ₹15k.** Stop broad prospecting and flat-fee creators; keep only a capped retargeting test. The −464 is the net reduction in the model when moving away from the old paid/creator mix, not the incremental result of retargeting.

Always-on organic is budgeted at ₹18k (+30 attendees) and ₹32k is held as reserve; neither is counted as one of the five ranked bets.

## Pre-agreed operating gates

- Cost per projected attendee: scale at or below ₹100; fix between ₹100–₹240; stop above ₹240.
- Registration pace: 892 by T−8, 1,387 by T−6, 1,947 by T−4, 2,684 by T−2 (historical pacing reference).
- At T−6, release stretch budget only if at least 1,519 registrations, at most ₹120 per projected attendee and venue capacity are confirmed.
- If lead-to-registration conversion is below 72% for seven days, fix landing page/form.
- If registrations are on pace but projected show rate is below 76%, shift effort from acquisition to show-up.
- Referral scale gate: at least 32 referral registrations per 100 other registrations; stop below 15.
- Society scale gate: at least 21 registrations per signed society; stop below 9.
- Show-up scale gate: at least +6.7 percentage points versus holdout; stop below +2.8 points.
- Ambassador scale gate: at least 18 registrations per ambassador; stop below 8.
- Paid retargeting scale gate: at most ₹50 per registration; stop above ₹120 after ₹10k spend.

## Risks / caveats to disclose

- Historical campaign attribution is not a causal experiment. Use holdouts and controlled pilots before scaling.
- Platform reach/session values are summed events and are not unique persons.
- Unattributed attendance and registration must remain visible as unattributed.
- Venue capacity is not supplied; the 2,200 visitors/day and 600 entries/hour figures are planning assumptions in the deck and require validation.
- The deck rounds funnel conversion percentages. Its rounded rate × rounded registrations plus a held-constant unattributed-attendee estimate can differ by one or two attendees from the strategy bridge. Reconcile exact counts before presenting the model as exact.
- The dataset's Read me sheet explicitly describes CampusFest 2025, all people and campaign activity as synthetic. Do not present them as real business results.
