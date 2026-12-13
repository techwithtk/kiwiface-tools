import type { PDFDocumentProxy } from 'pdfjs-dist';
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { useDragSort } from '../../lib/dragsort';
import FilePicker from '../image/FilePicker';
import { btn, btnPrimary, ErrorNote, input } from '../../components/ui';
import { formatBytes } from '../image/plan';
import * as ops from './ops';
import { chunks, complement, parseGroups, parseRanges, toRanges } from './ranges';
import { isPdf, readBytes, stem, type OutFile } from './files';
import { openPdf, toPdfImage } from './render';
import { Field, Results, Thumbs } from './parts';

export type PdfOp = 'merge' | 'split' | 'extract' | 'delete' | 'organize' | 'reverse' | 'rotate' | 'numbers' | 'watermark'
  | 'metadata' | 'strip-metadata' | 'images' | 'blank' | 'flatten' | 'crop' | 'resize' | 'info';

const PDF = 'application/pdf';
const WITH_THUMBS: PdfOp[] = ['extract', 'delete', 'organize', 'rotate'];
const COLORS: Record<string, [number, number, number]> = { Gray: [0.5, 0.5, 0.5], Red: [0.85, 0.1, 0.1], Blue: [0.1, 0.3, 0.85], Black: [0, 0, 0] };

interface Loaded { file: File; bytes: ops.Bytes; pages: number }
interface Img { file: File; url: string }

const safeParse = (spec: string, total: number) => { try { return parseRanges(spec, total); } catch { return []; } };

