# KiwiFace — Core Design (Sub-project 1)

Date: 2026-12-09
Status: Approved

## Goal

A free, open-source website at kiwiface.com with 1,000–1,500 browser-based tools (PDF, images, developer, and more). All processing happens on the user's device. No uploads, no accounts, no watermarks.

This spec covers sub-project 1: the core site plus the first batch of ~100 tools. Later sub-projects: (2) more tool batches, (3) launch (domain, SEO, sponsors).

## Licensing and brand

- Code: public GitHub repo, AGPL-3.0.
- The "KiwiFace" name and logo are not covered by the code license (trademark). Stated in README and `TRADEMARK.md`.
- Site banner: "The only official KiwiFace is kiwiface.com".

## Stack

- Astro (static output): every tool is a pre-rendered HTML page.
- Preact islands for interactive tool UIs.
- Tailwind CSS. TypeScript throughout.
- Hosting: Cloudflare Pages (free tier allows commercial use; unlimited bandwidth). Domain kiwiface.com connected there.

## Architecture

1. **Engines** (`src/engines/<engine-id>/`)
   - `process.ts`: pure functions, unit-tested.
   - `Ui.tsx`: Preact component that takes the tool's `params` and calls `process`.
   - Heavy libraries (pdf-lib, pdfjs-dist) are dynamically imported so they load only on pages that need them.
   - ~40 engines for 1,500 tools; ~15 for batch 1.

2. **Registry** (`src/tools/`)
   - One `ToolDef` per tool: `{ slug, title, category, engine, params, summary, body, faq, keywords, accepts? }`.
   - Hand-written files per category plus generator functions for matrix tools (e.g. image format A → B).
   - Build fails on duplicate slugs or unknown engines.

3. **Pages**
   - `src/pages/tools/[slug].astro`: one template, `getStaticPaths` from the registry.
   - `src/pages/index.astro`: hero, drop zone, category grid with counts.
   - `src/pages/[category].astro`: category listing.
   - Build-time search index.

## Features (v1)

- Category grid with counts.
- ⌘K / Ctrl+K command palette over all tools.
- Universal drop zone: detects file type, lists matching tools via `accepts`.
- Recents and favorites in `localStorage` only.
- Offline via service worker.
- Official-site banner, sponsor strip component.
- About and Privacy pages.

## Rules

- No network processing. File contents never leave the device.
- SEO quality bar: working tool, unique 100–200 word `body`, at least 2 FAQ entries. Otherwise `noindex` and excluded from sitemap.
- Errors: plain messages (wrong file type, >200 MB warning, library failed to load).
- Accessibility: keyboard-usable, labeled inputs, visible focus.

## Batch 1 (~100 tools)

- **PDF (~25):** merge, split, compress, rotate, reorder, delete pages, extract pages, images → PDF, PDF → JPG/PNG/WebP, page numbers, watermark, sign, metadata.
- **Images (~40):** format conversion matrix (PNG/JPG/WebP/AVIF-if-supported/BMP/ICO), compress, resize, crop, rotate, flip, filters, favicon generator, EXIF remover, image ↔ Base64.
- **Developer (~40):** JSON format/minify/validate, JSON ↔ YAML/CSV/XML, Base64, URL encode, HTML entities, hashes (MD5, SHA-1/256/384/512), UUID v4/v7, JWT decoder, regex tester, timestamp converter, text diff, case converters, number base converter.

## Testing

- Vitest unit tests for each engine's `process`.
- Build-time registry validation.
- Smoke test: every tool page builds and contains its tool root element.

## Out of scope

- Video/audio tools (ffmpeg.wasm): later batch.
- Domain connection and launch: sub-project 3.
- Accounts, server APIs, AI features.
