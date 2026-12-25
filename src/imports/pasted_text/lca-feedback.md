I recalculated your dataset independently

Your current 15 demo records give:

Total material = 150.5 tonnes

Total avoided CO₂e = 340.305 tCO₂e

For example, your latest PP-GF20 record is:

10 tonnes × 1000 = 10,000 kg

Virgin:

10,000 × 1.65 = 16,500 kgCO₂e

Recycled:

10,000 × 0.68 = 6,800 kgCO₂e

Avoided:

16,500 − 6,800 = 9,700 kgCO₂e

= 9.700 tCO₂e

That matches the prototype exactly.

Another example, PA66-GF30:

12 × (6.72 − 2.45)

= 12 × 4.27

= 51.240 tCO₂e avoided

Again, your prototype is correct.

So there is no mathematical problem in the main calculator.

One dataset calculation should be corrected

You describe PP-TD20 as:

80% PP (1.85) + 20% talc (0.46)

But mathematically:

0.80 × 1.85 + 0.20 × 0.46

= 1.48 + 0.092

= 1.572 kgCO₂e/kg

Your dataset currently stores:

1.62 kgCO₂e/kg

So either change the factor to approximately 1.57, or change the constituent values/methodology explaining why 1.62 is used.

The other PP-GF rule-of-mixture calculations are good:

PP-GF10 → 1.75 ✅
PP-GF20 → 1.65 ✅
PP-GF30 → 1.55 ✅
PP-GF40 → 1.45 ✅

Your ABS-PC50 value is also fine after rounding:

0.5(3.45) + 0.5(6.58) = 5.015 ≈ 5.02 ✅

ABS-PC30 should mathematically be:

0.7(3.45) + 0.3(6.58) = 4.389

So normally 4.39, whereas the dataset contains 4.43. That difference should either be corrected or explained.

The biggest issue is actually the source attribution

Your code labels SRC001 as:

“PlasticsEurope Eco-profiles – Plastics the Facts 2022”

Those are not the same publication.

“Plastics – the Facts 2022” is mainly an overview of European plastics production, demand, conversion and end-of-life data; it isn't the specific polymer Eco-profile dataset you should cite for emission factors.

PlasticsEurope has a separate Eco-profiles collection containing specific datasets for PP, HDPE, LDPE, ABS, PA6, PA6.6, glass-filled PA6/PA6.6 and polycarbonate. That is the more appropriate source to reference.

So change something like:

PlasticsEurope Eco-profiles – Plastics the Facts 2022

to something closer to:

“PlasticsEurope Eco-profile and Environmental Product Declaration datasets”

and ideally reference the specific polymer report/version/year beside each factor.

That will make your SIH explanation much stronger.

There is also a system-boundary problem

Your code says:

“System boundary consistent between virgin and recycled”

but elsewhere says:

Virgin: cradle-to-gate
Recycled: collection → sorting → washing → re-compounding

Those aren't automatically identical system boundaries.

The calculator equation itself is fine for an indicative avoided-emissions comparison, but I would not claim that the boundaries are scientifically identical unless every factor has been harmonised to the same functional unit and methodology.

A safer prototype description would be:

“Estimated avoided emissions compared with an equivalent virgin-material production baseline using published secondary LCA emission factors.”

That is much harder for judges to challenge.

Another important issue: don't call the dashboard “real-time”

The dashboard currently says things like:

“Real-time carbon savings”
“Live · Sep 2026”
“verified records”

But those 15 transactions are literally hard-coded in records.ts.

For a prototype, that's completely acceptable—but call them what they are.

Better wording:

“Prototype Carbon Dashboard”

and:

“Demo dataset · Sep 2026”

and instead of:

“15 verified records”

use:

“15 calculation records”

because nothing in the program digitally verifies those transactions.

Your “Verified Data Sources” label is also a little too strong

The sources are credible categories—PlasticsEurope and ecoinvent are legitimate LCA sources. PlasticsEurope itself describes its Eco-profiles as representative datasets used by LCA practitioners and incorporated into databases including ecoinvent.

However, your exact numerical factors aren't all demonstrably traceable from the generic URLs currently stored in the code.

So for now I'd rename:

VERIFIED DATA SOURCES

to:

REFERENCE DATA SOURCES

or:

LCA DATA SOURCES

until you have a page/report/table reference for every factor.

There's also an AR6 consistency issue

Your dashboard says:

“IPCC AR6 GWP100”

and your Transparency page says effectively all results use AR6 unless otherwise stated.

But some factor metadata says things such as:

ReCiPe 2016 GWP100

and your sources contain different methodologies.

That's not necessarily mathematically wrong because the factors are already expressed as kgCO₂e/kg, but you shouldn't imply every value was recalculated under one identical AR6 methodology unless you actually did that harmonisation.

Use something like:

“CO₂-equivalent factors from published LCA sources; methodology shown per dataset.”

Much safer.

One more thing about your original SIH algorithms

This ZIP does not contain the Supplier Intelligence Map algorithms we discussed earlier.

I specifically checked for them.

There is currently no:

Haversine distance algorithm, supplier weighted decision score, supplier location/map calculation, or transport emissions model.

This ZIP is now essentially a plastic recycling carbon-intelligence/calculator prototype.

Its main algorithm is:

CO₂e avoided = (Virgin EF − Recycled EF) × Quantity

So don't tell judges that this exact version currently uses Haversine or weighted supplier scoring unless you add those modules back in.

Final verdict

I would rate the current state roughly:

Calculation code: 9.5/10 ✅

Internal demo dataset calculations: 9/10 ✅

Scientific/source traceability: 6.5/10 ⚠️

Prototype UI/logic structure: 9/10 ✅

Production readiness: 5/10 — which is normal for an SIH prototype.

The good news is that the core system isn't broken. The major issues are mostly scientific wording, two rule-of-mixture values, source traceability, and claims like “live” and “verified.”

And importantly, your disclaimer already says the values are indicative screening estimates rather than an ISO-verified PCF/EPD, which is the right direction. PlasticsEurope also emphasizes ISO 14040/14044 and related LCA standards when applying these datasets.