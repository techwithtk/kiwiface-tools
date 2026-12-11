# KiwiFace Plan 5: Text, Colour, QR & Code Formatter Tools

> Executed inline on branch `feat/plan5`. Steps below are recorded as completed.

**Goal:** Add about 300 tool pages in four batches, with no server-side processing.

**Architecture:**
- Two new engines: `color` and `qr`.
- The `text-transform` engine gets new ops: `textOps` and `codeOps`.
- Pages are generated from data tables in `src/tools/{text,color,qr}` and `src/tools/dev/code.ts`.

**Tech:**
- qrcode (MIT), jsbarcode (MIT), jsqr (Apache-2.0)
- prettier (MIT), sql-formatter (MIT), terser (BSD-2), csso (MIT), marked (MIT), turndown (MIT)

## Global Constraints
- Every tool page meets the SEO bar enforced by `registry.test.ts`:
  - body of at least 100 words
  - at least 2 FAQs
  - summary of 160 characters or fewer
- Every placeholder runs through its own op without throwing.
- Heavy libraries load only through dynamic `import()`.

## Batch A: Text tools (57)
- [x] `src/engines/text-transform/ops/text.ts`, with 22 tests
- [x] `src/tools/text/index.ts`
- [x] Categories added: text, color, qr

## Batch B: Colour tools (168)
- [x] `src/engines/color/colors.ts`, with 6 tests:
  - parse and format HEX, RGB, HSL, HSV, CMYK and CSS names
  - WCAG contrast
  - harmonies
  - dominant colours
- [x] `src/engines/color/Ui.tsx`, with modes: convert, info, contrast, palette, gradient, random, picker, mixer
- [x] `src/tools/color/index.ts`:
  - 18 converters
  - 8 scheme pages
  - 9 utility tools
  - 139 CSS named-colour pages, with generated text of at least 100 words
- [x] `spaced.test.ts`, which checks that every CSS colour name splits into words

## Batch C: QR & barcodes (50)
- [x] `src/engines/qr/payload.ts`, with 8 tests:
  - 13 QR content kinds with correct escaping
  - 14 barcode formats, each validated against JsBarcode
- [x] `src/engines/qr/Ui.tsx`:
  - QR maker (colours, size, error correction level; PNG and SVG download)
  - barcode maker
  - scanner (image upload and camera)
- [x] `src/tools/qr/index.ts`:
  - 13 QR generators
  - 8 social profile QR pages
  - scanner
  - 15 barcode pages

## Batch D: Code formatters (35)
- [x] `src/engines/text-transform/ops/code.ts`, with 4 tests:
  - Prettier with 11 parsers
  - Terser, CSSO, an HTML minifier and an SQL minifier
  - sql-formatter for 14 dialects
  - marked, turndown, and XML format and minify via fast-xml-parser
- [x] `src/tools/dev/code.ts`

## Wiring and verification
- [x] Added `color` and `qr` to `ids.ts` and `ToolRunner`
- [x] Nav now includes Text, Colours and QR; four tools added to the homepage popular list
- [x] Registry minimum counts:
  - developer: 85 or more
  - text: 50 or more
  - color: 150 or more
  - qr: 35 or more
- [x] Checks run, all passing:
  - `npx vitest run`: 127 tests pass
  - `npx tsc --noEmit`: clean
  - `npm run build`: 669 pages
  - `npm run test:smoke`: "Smoke OK: 656 tool pages"
