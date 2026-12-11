# KiwiFace Converters & Calculators (Plan 4), as built

**Goal:** 195 unit-converter pages and 33 calculators, generated from data with pure, tested engines.

**Converters** (`unit` engine): `src/engines/unit/units.ts` holds 14 quantities and ~110 units.
Each unit maps to its quantity's base unit: linear `v × factor + offset` (temperature uses offset)
or inverse `factor ÷ v` (L/100 km). `rule()` turns any pair into a formula sentence.
`src/tools/conv/units.ts` lists popular pairs (`PAIRS`) and generates one page per pair plus one
general converter per quantity. Each page body is built from both units' notes, the quantity intro,
a worked example and a quick-reference table (min 155 words).

**Calculators** (`calc` engine): `src/engines/calc/calcs.ts` defines form fields and a pure
`compute()` per calculator. Blank inputs throw `Incomplete` (no result shown); bad inputs throw a
message. Dates are handled in UTC. Copy in `src/tools/calc/index.ts`.

**Site:** categories `converter` and `calculator`; converter category page grouped by quantity;
homepage "Popular tools" curated across categories.

**To grow cheaply:** add pairs to `PAIRS` (each is a full page), or units to `QUANTITIES`.

**Verification:** vitest (round-trip every unit pair, formulas, all calculators with defaults),
tsc, build, smoke (356 tool pages).