export default function PdfTool({ params }: EngineProps) {
  const op = params.op as PdfOp;
  const multi = op === 'merge';
  const [pdfs, setPdfs] = useState<File[]>([]);
  const [imgs, setImgs] = useState<Img[]>([]);
  const [one, setOne] = useState<Loaded | null>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [out, setOut] = useState<OutFile[]>([]);
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const [spec, setSpec] = useState('');
  const [order, setOrder] = useState<number[]>([]);
  const dragImg = useDragSort(setImgs);
  const dragPdf = useDragSort(setPdfs);
  const dragPage = useDragSort(setOrder);
  const [angle, setAngle] = useState(Number(params.angle ?? 90));
  const [splitMode, setSplitMode] = useState(String(params.mode ?? 'each'));
  const [every, setEvery] = useState(2);
  const [groups, setGroups] = useState('');
  const [num, setNum] = useState<ops.NumberOpts>({ position: 'bottom-center', format: (params.format as ops.NumberOpts['format']) ?? 'n', start: 1, size: 11, marginMm: 10 });
  const [wm, setWm] = useState({ text: 'CONFIDENTIAL', size: 60, opacity: 25, diagonal: true, color: 'Gray' });
  const [meta, setMeta] = useState<ops.Meta | null>(null);
  const [details, setDetails] = useState<Awaited<ReturnType<typeof ops.info>> | null>(null);
  const [layout, setLayout] = useState<ops.ImagesOpts>({ pageSize: (params.pageSize as ops.ImagesOpts['pageSize']) ?? 'a4', orientation: 'auto', marginMm: 0 });
  const [blankAfter, setBlankAfter] = useState(1);
  const [blankCount, setBlankCount] = useState(1);
  const [margins, setMargins] = useState<ops.Margins>({ top: 10, right: 10, bottom: 10, left: 10 });
  const [target, setTarget] = useState<{ size: ops.PageSizeName; orientation: 'auto' | 'portrait' | 'landscape' }>({ size: (params.size as ops.PageSizeName) ?? 'a4', orientation: 'auto' });

  useEffect(() => () => { doc?.loadingTask.destroy(); }, [doc]);

  const selected = useMemo(() => new Set(one ? safeParse(spec, one.pages) : []), [spec, one]);

  async function pickPdf(files: File[]) {
    setErr(''); setOut([]); setNote('');
    const f = files.find(isPdf);
    if (!f) { setErr('Choose a PDF file.'); return; }
    if (multi) { setPdfs((p) => [...p, ...files.filter(isPdf)]); return; }
    setBusy(true);
    try {
      const bytes = await readBytes(f);
      const pages = await ops.pageCount(bytes);
      setOne({ file: f, bytes, pages });
      setOrder(Array.from({ length: pages }, (_, i) => i));
      setSpec(op === 'rotate' || op === 'crop' ? `1-${pages}` : '');
      setGroups(pages > 1 ? `1-${Math.ceil(pages / 2)}, ${Math.ceil(pages / 2) + 1}-${pages}` : '1');
      setBlankAfter(pages);
      if (op === 'metadata' || op === 'strip-metadata') setMeta(await ops.getMeta(bytes));
      if (op === 'info') setDetails(await ops.info(bytes));
      setDoc(WITH_THUMBS.includes(op) ? await openPdf(bytes).catch(() => null) : null);
    } catch (e) {
      setOne(null);
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function pickImages(files: File[]) {
    setErr(''); setOut([]);
    const ok = files.filter((f) => f.type.startsWith('image/'));
    if (!ok.length) { setErr('Choose image files (JPG, PNG, WebP, GIF…).'); return; }
    setImgs((p) => [...p, ...ok.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  }

  function toggle(page: number) {
    if (!one) return;
    const s = new Set(selected);
    s.has(page) ? s.delete(page) : s.add(page);
    setSpec(toRanges([...s]));
  }

  const move = <T,>(list: T[], i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return list;
    const c = [...list];
    [c[i], c[j]] = [c[j], c[i]];
    return c;
  };

  async function run() {
    setErr(''); setOut([]); setNote(''); setBusy(true);
    try {
      const name = one ? stem(one.file.name) : 'document';
      const pdf = (bytes: ops.Bytes, n = `${name}-${op}.pdf`): OutFile => ({ name: n, bytes, type: PDF });
      const b = one?.bytes as ops.Bytes;
      const n = one?.pages ?? 0;
      let res: OutFile[] = [];
      switch (op) {
        case 'merge': {
          if (pdfs.length < 2) throw new Error('Add at least two PDFs to merge.');
          res = [pdf(await ops.merge(await Promise.all(pdfs.map(readBytes))), 'merged.pdf')];
          break;
        }
        case 'split': {
          const g = splitMode === 'each' ? chunks(n, 1) : splitMode === 'every' ? chunks(n, every) : parseGroups(groups, n);
          const parts = await ops.splitInto(b, g);
          res = parts.map((p, i) => pdf(p, `${name}-pages-${toRanges(g[i]).replace(/, /g, '_')}.pdf`));
          break;
        }
        case 'extract': res = [pdf(await ops.pick(b, parseRanges(spec, n)), `${name}-extracted.pdf`)]; break;
        case 'delete': {
          const del = parseRanges(spec, n);
          res = [pdf(await ops.pick(b, complement(del, n)), `${name}-edited.pdf`)];
          setNote(`Removed ${del.length} page${del.length === 1 ? '' : 's'}. ${n - del.length} left.`);
          break;
        }
        case 'organize': res = [pdf(await ops.pick(b, order), `${name}-organized.pdf`)]; break;
        case 'reverse': res = [pdf(await ops.pick(b, Array.from({ length: n }, (_, i) => n - 1 - i)), `${name}-reversed.pdf`)]; break;
        case 'rotate': res = [pdf(await ops.rotate(b, angle, parseRanges(spec, n)), `${name}-rotated.pdf`)]; break;
        case 'numbers': res = [pdf(await ops.addPageNumbers(b, num), `${name}-numbered.pdf`)]; break;
        case 'watermark': res = [pdf(await ops.watermark(b, { text: wm.text, size: wm.size, opacity: wm.opacity / 100, diagonal: wm.diagonal, color: COLORS[wm.color] }), `${name}-watermarked.pdf`)]; break;
        case 'metadata': res = [pdf(await ops.setMeta(b, meta!), `${name}.pdf`)]; break;
        case 'strip-metadata': res = [pdf(await ops.stripMeta(b), `${name}-clean.pdf`)]; break;
        case 'images': {
          if (!imgs.length) throw new Error('Add at least one image.');
          const prepared = [];
          for (const i of imgs) prepared.push(await toPdfImage(i.file));
          res = [pdf(await ops.imagesToPdf(prepared, layout), imgs.length === 1 ? `${stem(imgs[0].file.name)}.pdf` : 'images.pdf')];
          break;
        }
        case 'blank': res = [pdf(await ops.insertBlank(b, blankAfter, blankCount), `${name}-with-blank.pdf`)]; break;
        case 'flatten': {
          const r = await ops.flatten(b);
          setNote(r.fields ? `Flattened ${r.fields} form field${r.fields === 1 ? '' : 's'}.` : 'This PDF has no form fields, so nothing needed flattening. The file was saved unchanged.');
          res = [pdf(r.bytes, `${name}-flattened.pdf`)];
          break;
        }
        case 'crop': res = [pdf(await ops.crop(b, margins, parseRanges(spec, n)), `${name}-cropped.pdf`)]; break;
        case 'resize': res = [pdf(await ops.resizePages(b, target.size, target.orientation), `${name}-${target.size}.pdf`)]; break;
        case 'info': break;
      }
      setOut(res);
    } catch (e) {
      setErr((e as Error).message || 'Something went wrong. Try another file.');
    } finally {
      setBusy(false);
    }
  }

  const numberInput = (value: number, set: (v: number) => void, min = 0, max = 9999, step = 1) => (
    <input type="number" class={`${input} w-24`} value={value} min={min} max={max} step={step}
      onInput={(e) => set(Math.min(max, Math.max(min, Number((e.target as HTMLInputElement).value) || 0)))} />
  );

  // ---------- pickers ----------
  if (op === 'images') {
    return (
      <div class="grid gap-4">
        <FilePicker accept="image/*" multiple onFiles={pickImages} label={imgs.length ? 'Add more images' : 'Drop images here or click to choose'} />
        {imgs.length > 0 && (
          <>
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm text-zinc-600 dark:text-zinc-400">{imgs.length} image{imgs.length === 1 ? '' : 's'}, one per page, in this order. Drag to reorder.</span>
              <button type="button" class={btn} onClick={() => setImgs((l) => [...l].sort((a, b) => a.file.name.localeCompare(b.file.name, undefined, { numeric: true })))}>Sort A–Z</button>
              <button type="button" class={btn} onClick={() => { imgs.forEach((i) => URL.revokeObjectURL(i.url)); setImgs([]); setOut([]); }}>Clear</button>
            </div>
            <ol class="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-3">
              {imgs.map((im, i) => { const d = dragImg(i); return (
                <li key={im.url} {...d} class={`${d.class} rounded-lg border border-zinc-200 dark:border-zinc-800 p-1.5 text-center text-xs`}>
                  <img src={im.url} alt={im.file.name} class="mx-auto h-24 object-contain" />
                  <p class="truncate" title={im.file.name}>{i + 1}. {im.file.name}</p>
                  <div class="mt-1 flex justify-center gap-1">
                    <button type="button" class={btn} aria-label="Move earlier" onClick={() => setImgs((l) => move(l, i, -1))}>←</button>
                    <button type="button" class={btn} aria-label="Move later" onClick={() => setImgs((l) => move(l, i, 1))}>→</button>
                    <button type="button" class={btn} aria-label="Remove" onClick={() => { URL.revokeObjectURL(im.url); setImgs((l) => l.filter((_, k) => k !== i)); }}>✕</button>
                  </div>
                </li>
              ); })}
            </ol>
            <div class="flex flex-wrap items-end gap-3">
              <Field label="Page size">
                <select class={input} value={layout.pageSize} onChange={(e) => setLayout({ ...layout, pageSize: (e.target as HTMLSelectElement).value as ops.ImagesOpts['pageSize'] })}>
                  <option value="a4">A4</option><option value="letter">US Letter</option><option value="legal">US Legal</option><option value="fit">Same as image</option>
                </select>
              </Field>
              {layout.pageSize !== 'fit' && (
                <Field label="Orientation">
                  <select class={input} value={layout.orientation} onChange={(e) => setLayout({ ...layout, orientation: (e.target as HTMLSelectElement).value as ops.ImagesOpts['orientation'] })}>
                    <option value="auto">Automatic</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option>
                  </select>
                </Field>
              )}
              <Field label="Margin (mm)">{numberInput(layout.marginMm, (v) => setLayout({ ...layout, marginMm: v }), 0, 50)}</Field>
              <button type="button" class={btnPrimary} disabled={busy} onClick={run}>{busy ? 'Working…' : 'Convert to PDF'}</button>
            </div>
          </>
        )}
        {err && <ErrorNote>{err}</ErrorNote>}
        <Results files={out} />
      </div>
    );
  }

  if (multi) {
    return (
      <div class="grid gap-4">
        <FilePicker accept=".pdf,application/pdf" multiple onFiles={pickPdf} label={pdfs.length ? 'Add more PDFs' : 'Drop PDFs here or click to choose'} />
        {pdfs.length > 0 && (
          <>
            <ol class="grid gap-1">
              {pdfs.map((f, i) => { const d = dragPdf(i); return (
                <li key={`${f.name}-${i}`} {...d} class={`${d.class} flex items-center justify-between gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-sm`}>
                  <span class="truncate"><span aria-hidden="true" class="text-zinc-400 mr-1">⠿</span>{i + 1}. {f.name} <span class="text-zinc-500">· {formatBytes(f.size)}</span></span>
                  <span class="flex gap-1">
                    <button type="button" class={btn} aria-label="Move up" onClick={() => setPdfs((l) => move(l, i, -1))}>↑</button>
                    <button type="button" class={btn} aria-label="Move down" onClick={() => setPdfs((l) => move(l, i, 1))}>↓</button>
                    <button type="button" class={btn} aria-label="Remove" onClick={() => setPdfs((l) => l.filter((_, k) => k !== i))}>✕</button>
                  </span>
                </li>
              ); })}
            </ol>
            <div class="flex gap-2">
              <button type="button" class={btnPrimary} disabled={busy} onClick={run}>{busy ? 'Merging…' : `Merge ${pdfs.length} PDFs`}</button>
              <button type="button" class={btn} onClick={() => { setPdfs([]); setOut([]); }}>Clear</button>
            </div>
          </>
        )}
        {err && <ErrorNote>{err}</ErrorNote>}
        <Results files={out} />
      </div>
    );
  }

  // ---------- single PDF ----------
  const pagesField = (label: string, hint: string) => (
    <Field label={label}>
      <input class={`${input} w-56`} value={spec} placeholder={hint} onInput={(e) => setSpec((e.target as HTMLInputElement).value)} />
    </Field>
  );

  return (
    <div class="grid gap-4">
      <FilePicker accept=".pdf,application/pdf" onFiles={pickPdf} label={one ? 'Choose a different PDF' : 'Drop a PDF here or click to choose'} />
      {busy && !one && <p class="text-sm text-zinc-500">Reading PDF…</p>}
      {one && (
        <>
          <p class="text-sm text-zinc-600 dark:text-zinc-400"><strong>{one.file.name}</strong> · {one.pages} page{one.pages === 1 ? '' : 's'} · {formatBytes(one.file.size)}</p>

          {op === 'info' && details && (
            <dl class="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-sm">
              <dt class="font-medium">Pages</dt><dd>{details.pages.length}</dd>
              <dt class="font-medium">Page size</dt><dd>{[...new Set(details.pages.map((p) => ops.sizeLabel(p.width, p.height)))].join(', ')}</dd>
              <dt class="font-medium">PDF version</dt><dd>{details.version}</dd>
              <dt class="font-medium">Form fields</dt><dd>{details.fields}</dd>
              {(Object.keys(details.meta) as (keyof typeof details.meta)[]).map((k) => (
                <><dt class="font-medium capitalize">{k}</dt><dd class="break-all">{String(details.meta[k]) || '—'}</dd></>
              ))}
            </dl>
          )}

          {op === 'split' && (
            <div class="flex flex-wrap items-end gap-3">
              <Field label="Split">
                <select class={input} value={splitMode} onChange={(e) => setSplitMode((e.target as HTMLSelectElement).value)}>
                  <option value="each">Every page into its own PDF</option>
                  <option value="every">Every N pages</option>
                  <option value="ranges">By page ranges</option>
                </select>
              </Field>
              {splitMode === 'every' && <Field label="Pages per file">{numberInput(every, setEvery, 1, one.pages)}</Field>}
              {splitMode === 'ranges' && (
                <Field label="Ranges (one file each)">
                  <input class={`${input} w-64`} value={groups} placeholder="1-3, 4-6, 7" onInput={(e) => setGroups((e.target as HTMLInputElement).value)} />
                </Field>
              )}
            </div>
          )}

          {(op === 'extract' || op === 'delete') && pagesField(op === 'extract' ? 'Pages to keep' : 'Pages to delete', 'e.g. 1-3, 5 or click pages')}
          {op === 'rotate' && (
            <div class="flex flex-wrap items-end gap-3">
              <Field label="Rotate">
                <select class={input} value={angle} onChange={(e) => setAngle(Number((e.target as HTMLSelectElement).value))}>
                  <option value={90}>90° clockwise</option><option value={180}>180°</option><option value={270}>90° counter-clockwise</option>
                </select>
              </Field>
              {pagesField('Pages', 'all, or e.g. 2, 4-6')}
              <button type="button" class={btn} onClick={() => setSpec(`1-${one.pages}`)}>Select all</button>
            </div>
          )}

          {op === 'organize' && (
            <div class="flex flex-wrap gap-2">
              <button type="button" class={btn} onClick={() => setOrder((o) => [...o].reverse())}>Reverse order</button>
              <button type="button" class={btn} onClick={() => setOrder(Array.from({ length: one.pages }, (_, i) => i))}>Reset</button>
              <span class="self-center text-sm text-zinc-500">Use ← → to move pages and ✕ to remove them.</span>
            </div>
          )}

          {op === 'numbers' && (
            <div class="flex flex-wrap items-end gap-3">
              <Field label="Position">
                <select class={input} value={num.position} onChange={(e) => setNum({ ...num, position: (e.target as HTMLSelectElement).value as ops.Position })}>
                  {['bottom-center', 'bottom-right', 'bottom-left', 'top-center', 'top-right', 'top-left'].map((p) => <option value={p}>{p.replace('-', ' ')}</option>)}
                </select>
              </Field>
              <Field label="Format">
                <select class={input} value={num.format} onChange={(e) => setNum({ ...num, format: (e.target as HTMLSelectElement).value as ops.NumberOpts['format'] })}>
                  <option value="n">1</option><option value="n-of-total">1 / 10</option><option value="page-n">Page 1</option><option value="page-n-of-total">Page 1 of 10</option>
                </select>
              </Field>
              <Field label="Start at">{numberInput(num.start, (v) => setNum({ ...num, start: v }), 0, 99999)}</Field>
              <Field label="Font size">{numberInput(num.size, (v) => setNum({ ...num, size: v }), 6, 48)}</Field>
              <Field label="Margin (mm)">{numberInput(num.marginMm, (v) => setNum({ ...num, marginMm: v }), 0, 50)}</Field>
            </div>
          )}

          {op === 'watermark' && (
            <div class="flex flex-wrap items-end gap-3">
              <Field label="Text"><input class={`${input} w-64`} value={wm.text} maxLength={80} onInput={(e) => setWm({ ...wm, text: (e.target as HTMLInputElement).value })} /></Field>
              <Field label="Font size">{numberInput(wm.size, (v) => setWm({ ...wm, size: v }), 8, 200)}</Field>
              <Field label="Opacity (%)">{numberInput(wm.opacity, (v) => setWm({ ...wm, opacity: v }), 5, 100, 5)}</Field>
              <Field label="Colour">
                <select class={input} value={wm.color} onChange={(e) => setWm({ ...wm, color: (e.target as HTMLSelectElement).value })}>
                  {Object.keys(COLORS).map((c) => <option>{c}</option>)}
                </select>
              </Field>
              <label class="flex items-center gap-2 text-sm"><input type="checkbox" checked={wm.diagonal} onChange={(e) => setWm({ ...wm, diagonal: (e.target as HTMLInputElement).checked })} /> Diagonal</label>
            </div>
          )}

          {op === 'metadata' && meta && (
            <div class="grid gap-3 sm:grid-cols-2">
              {(['title', 'author', 'subject', 'keywords', 'creator', 'producer'] as const).map((k) => (
                <Field label={k[0].toUpperCase() + k.slice(1) + (k === 'keywords' ? ' (comma separated)' : '')}>
                  <input class={input} value={meta[k]} onInput={(e) => setMeta({ ...meta, [k]: (e.target as HTMLInputElement).value })} />
                </Field>
              ))}
            </div>
          )}

          {op === 'strip-metadata' && meta && (
            <div class="text-sm">
              <p class="font-medium">Found in this PDF:</p>
              <ul class="list-disc pl-5">
                {(['title', 'author', 'subject', 'keywords', 'creator', 'producer'] as const).filter((k) => meta[k]).map((k) => <li><span class="capitalize">{k}</span>: {meta[k]}</li>)}
                {!(['title', 'author', 'subject', 'keywords', 'creator', 'producer'] as const).some((k) => meta[k]) && <li>No document properties. Hidden XMP metadata, if any, will still be removed.</li>}
              </ul>
            </div>
          )}

          {op === 'blank' && (
            <div class="flex flex-wrap items-end gap-3">
              <Field label={`Insert after page (0 = at the start)`}>{numberInput(blankAfter, setBlankAfter, 0, one.pages)}</Field>
              <Field label="Number of blank pages">{numberInput(blankCount, setBlankCount, 1, 100)}</Field>
            </div>
          )}

          {op === 'crop' && (
            <div class="flex flex-wrap items-end gap-3">
              {(['top', 'right', 'bottom', 'left'] as const).map((k) => (
                <Field label={`${k[0].toUpperCase() + k.slice(1)} (mm)`}>{numberInput(margins[k], (v) => setMargins({ ...margins, [k]: v }), 0, 500)}</Field>
              ))}
              {pagesField('Pages', 'all, or e.g. 1-3')}
            </div>
          )}

          {op === 'resize' && (
            <div class="flex flex-wrap items-end gap-3">
              <Field label="New page size">
                <select class={input} value={target.size} onChange={(e) => setTarget({ ...target, size: (e.target as HTMLSelectElement).value as ops.PageSizeName })}>
                  <option value="a4">A4</option><option value="letter">US Letter</option><option value="legal">US Legal</option><option value="a3">A3</option><option value="a5">A5</option>
                </select>
              </Field>
              <Field label="Orientation">
                <select class={input} value={target.orientation} onChange={(e) => setTarget({ ...target, orientation: (e.target as HTMLSelectElement).value as 'auto' })}>
                  <option value="auto">Match each page</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option>
                </select>
              </Field>
            </div>
          )}

          {op !== 'info' && (
            <div>
              <button type="button" class={btnPrimary} disabled={busy} onClick={run}>{busy ? 'Working…' : String(params.action ?? 'Apply')}</button>
            </div>
          )}

          {WITH_THUMBS.includes(op) && (
            <Thumbs
              doc={doc}
              order={op === 'organize' ? order : Array.from({ length: one.pages }, (_, i) => i)}
              selected={op === 'organize' ? undefined : selected}
              onPick={op === 'organize' ? undefined : toggle}
              rotation={op === 'rotate' ? (p) => (selected.has(p) ? angle : 0) : undefined}
              drag={op === 'organize' ? dragPage : undefined}
              footer={op === 'organize' ? (p, pos) => (
                <span class="flex items-center justify-center gap-1">
                  <button type="button" class="px-1 hover:text-kiwi-700" aria-label={`Move page ${p + 1} earlier`} onClick={() => setOrder((o) => move(o, pos, -1))}>←</button>
                  <span>{p + 1}</span>
                  <button type="button" class="px-1 hover:text-kiwi-700" aria-label={`Move page ${p + 1} later`} onClick={() => setOrder((o) => move(o, pos, 1))}>→</button>
                  <button type="button" class="px-1 hover:text-red-600" aria-label={`Remove page ${p + 1}`} onClick={() => setOrder((o) => (o.length > 1 ? o.filter((_, k) => k !== pos) : o))}>✕</button>
                </span>
              ) : undefined}
            />
          )}
        </>
      )}
      {note && <p class="text-sm" role="status">{note}</p>}
      {err && <ErrorNote>{err}</ErrorNote>}
      <Results files={out} zipName={one ? `${stem(one.file.name)}-split.zip` : undefined} />
    </div>
  );
}
