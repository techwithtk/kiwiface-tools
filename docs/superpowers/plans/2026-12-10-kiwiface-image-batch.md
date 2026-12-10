# KiwiFace Image Batch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** ~44 image tools (format conversion matrix, compress, resize, crop, rotate, flip, 7 filters, EXIF remover, favicon generator, image ↔ Base64) on the existing engine/registry architecture.

**Architecture:** Three new engines. `image` is one configurable UI (batch files in, processed files out) driven by `params`; `favicon` and `image-base64` are small dedicated UIs. Pure logic (sizing, BMP/ICO encoders, data-URL parsing) lives in unit-tested modules; canvas work lives in `render.ts` (browser-only, verified by build + manual check).

**Tech Stack:** Canvas 2D (`ctx.filter`, `toBlob`), `HTMLImageElement` decoding (handles PNG/JPG/WebP/GIF/BMP/SVG/AVIF and EXIF orientation). No new dependencies.

## Global Constraints

Same as Plan 1 (no uploads, SEO bar, slug rules, commit trailer). Plus:
- Output formats: png, jpeg, webp, bmp, ico. AVIF output is out of scope (inconsistent browser encoders).
- JPEG/BMP output fills transparency with white.
- Files over 100 MB show a warning; processing still allowed.

---

### Task 1: Pure image helpers

**Files:** Create `src/engines/image/plan.ts`, `src/engines/image/bmp.ts`, `src/engines/image/ico.ts`, `src/engines/image/dataurl.ts`; tests next to each.

**Interfaces (produces):**
- `type ImageFormat = 'png' | 'jpeg' | 'webp' | 'bmp' | 'ico'`; `MIME: Record<ImageFormat,string>`; `EXT: Record<ImageFormat,string>`
- `fitSize(w, h, o: { width?: number; height?: number; percent?: number; keepAspect?: boolean }): { width: number; height: number }`
- `rotatedSize(w, h, deg: number): { width: number; height: number }`
- `clampCrop(c: { x; y; width; height }, w, h)` → crop clipped inside the image, min 1×1
- `filterCss(name: FilterName, amount: number): string`, `type FilterName = 'grayscale'|'sepia'|'invert'|'blur'|'brightness'|'contrast'|'saturate'`
- `outputName(name: string, fmt: ImageFormat, suffix?: string): string`
- `formatBytes(n: number): string`
- `encodeBmp(rgba: Uint8ClampedArray, width, height): Uint8Array` (24-bit, bottom-up, rows padded to 4 bytes)
- `buildIco(entries: { size: number; png: Uint8Array }[]): Uint8Array` (PNG-compressed ICO)
- `parseDataUrl(s: string): { mime: string; bytes: Uint8Array }` (also accepts bare Base64 → mime sniffed from magic bytes)

Tests cover: aspect-ratio math and rounding, 90/270 swaps, crop clipping, BMP header fields and padding, ICO directory entries (256 stored as 0), data URL parsing and PNG/JPEG sniffing.

### Task 2: Browser render pipeline + engine UIs

**Files:** Create `src/engines/image/render.ts`, `src/engines/image/Ui.tsx`, `src/engines/favicon/Ui.tsx`, `src/engines/image-base64/Ui.tsx`; modify `src/engines/ids.ts`, `src/components/ToolRunner.tsx`.

**Interfaces:**
- `loadImage(file: Blob): Promise<HTMLImageElement>`
- `renderImage(img, o: RenderOptions): Promise<Blob>` where `RenderOptions = { format: ImageFormat; quality?: number; width?: number; height?: number; rotate?: number; flipX?: boolean; flipY?: boolean; filter?: string; crop?: Crop; icoSize?: number }`
- `image` engine params: `{ output?: ImageFormat | 'keep'; controls: ('quality'|'resize'|'crop'|'rotate'|'flip'|'filter')[]; filter?: FilterName; defaultAmount?: number }`

### Task 3: Image registry (~44 tools)

**Files:** Create `src/tools/img/convert.ts` (generated matrix), `src/tools/img/edit.ts` (hand-written), `src/tools/image.ts`; modify `src/tools/index.ts`, `src/layouts/Base.astro` (nav link). Registry test: ≥40 image tools, all pass the SEO bar.

### Task 4: Verify

`npm test && npm run build && npm run test:smoke`, typecheck, commit.
