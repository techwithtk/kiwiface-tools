import type { PDFDocumentProxy } from 'pdfjs-dist';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import FilePicker from '../image/FilePicker';
import { loadImage } from '../image/render';
import { btn, btnPrimary, ErrorNote, input } from '../../components/ui';
import * as ops from './ops';
import { isPdf, readBytes, stem, type OutFile } from './files';
import { canvasBlob, openPdf, renderPage } from './render';
import { Field, Results } from './parts';

type Source = 'draw' | 'type' | 'upload';
const INK = { Black: '#111827', Blue: '#1d4ed8' } as const;
const FONTS = ['"Brush Script MT", "Segoe Script", "Snell Roundhand", cursive', '"Segoe Script", "Lucida Handwriting", cursive', 'Georgia, serif'];

/** Crop a canvas to the bounding box of its non-transparent pixels. */
function trim(c: HTMLCanvasElement): HTMLCanvasElement | null {
  const { width: w, height: h } = c;
  const d = c.getContext('2d')!.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (d[(y * w + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return null;
  const pad = 4;
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1 + pad * 2;
  out.height = y1 - y0 + 1 + pad * 2;
  out.getContext('2d')!.drawImage(c, x0 - pad, y0 - pad, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

export default function PdfSignTool(_: EngineProps) {
  const [one, setOne] = useState<{ f: File; bytes: ops.Bytes; pages: number } | null>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(0);
  const [preview, setPreview] = useState('');
  const [source, setSource] = useState<Source>('draw');
  const [ink, setInk] = useState<keyof typeof INK>('Black');
  const [typed, setTyped] = useState('');
  const [font, setFont] = useState(0);
  const [sig, setSig] = useState<{ url: string; aspect: number } | null>(null);
  const [pos, setPos] = useState({ x: 0.6, y: 0.82, w: 0.3 });
  const [where, setWhere] = useState<'this' | 'all'>('this');
  const [out, setOut] = useState<OutFile[]>([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const pad = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => () => { doc?.loadingTask.destroy(); }, [doc]);

  useEffect(() => {
    if (!doc) return;
    let stop = false;
    (async () => {
      const p = await doc.getPage(page + 1);
      const c = await renderPage(doc, page, 700 / p.getViewport({ scale: 1 }).width);
      if (!stop) setPreview(c.toDataURL('image/jpeg', 0.85));
    })().catch(() => setPreview(''));
    return () => { stop = true; };
  }, [doc, page]);

  async function pick(files: File[]) {
    setErr(''); setOut([]);
    const f = files.find(isPdf);
    if (!f) { setErr('Choose a PDF file.'); return; }
    try {
      const bytes = await readBytes(f);
      const pages = await ops.pageCount(bytes);
      const d = await openPdf(bytes);
      setOne({ f, bytes, pages });
      setPage(pages - 1);
      setDoc(d);
    } catch (e) {
      setOne(null);
      setErr((e as Error).message);
    }
  }

  function setFromCanvas(c: HTMLCanvasElement | null) {
    const t = c && trim(c);
    setSig(t ? { url: t.toDataURL('image/png'), aspect: t.height / t.width } : null);
  }

  // drawing pad
  function point(e: PointerEvent) {
    const c = pad.current!;
    const r = c.getBoundingClientRect();
    return [((e.clientX - r.left) * c.width) / r.width, ((e.clientY - r.top) * c.height) / r.height] as const;
  }
  function down(e: PointerEvent) {
    const ctx = pad.current!.getContext('2d')!;
    (e.target as Element).setPointerCapture(e.pointerId);
    drawing.current = true;
    ctx.strokeStyle = INK[ink]; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(...point(e));
  }
  function moveP(e: PointerEvent) {
    if (!drawing.current) return;
    const ctx = pad.current!.getContext('2d')!;
    ctx.lineTo(...point(e)); ctx.stroke();
  }
  function up() {
    if (!drawing.current) return;
    drawing.current = false;
    setFromCanvas(pad.current);
  }
  function clearPad() {
    const c = pad.current;
    c?.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    setSig(null);
  }

  useEffect(() => {
    if (source !== 'type') return;
    if (!typed.trim()) { setSig(null); return; }
    const c = document.createElement('canvas');
    c.width = 1200; c.height = 300;
    const ctx = c.getContext('2d')!;
    ctx.font = `120px ${FONTS[font]}`;
    ctx.fillStyle = INK[ink];
    ctx.textBaseline = 'middle';
    ctx.fillText(typed.trim(), 20, 150, 1160);
    setFromCanvas(c);
  }, [source, typed, font, ink]);

  async function upload(files: File[]) {
    const f = files[0];
    if (!f?.type.startsWith('image/')) { setErr('Choose an image of your signature (PNG with a transparent background works best).'); return; }
    const img = await loadImage(f);
    const c = document.createElement('canvas');
    const s = Math.min(1, 1200 / img.width);
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img.el, 0, 0, c.width, c.height);
    // Make near-white pixels transparent so scanned signatures sit cleanly on the page.
    const data = ctx.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < data.data.length; i += 4) if (data.data[i] > 235 && data.data[i + 1] > 235 && data.data[i + 2] > 235) data.data[i + 3] = 0;
    ctx.putImageData(data, 0, 0);
    URL.revokeObjectURL(img.el.src);
    setFromCanvas(c);
  }

  function place(e: MouseEvent) {
    if (!sig || !box.current) return;
    const r = box.current.getBoundingClientRect();
    const hFrac = (pos.w * r.width * sig.aspect) / r.height;
    const x = (e.clientX - r.left) / r.width - pos.w / 2;
    const y = (e.clientY - r.top) / r.height - hFrac / 2;
    setPos({ ...pos, x: Math.min(Math.max(0, x), 1 - pos.w), y: Math.min(Math.max(0, y), 1 - hFrac) });
  }

  async function sign() {
    if (!one || !sig) return;
    setErr(''); setOut([]); setBusy(true);
    try {
      const png = await readBytes(await (await fetch(sig.url)).blob());
      const pages = where === 'all' ? Array.from({ length: one.pages }, (_, i) => i) : [page];
      const bytes = await ops.stampImage(one.bytes, { png, pages, ...pos });
      setOut([{ name: `${stem(one.f.name)}-signed.pdf`, bytes, type: 'application/pdf' }]);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const tab = (s: Source, label: string) => (
    <button type="button" role="tab" aria-selected={source === s} class={`${btn} ${source === s ? 'border-kiwi-600 bg-kiwi-50 dark:bg-kiwi-900' : ''}`} onClick={() => { setSource(s); setSig(null); }}>{label}</button>
  );

  return (
    <div class="grid gap-4">
      <FilePicker accept=".pdf,application/pdf" onFiles={pick} label={one ? 'Choose a different PDF' : 'Drop a PDF here or click to choose'} />
      {one && (
        <>
          <section class="grid gap-2">
            <div class="flex flex-wrap items-center gap-2" role="tablist">
              <span class="text-sm font-medium">1. Your signature:</span>
              {tab('draw', 'Draw')}{tab('type', 'Type')}{tab('upload', 'Upload image')}
              <select class={input} value={ink} aria-label="Ink colour" onChange={(e) => setInk((e.target as HTMLSelectElement).value as keyof typeof INK)}>
                {Object.keys(INK).map((k) => <option>{k}</option>)}
              </select>
            </div>
            {source === 'draw' && (
              <div class="grid gap-2">
                <canvas ref={pad} width={1000} height={300} aria-label="Signature pad: draw with your mouse, finger or pen"
                  class="h-36 w-full max-w-xl touch-none rounded-lg border border-zinc-300 bg-white dark:border-zinc-700"
                  onPointerDown={down} onPointerMove={moveP} onPointerUp={up} onPointerLeave={up} />
                <div><button type="button" class={btn} onClick={clearPad}>Clear</button></div>
              </div>
            )}
            {source === 'type' && (
              <div class="flex flex-wrap items-end gap-3">
                <Field label="Your name"><input class={`${input} w-64`} value={typed} maxLength={60} onInput={(e) => setTyped((e.target as HTMLInputElement).value)} /></Field>
                <Field label="Style">
                  <select class={input} value={font} onChange={(e) => setFont(Number((e.target as HTMLSelectElement).value))}>
                    <option value={0}>Script</option><option value={1}>Handwriting</option><option value={2}>Serif</option>
                  </select>
                </Field>
              </div>
            )}
            {source === 'upload' && <FilePicker accept="image/*" onFiles={upload} label="Drop a signature image or click to choose" />}
          </section>

          {sig && (
            <section class="grid gap-2">
              <div class="flex flex-wrap items-end gap-3">
                <span class="text-sm font-medium">2. Click the page where the signature goes.</span>
                <Field label="Page">
                  <select class={input} value={page} onChange={(e) => setPage(Number((e.target as HTMLSelectElement).value))}>
                    {Array.from({ length: one.pages }, (_, i) => <option value={i}>{i + 1}</option>)}
                  </select>
                </Field>
                <Field label={`Size (${Math.round(pos.w * 100)}% of page width)`}>
                  <input type="range" min={5} max={60} value={Math.round(pos.w * 100)} onInput={(e) => setPos({ ...pos, w: Number((e.target as HTMLInputElement).value) / 100 })} />
                </Field>
                <Field label="Apply to">
                  <select class={input} value={where} onChange={(e) => setWhere((e.target as HTMLSelectElement).value as 'this' | 'all')}>
                    <option value="this">This page only</option><option value="all">Every page</option>
                  </select>
                </Field>
                <button type="button" class={btnPrimary} disabled={busy} onClick={sign}>{busy ? 'Signing…' : 'Sign PDF'}</button>
              </div>
              <div ref={box} class="relative max-w-2xl cursor-crosshair select-none border border-zinc-300 dark:border-zinc-700" onClick={place}>
                {preview ? <img src={preview} alt={`Page ${page + 1}`} class="block w-full" draggable={false} /> : <p class="p-8 text-sm text-zinc-500">Rendering page…</p>}
                <img src={sig.url} alt="Signature position" class="pointer-events-none absolute outline-dashed outline-1 outline-kiwi-600"
                  style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%`, width: `${pos.w * 100}%` }} />
              </div>
            </section>
          )}
        </>
      )}
      {err && <ErrorNote>{err}</ErrorNote>}
      <Results files={out} />
    </div>
  );
}
