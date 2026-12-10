import { PDFDocument, PDFName, StandardFonts, degrees, rgb } from 'pdf-lib';

export type Bytes = Uint8Array<ArrayBuffer>;
export type ImageKind = 'jpg' | 'png';
export type PageSizeName = 'a4' | 'letter' | 'legal' | 'a3' | 'a5';
export type Position = 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right' | 'top-left';

/** Page sizes in PDF points (1 pt = 1/72 inch), portrait. */
export const PAGE_SIZES: Record<PageSizeName, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  legal: [612, 1008],
  a3: [841.89, 1190.55],
  a5: [419.53, 595.28],
};
export const MM = 72 / 25.4;

export async function load(bytes: Uint8Array): Promise<PDFDocument> {
  try {
    return await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    if (/encrypt/i.test(msg)) throw new Error('This PDF is password-protected. Remove the password first, then try again.');
    throw new Error('This file could not be read as a PDF. It may be damaged or not a PDF.');
  }
}

export const save = async (doc: PDFDocument): Promise<Bytes> => (await doc.save({ useObjectStreams: true })) as Bytes;

export async function pageCount(bytes: Uint8Array): Promise<number> {
  return (await load(bytes)).getPageCount();
}

export async function merge(files: Uint8Array[]): Promise<Bytes> {
  if (!files.length) throw new Error('Add at least one PDF.');
  const out = await PDFDocument.create();
  for (const f of files) {
    const src = await load(f);
    for (const p of await out.copyPages(src, src.getPageIndices())) out.addPage(p);
  }
  return save(out);
}

/** New PDF containing the given zero-based pages, in the given order. */
export async function pick(bytes: Uint8Array, indices: number[], src?: PDFDocument): Promise<Bytes> {
  if (!indices.length) throw new Error('No pages would be left. Choose at least one page to keep.');
  const doc = src ?? (await load(bytes));
  const out = await PDFDocument.create();
  for (const p of await out.copyPages(doc, indices)) out.addPage(p);
  return save(out);
}

export async function splitInto(bytes: Uint8Array, groups: number[][]): Promise<Bytes[]> {
  const doc = await load(bytes);
  const out: Bytes[] = [];
  for (const g of groups) out.push(await pick(bytes, g, doc));
  return out;
}

export async function rotate(bytes: Uint8Array, angle: number, indices?: number[]): Promise<Bytes> {
  const doc = await load(bytes);
  const pages = doc.getPages();
  for (const i of indices ?? pages.map((_, i) => i)) {
    const p = pages[i];
    p.setRotation(degrees((((p.getRotation().angle + angle) % 360) + 360) % 360));
  }
  return save(doc);
}

function standardFontSafe(text: string): string {
  // Standard PDF fonts only cover Latin-1 (WinAnsi). Replace anything else so drawing never throws.
  return text.replace(/[^\x20-\x7E -ÿ]/g, '?');
}

export interface NumberOpts { position: Position; format: 'n' | 'n-of-total' | 'page-n' | 'page-n-of-total'; start: number; size: number; marginMm: number }

export function numberLabel(format: NumberOpts['format'], n: number, total: number): string {
  switch (format) {
    case 'n-of-total': return `${n} / ${total}`;
    case 'page-n': return `Page ${n}`;
    case 'page-n-of-total': return `Page ${n} of ${total}`;
    default: return String(n);
  }
}

function place(position: Position, pw: number, ph: number, w: number, h: number, margin: number): [number, number] {
  const x = position.endsWith('left') ? margin : position.endsWith('right') ? pw - margin - w : (pw - w) / 2;
  const y = position.startsWith('top') ? ph - margin - h : margin;
  return [x, y];
}

export async function addPageNumbers(bytes: Uint8Array, o: NumberOpts): Promise<Bytes> {
  const doc = await load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const total = pages.length + o.start - 1;
  pages.forEach((page, i) => {
    const label = numberLabel(o.format, i + o.start, total);
    const w = font.widthOfTextAtSize(label, o.size);
    const { width, height } = page.getSize();
    const [x, y] = place(o.position, width, height, w, o.size, o.marginMm * MM);
    page.drawText(label, { x, y, size: o.size, font, color: rgb(0.2, 0.2, 0.2) });
  });
  return save(doc);
}

export interface WatermarkOpts { text: string; size: number; opacity: number; diagonal: boolean; color: [number, number, number] }

