# KiwiFace PDF Batch (Plan 3), as built

**Goal:** 27 private, in-browser PDF tools.

**Architecture:** three lazily loaded engines.
- `pdf` (src/engines/pdf/Ui.tsx): page operations via pdf-lib, driven by `params.op`:
  merge, split, extract, delete, organize, reverse, rotate, numbers, watermark, metadata,
  strip-metadata, images, blank, flatten, crop, resize, info.
- `pdf-render` (RenderUi.tsx): pdf.js rendering, `params.mode`: image, compress, grayscale, text.
- `pdf-sign` (SignUi.tsx): draw/type/upload a signature, click to place, stamp with pdf-lib.

**Pure, tested modules:** `ops.ts` (pdf-lib operations), `ranges.ts` (page-range parsing),
`files.ts` (ZIP via fflate, JPEG EXIF orientation). Browser-only: `render.ts`, `parts.tsx`.

**Libraries:** pdf-lib 1.17 (MIT), pdfjs-dist 6.5 (Apache-2.0), fflate 0.8 (MIT).

**Notes**
- pdf.js 6: `render({ canvas, canvasContext, viewport })`; destroy via `doc.loadingTask.destroy()`.
- Compress: Light = lossless re-save with object streams; Balanced/Strong rasterize pages
  (150/100 dpi JPEG) and fall back to the original when the result is not smaller.
- Watermark/page numbers use standard fonts (Latin-1 only); other characters become "?".
- Password-protected PDFs get a friendly error; unlock/protect need an encryption-capable library (later).

**Verification:** vitest (ops, ranges, files, registry SEO bar), tsc, build, smoke (128 tool pages).
Browser check pending: headless Chromium is not installed on this machine.
