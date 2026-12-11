# KiwiFace Plan 6: Past 1,000 Tools

**Goal:** Grow from 656 to 1,000+ tools. **Result:** 1,015 tools, 1,029 pages built, 146 tests passing.

## Batches (all done)

- [x] **A. Calculators (+67).** `src/engines/calc/more.ts` (finance, health, math, home, school, dates), `all.ts` merges with `CALCS`, `roundTo` fixes half-up rounding and -0. Pages in `src/tools/calc/more.ts`.
- [x] **B. Random generators (+18, new `random` category).** `src/engines/random/random.ts` (crypto RNG with rejection sampling), `Ui.tsx` (13 modes), pages in `src/tools/random/index.ts`.
- [x] **C. Converters (+233 pairs).** New units in `src/engines/unit/units.ts`, new quantities force, torque, frequency, density and flow; pairs in `src/tools/conv/units.ts`.
- [x] **D. Developer utilities (+41).** Ops in `src/engines/text-transform/ops/devtools.ts`, pages in `src/tools/dev/utils.ts`: JSON to TypeScript, Go and JSON Schema; CSV, TSV and Markdown/HTML tables; query strings, URL parser, Punycode, HTML to JSX, regex escape; line endings, Unicode and SQL escaping; CRC32, Base32, Base58; JSON sort, flatten and unflatten, TOML, .env; cron, chmod, subnet, IP to and from decimal; number to words, Luhn, IBAN, ISBN.

## New dependencies
- cronstrue 3.67.0 (MIT), smol-toml 1.9.1 (BSD-3-Clause), both loaded only when used.

## Verification
- `npx vitest run`: 146 passed. `npx tsc --noEmit`: clean.
- `npm run build`: 1,029 pages. `npm run test:smoke`: OK, 1,015 tool pages. Sitemap: 1,027 URLs.
- Browser check not run (Playwright browser not installed).