export async function watermark(bytes: Uint8Array, o: WatermarkOpts): Promise<Bytes> {
  const text = standardFontSafe(o.text.trim());
  if (!text) throw new Error('Enter the watermark text.');
  const doc = await load(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const w = font.widthOfTextAtSize(text, o.size);
  const h = font.heightAtSize(o.size);
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const a = o.diagonal ? Math.atan2(height, width) : 0;
    const cx = width / 2, cy = height / 2;
    // drawText rotates around (x, y); offset so the text's centre lands on the page centre.
    const x = cx - (w / 2) * Math.cos(a) + (h / 2) * Math.sin(a);
    const y = cy - (w / 2) * Math.sin(a) - (h / 2) * Math.cos(a);
    page.drawText(text, { x, y, size: o.size, font, opacity: o.opacity, color: rgb(...o.color), rotate: degrees((a * 180) / Math.PI) });
  }
  return save(doc);
}

export interface Meta { title: string; author: string; subject: string; keywords: string; creator: string; producer: string }

export async function getMeta(bytes: Uint8Array): Promise<Meta & { pages: number }> {
  const doc = await load(bytes);
  return {
    title: doc.getTitle() ?? '', author: doc.getAuthor() ?? '', subject: doc.getSubject() ?? '',
    keywords: doc.getKeywords() ?? '', creator: doc.getCreator() ?? '', producer: doc.getProducer() ?? '',
    pages: doc.getPageCount(),
  };
}

export async function setMeta(bytes: Uint8Array, m: Meta): Promise<Bytes> {
  const doc = await load(bytes);
  doc.setTitle(m.title);
  doc.setAuthor(m.author);
  doc.setSubject(m.subject);
  doc.setKeywords(m.keywords.split(/\s*,\s*/).filter(Boolean));
  doc.setCreator(m.creator);
  doc.setProducer(m.producer);
  doc.setModificationDate(new Date());
  return save(doc);
}

export async function stripMeta(bytes: Uint8Array): Promise<Bytes> {
  const doc = await load(bytes);
  doc.catalog.delete(PDFName.of('Metadata')); // XMP packet
  const info = doc.context.lookup(doc.context.trailerInfo.Info);
  if (info && 'keys' in (info as object)) {
    for (const k of (info as unknown as { keys(): PDFName[] }).keys()) (info as unknown as { delete(k: PDFName): void }).delete(k);
  }
  return save(doc);
}

export interface PdfImage { bytes: Uint8Array; kind: ImageKind; width: number; height: number }
export interface ImagesOpts { pageSize: 'fit' | PageSizeName; orientation: 'auto' | 'portrait' | 'landscape'; marginMm: number }

