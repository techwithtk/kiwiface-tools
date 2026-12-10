import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import * as ops from './ops';

const PNG = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0));

async function make(sizes: [number, number][], title?: string): Promise<Uint8Array> {
  const d = await PDFDocument.create();
  sizes.forEach((s, i) => d.addPage(s).drawText(`p${i + 1}`, { x: 10, y: 10 }));
  if (title) { d.setTitle(title); d.setAuthor('Someone'); }
  return d.save();
}
const reopen = (b: Uint8Array) => PDFDocument.load(b);
const widths = async (b: Uint8Array) => (await reopen(b)).getPages().map((p) => Math.round(p.getWidth()));

describe('pdf ops', () => {
  it('merges in order', async () => {
    const out = await ops.merge([await make([[100, 100]]), await make([[200, 200], [300, 300]])]);
    expect(await widths(out)).toEqual([100, 200, 300]);
  });
  it('picks pages in the given order', async () => {
    const out = await ops.pick(await make([[100, 100], [200, 200], [300, 300]]), [2, 0]);
    expect(await widths(out)).toEqual([300, 100]);
  });
  it('refuses to leave zero pages', async () => {
    await expect(ops.pick(await make([[100, 100]]), [])).rejects.toThrow(/No pages/);
  });
  it('splits into groups', async () => {
    const parts = await ops.splitInto(await make([[100, 100], [200, 200], [300, 300]]), [[0, 1], [2]]);
    expect(parts.length).toBe(2);
    expect(await widths(parts[1])).toEqual([300]);
  });
  it('rotates selected pages and wraps at 360', async () => {
    const once = await ops.rotate(await make([[100, 100], [200, 200]]), 270, [1]);
    const twice = await ops.rotate(once, 180, [1]);
    expect((await reopen(twice)).getPages().map((p) => p.getRotation().angle)).toEqual([0, 90]);
  });
  it('adds page numbers and watermarks without changing page count', async () => {
    const src = await make([[595, 842], [595, 842]]);
    const n = await ops.addPageNumbers(src, { position: 'bottom-center', format: 'page-n-of-total', start: 1, size: 11, marginMm: 10 });
    const w = await ops.watermark(n, { text: 'CONFIDENTIAL — ✓', size: 60, opacity: 0.2, diagonal: true, color: [1, 0, 0] });
    expect((await reopen(w)).getPageCount()).toBe(2);
    expect(w.length).toBeGreaterThan(src.length);
  });
  it('formats number labels', () => {
    expect(ops.numberLabel('n-of-total', 2, 5)).toBe('2 / 5');
    expect(ops.numberLabel('page-n', 3, 5)).toBe('Page 3');
  });
  it('reads, writes and strips metadata', async () => {
    const src = await make([[100, 100]], 'Secret plan');
    expect((await ops.getMeta(src)).title).toBe('Secret plan');
    const set = await ops.setMeta(src, { title: 'New', author: 'Me', subject: 'S', keywords: 'a, b', creator: 'c', producer: 'p' });
    expect((await ops.getMeta(set)).author).toBe('Me');
    const stripped = await ops.stripMeta(src);
    const m = await ops.getMeta(stripped);
    expect([m.title, m.author]).toEqual(['', '']);
  });
  it('builds a PDF from images on A4 and at native size', async () => {
    const im = { bytes: PNG, kind: 'png' as const, width: 1, height: 1 };
    const a4 = await ops.imagesToPdf([im, im], { pageSize: 'a4', orientation: 'auto', marginMm: 10 });
    expect(await widths(a4)).toEqual([595, 595]);
    const fit = await ops.imagesToPdf([{ ...im, width: 40, height: 20 }], { pageSize: 'fit', orientation: 'auto', marginMm: 0 });
    expect(await widths(fit)).toEqual([40]);
  });
  it('inserts blank pages', async () => {
    const out = await ops.insertBlank(await make([[100, 100], [200, 200]]), 1, 2);
    expect(await widths(out)).toEqual([100, 100, 100, 200]);
  });
  it('crops margins', async () => {
    const out = await ops.crop(await make([[200, 200]]), { top: 0, right: 10, bottom: 0, left: 10 });
    expect(Math.round((await reopen(out)).getPage(0).getCropBox().width)).toBe(Math.round(200 - 20 * ops.MM));
    await expect(ops.crop(await make([[50, 50]]), { top: 0, right: 30, bottom: 0, left: 30 })).rejects.toThrow(/larger than page 1/);
  });
  it('resizes pages to A4', async () => {
    const out = await ops.resizePages(await make([[100, 50], [50, 100]]), 'a4', 'auto');
    expect(await widths(out)).toEqual([842, 595]);
  });
  it('reports info and size labels', async () => {
    const i = await ops.info(await make([[595.28, 841.89]], 'T'));
    expect(i.pages.length).toBe(1);
    expect(i.meta.title).toBe('T');
    expect(ops.sizeLabel(612, 792)).toBe('LETTER');
    expect(ops.sizeLabel(841.89, 595.28)).toBe('A4 landscape');
  });
  it('flattens a form', async () => {
    const d = await PDFDocument.create();
    const page = d.addPage([300, 300]);
    d.getForm().createTextField('name').addToPage(page, { x: 10, y: 10 });
    const r = await ops.flatten(await d.save());
    expect(r.fields).toBe(1);
    expect((await reopen(r.bytes)).getForm().getFields().length).toBe(0);
  });
  it('stamps an image', async () => {
    const out = await ops.stampImage(await make([[200, 200]]), { png: PNG, pages: [0], x: 0.5, y: 0.8, w: 0.3 });
    expect((await reopen(out)).getPageCount()).toBe(1);
  });
  it('gives a friendly error for non-PDFs', async () => {
    await expect(ops.pageCount(new TextEncoder().encode('hello'))).rejects.toThrow(/could not be read/);
  });
});