/** One image per page. With 'fit', each page is exactly the image size (1 px = 1 pt) unless width/height in pt are given. */
export async function imagesToPdf(images: (PdfImage & { pageW?: number; pageH?: number })[], o: ImagesOpts): Promise<Bytes> {
  if (!images.length) throw new Error('Add at least one image.');
  const doc = await PDFDocument.create();
  const margin = o.marginMm * MM;
  for (const im of images) {
    const embedded = im.kind === 'jpg' ? await doc.embedJpg(im.bytes) : await doc.embedPng(im.bytes);
    let pw: number, ph: number;
    if (o.pageSize === 'fit') {
      [pw, ph] = [(im.pageW ?? im.width) + 2 * margin, (im.pageH ?? im.height) + 2 * margin];
    } else {
      const [a, b] = PAGE_SIZES[o.pageSize];
      const landscape = o.orientation === 'landscape' || (o.orientation === 'auto' && im.width > im.height);
      [pw, ph] = landscape ? [b, a] : [a, b];
    }
    const page = doc.addPage([pw, ph]);
    const boxW = pw - 2 * margin, boxH = ph - 2 * margin;
    const s = Math.min(boxW / im.width, boxH / im.height);
    const w = o.pageSize === 'fit' ? boxW : im.width * s;
    const h = o.pageSize === 'fit' ? boxH : im.height * s;
    page.drawImage(embedded, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
  }
  return save(doc);
}

/** Insert `count` blank pages after page `after` (0 = at the start). Size copies the neighbouring page. */
export async function insertBlank(bytes: Uint8Array, after: number, count: number): Promise<Bytes> {
  const doc = await load(bytes);
  const n = doc.getPageCount();
  const at = Math.min(Math.max(0, Math.floor(after)), n);
  const ref = doc.getPage(Math.min(Math.max(at - 1, 0), n - 1)).getSize();
  for (let i = 0; i < Math.max(1, Math.floor(count)); i++) doc.insertPage(at, [ref.width, ref.height]);
  return save(doc);
}

export async function flatten(bytes: Uint8Array): Promise<{ bytes: Bytes; fields: number }> {
  const doc = await load(bytes);
  const form = doc.getForm();
  const fields = form.getFields().length;
  form.flatten();
  return { bytes: await save(doc), fields };
}

export interface Margins { top: number; right: number; bottom: number; left: number }

export async function crop(bytes: Uint8Array, mm: Margins, indices?: number[]): Promise<Bytes> {
  const doc = await load(bytes);
  const pages = doc.getPages();
  for (const i of indices ?? pages.map((_, i) => i)) {
    const p = pages[i];
    const box = p.getCropBox();
    const [l, r, t, b] = [mm.left, mm.right, mm.top, mm.bottom].map((v) => Math.max(0, v) * MM);
    const w = box.width - l - r, h = box.height - t - b;
    if (w < 10 || h < 10) throw new Error(`The margins are larger than page ${i + 1}. Use smaller values.`);
    p.setCropBox(box.x + l, box.y + b, w, h);
    p.setMediaBox(box.x + l, box.y + b, w, h);
  }
  return save(doc);
}

/** Scale every page to fit the target size, centred. Annotations and links are not kept. */
export async function resizePages(bytes: Uint8Array, size: PageSizeName, orientation: 'auto' | 'portrait' | 'landscape'): Promise<Bytes> {
  const src = await load(bytes);
  const out = await PDFDocument.create();
  const embedded = await out.embedPages(src.getPages());
  const [a, b] = PAGE_SIZES[size];
  embedded.forEach((e) => {
    const landscape = orientation === 'landscape' || (orientation === 'auto' && e.width > e.height);
    const [pw, ph] = landscape ? [b, a] : [a, b];
    const s = Math.min(pw / e.width, ph / e.height);
    const page = out.addPage([pw, ph]);
    page.drawPage(e, { x: (pw - e.width * s) / 2, y: (ph - e.height * s) / 2, xScale: s, yScale: s });
  });
  return save(out);
}

export interface PageInfo { width: number; height: number; rotation: number }

export async function info(bytes: Uint8Array): Promise<{ pages: PageInfo[]; meta: Meta; version: string; fields: number }> {
  const doc = await load(bytes);
  const head = new TextDecoder().decode(bytes.subarray(0, 16));
  const { pages: _pages, ...meta } = await getMeta(bytes);
  let fields = 0;
  try { fields = doc.getForm().getFields().length; } catch { /* no form */ }
  return {
    pages: doc.getPages().map((p) => ({ ...p.getSize(), rotation: p.getRotation().angle })),
    meta,
    version: /%PDF-(\d\.\d)/.exec(head)?.[1] ?? 'unknown',
    fields,
  };
}

/** Lossless: re-save with object streams, which often removes dead objects and shrinks the file. */
export async function restructure(bytes: Uint8Array): Promise<Bytes> {
  return save(await load(bytes));
}

export interface Stamp { png: Uint8Array; pages: number[]; x: number; y: number; w: number }

/** Draw a PNG (e.g. a signature) on pages. x, y, w are fractions of the page (y from the top). */
export async function stampImage(bytes: Uint8Array, s: Stamp): Promise<Bytes> {
  const doc = await load(bytes);
  const img = await doc.embedPng(s.png);
  const pages = doc.getPages();
  for (const i of s.pages) {
    const p = pages[i];
    const { width, height } = p.getSize();
    const w = s.w * width;
    const h = (img.height / img.width) * w;
    p.drawImage(img, { x: s.x * width, y: height - s.y * height - h, width: w, height: h });
  }
  return save(doc);
}

export function sizeLabel(w: number, h: number): string {
  const near = (x: number, y: number) => Math.abs(x - y) < 3;
  for (const [name, [a, b]] of Object.entries(PAGE_SIZES)) {
    if ((near(w, a) && near(h, b)) || (near(w, b) && near(h, a))) return `${name.toUpperCase()}${w > h ? ' landscape' : ''}`;
  }
  return `${Math.round(w / MM)} × ${Math.round(h / MM)} mm`;
}
