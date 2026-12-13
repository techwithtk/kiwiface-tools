import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import FilePicker from '../image/FilePicker';
import { saveBlob } from '../image/render';
import { btn, btnPrimary, CopyButton, ErrorNote, input, Label } from '../../components/ui';
import { runTask, StatusBar, type Status } from '../ai/client';
import { UPSCALE_MAX, scaleToFit, type CaptionDetail } from '../ai/types';
import * as fx from './fx';
import { PHOTO_SPECS, passportCrop, sheet, mmToPx, type Box } from './layout';
import type { Face } from './faces';

type Op = 'bg' | 'faces' | 'fx' | 'caption' | 'enhance';
interface Src { name: string; canvas: HTMLCanvasElement }

const MAX = 2400;
const stem = (n: string) => n.replace(/\.[^.]+$/, '') || 'photo';
const canvasOf = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
const ctx = (c: HTMLCanvasElement) => c.getContext('2d', { willReadFrequently: true })!;
const toImg = (c: HTMLCanvasElement): fx.Img => { const d = ctx(c).getImageData(0, 0, c.width, c.height); return { width: d.width, height: d.height, data: d.data }; };
const fromImg = (i: fx.Img) => { const c = canvasOf(i.width, i.height); ctx(c).putImageData(new ImageData(new Uint8ClampedArray(i.data), i.width, i.height), 0, 0); return c; };
const toBlob = (c: HTMLCanvasElement, type = 'image/png', q?: number) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('Could not save the picture.'))), type, q));
function scaled(c: HTMLCanvasElement, max: number) {
  if (Math.max(c.width, c.height) <= max) return c;
  const s = max / Math.max(c.width, c.height), o = canvasOf(c.width * s, c.height * s);
  const g = ctx(o); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height);
  return o;
}

async function loadCanvas(f: File): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(f).catch(() => { throw new Error(`${f.name} is not a picture this browser can open.`); });
  const { width, height } = scaleToFit(bmp.width, bmp.height, MAX);
  const c = canvasOf(width, height); const g = ctx(c); g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, width, height); bmp.close();
  return c;
}

export default function PhotoTool({ params }: EngineProps) {
  const op = params.op as Op;
  const [src, setSrc] = useState<Src | null>(null);
  const [err, setErr] = useState('');
  async function pick(files: File[]) {
    setErr('');
    try { setSrc({ name: files[0].name, canvas: await loadCanvas(files[0]) }); } catch (e) { setErr((e as Error).message); }
  }
  return (
    <div class="grid gap-4">
      {!src ? <FilePicker accept="image/*" onFiles={pick} label="Drop a photo here or click to choose" /> : (
        <div class="flex items-center gap-3 text-sm">
          <span class="font-medium truncate">{src.name}</span><span class="text-zinc-500">{src.canvas.width}×{src.canvas.height}px</span>
          <button type="button" class={btn} onClick={() => setSrc(null)}>Another photo</button>
        </div>
      )}
      {err && <ErrorNote>{err}</ErrorNote>}
      {src && (op === 'bg' ? <BgTool key={src.name + src.canvas.width} src={src} params={params} />
        : op === 'faces' ? <FacesTool key={src.name + src.canvas.width} src={src} params={params} />
        : op === 'fx' ? <FxTool key={src.name + src.canvas.width} src={src} params={params} />
        : op === 'caption' ? <CaptionTool key={src.name + src.canvas.width} src={src} params={params} />
        : <EnhanceTool key={src.name + src.canvas.width} src={src} params={params} />)}
    </div>
  );
}

// ---------- shared result view ----------

function Preview({ canvas, alt, onClick, round }: { canvas: HTMLCanvasElement | null; alt: string; onClick?: (x: number, y: number) => void; round?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = host.current; if (!h || !canvas) return;
    canvas.className = 'max-w-full max-h-[560px] h-auto w-auto' + (onClick ? ' cursor-crosshair' : '') + (round ? ' rounded-full' : '');
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', alt);
    canvas.onclick = onClick ? (e) => { const r = canvas.getBoundingClientRect(); onClick(((e.clientX - r.left) / r.width) * canvas.width, ((e.clientY - r.top) / r.height) * canvas.height); } : null;
    h.replaceChildren(canvas);
  }, [canvas, onClick]);
  return <div ref={host} class="rounded-xl overflow-hidden grid place-items-center bg-[conic-gradient(#e5e5e5_25%,#fff_0_50%,#e5e5e5_0_75%,#fff_0)] bg-[length:16px_16px] min-h-40" />;
}

function Saves({ canvas, name, jpg = true, extra }: { canvas: HTMLCanvasElement | null; name: string; jpg?: boolean; extra?: preact.ComponentChildren }) {
  if (!canvas) return null;
  return (
    <div class="flex flex-wrap gap-2">
      <button type="button" class={btnPrimary} onClick={async () => saveBlob(await toBlob(canvas), `${name}.png`)}>Download PNG</button>
      {jpg && <button type="button" class={btn} onClick={async () => { const c = canvasOf(canvas.width, canvas.height); const g = ctx(c); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(canvas, 0, 0); saveBlob(await toBlob(c, 'image/jpeg', 0.92), `${name}.jpg`); }}>Download JPG</button>}
      {extra}
    </div>
  );
}

function useModel() {
  const [status, setStatus] = useState<Status>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function run<T>(f: (on: (s: Status) => void) => Promise<T>): Promise<T | undefined> {
    setBusy(true); setErr(''); setStatus(null);
    try { return await f(setStatus); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); setStatus(null); }
  }
  const view = <>{busy && <StatusBar status={status} />}{err && <ErrorNote>{err}</ErrorNote>}</>;
  return { run, busy, view };
}

const pngOf = (c: HTMLCanvasElement) => toBlob(c);
const Swatches = ({ value, set, list }: { value: string; set: (v: string) => void; list: string[] }) => (
  <div class="flex flex-wrap items-center gap-1.5">
    {list.map((c) => <button key={c} type="button" aria-label={c} title={c} onClick={() => set(c)} class={`size-8 rounded-full border-2 cursor-pointer ${value === c ? 'border-kiwi-600 ring-2 ring-kiwi-500/40' : 'border-zinc-300'}`} style={{ background: c }} />)}
    <label class="size-8 rounded-full border-2 border-dashed border-zinc-400 grid place-items-center cursor-pointer text-xs" title="Any colour">+<input type="color" class="sr-only" value={value.startsWith('#') ? value : '#ffffff'} onInput={(e) => set((e.target as HTMLInputElement).value)} /></label>
  </div>
);
const Range = ({ label, value, set, min, max, step = 1 }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number }) => (
  <label class="grid gap-1 min-w-48"><Label>{label}: {value}</Label><input type="range" min={min} max={max} step={step} value={value} onInput={(e) => set(Number((e.target as HTMLInputElement).value))} /></label>
);
const Select = ({ label, value, set, opts }: { label: string; value: string; set: (v: string) => void; opts: [string, string][] }) => (
  <label class="grid gap-1"><Label>{label}</Label><select class={input} value={value} onChange={(e) => set((e.target as HTMLSelectElement).value)}>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
);

// ---------- background tools ----------

type BgMode = 'color' | 'blur' | 'white' | 'image' | 'passport' | 'avatar';
const COLORS = ['#ffffff', '#f3f4f6', '#111827', '#16a34a', '#2563eb', '#dc2626', '#f59e0b', '#ec4899', '#8b5cf6', '#e0f2fe'];
const GRADIENTS = ['linear-gradient(135deg,#22c55e,#0ea5e9)', 'linear-gradient(135deg,#f472b6,#f59e0b)', 'linear-gradient(135deg,#8b5cf6,#ec4899)', 'linear-gradient(135deg,#111827,#374151)', 'linear-gradient(135deg,#fde68a,#fca5a5)'];
const PASSPORT_BG = ['#ffffff', '#f5f5f0', '#dbeafe', '#e5e7eb'];

function fillBg(g: CanvasRenderingContext2D, w: number, h: number, bg: string) {
  const m = bg.match(/linear-gradient\(135deg,(#[0-9a-f]{6}),(#[0-9a-f]{6})\)/i);
  if (m) { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, m[1]); gr.addColorStop(1, m[2]); g.fillStyle = gr; } else g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
}

/** Tight box around the visible (non-transparent) pixels. */
function subjectBox(c: HTMLCanvasElement): Box {
  const d = ctx(c).getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 > x0 ? { x: x0, y: y0, w: x1 - x0 + 2, h: y1 - y0 + 2 } : { x: 0, y: 0, w: c.width, h: c.height };
}

function BgTool({ src, params }: { src: Src; params: Record<string, unknown> }) {
  const mode = params.mode as BgMode;
  const m = useModel();
  const [cut, setCut] = useState<HTMLCanvasElement | null>(null);
  const [face, setFace] = useState<Face | null>(null);
  const [color, setColor] = useState(mode === 'passport' ? '#ffffff' : mode === 'avatar' ? GRADIENTS[0] : '#ffffff');
  const [amount, setAmount] = useState(mode === 'blur' ? 14 : mode === 'white' ? 10 : 70);
  const [square, setSquare] = useState(true);
  const [shadow, setShadow] = useState(mode === 'white');
  const [bgPic, setBgPic] = useState<HTMLCanvasElement | null>(null);
  const [spec, setSpec] = useState(String(params.spec ?? 'us'));
  const [shape, setShape] = useState('circle');
  const [ring, setRing] = useState('#ffffff');
  const [out, setOut] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    m.run(async (on) => {
      const { blobs } = await runTask({ task: 'remove-bg', image: await pngOf(src.canvas) }, on);
      const bmp = await createImageBitmap(blobs[0]);
      const c = canvasOf(src.canvas.width, src.canvas.height); ctx(c).drawImage(bmp, 0, 0, c.width, c.height);
      setCut(c);
      if (mode === 'passport' || mode === 'avatar') {
        const { findFaces } = await import('./faces');
        const faces = await findFaces(src.canvas, false);
        setFace(faces.sort((a, b) => b.w * b.h - a.w * a.h)[0] ?? null);
      }
    });
  }, []);

  const blurred = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!cut) return;
    const W = src.canvas.width, H = src.canvas.height;
    let o: HTMLCanvasElement;
    if (mode === 'passport') {
      const s = PHOTO_SPECS.find((p) => p.id === spec)!;
      const f = face ?? { ...subjectBox(cut), score: 0 };
      const box = face ? passportCrop(f, s) : (() => { const b = subjectBox(cut); const h = b.h * 1.15, w = (h * s.wMm) / s.hMm; return { x: b.x + b.w / 2 - w / 2, y: b.y - h * 0.05, w, h }; })();
      o = canvasOf(mmToPx(s.wMm), mmToPx(s.hMm));
      const g = ctx(o); fillBg(g, o.width, o.height, color);
      g.imageSmoothingQuality = 'high';
      g.drawImage(cut, box.x, box.y, box.w, box.h, 0, 0, o.width, o.height);
    } else if (mode === 'avatar') {
      const size = 1024; o = canvasOf(size, size);
      const g = ctx(o);
      const b = face ? { x: face.x - face.w * 1.1, y: face.y - face.h * 0.9, w: face.w * 3.2, h: face.w * 3.2 } : (() => { const s = subjectBox(cut); const side = Math.max(s.w, s.h); return { x: s.x + s.w / 2 - side / 2, y: s.y, w: side, h: side }; })();
      const zoom = amount / 70, side = b.w / zoom, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      g.save();
      if (shape !== 'square') { g.beginPath(); shape === 'circle' ? g.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2) : g.roundRect(0, 0, size, size, size * 0.18); g.clip(); }
      fillBg(g, size, size, color);
      g.drawImage(cut, cx - side / 2, cy - side / 2, side, side, 0, 0, size, size);
      g.restore();
      if (ring !== 'none') { g.lineWidth = size * 0.035; g.strokeStyle = ring; g.beginPath(); shape === 'circle' ? g.arc(size / 2, size / 2, size / 2 - g.lineWidth / 2, 0, Math.PI * 2) : g.roundRect(g.lineWidth / 2, g.lineWidth / 2, size - g.lineWidth, size - g.lineWidth, shape === 'rounded' ? size * 0.17 : 0); g.stroke(); }
    } else if (mode === 'white') {
      const b = subjectBox(cut), pad = amount / 100;
      const w = square ? Math.max(b.w, b.h) * (1 + pad * 2) : b.w * (1 + pad * 2), h = square ? w : b.h * (1 + pad * 2);
      o = canvasOf(w, h); const g = ctx(o); fillBg(g, w, h, '#ffffff');
      const dx = (w - b.w) / 2, dy = (h - b.h) / 2;
      if (shadow) { g.save(); g.fillStyle = 'rgba(0,0,0,0.18)'; g.filter = 'blur(18px)'; g.beginPath(); g.ellipse(w / 2, dy + b.h - b.h * 0.01, b.w * 0.42, Math.max(6, b.h * 0.035), 0, 0, Math.PI * 2); g.fill(); g.restore(); }
      g.drawImage(cut, b.x, b.y, b.w, b.h, dx, dy, b.w, b.h);
    } else {
      o = canvasOf(W, H); const g = ctx(o);
      if (mode === 'blur') {
        blurred.current ??= (() => { const small = scaled(src.canvas, 700); return small; })();
        const small = blurred.current, r = Math.max(1, Math.round((amount * small.width) / 1000));
        g.drawImage(fromImg(fx.blurImg(toImg(small), r)), 0, 0, W, H);
      } else if (mode === 'image' && bgPic) {
        const s = Math.max(W / bgPic.width, H / bgPic.height);
        g.drawImage(bgPic, (W - bgPic.width * s) / 2, (H - bgPic.height * s) / 2, bgPic.width * s, bgPic.height * s);
      } else if (mode !== 'image' || !bgPic) fillBg(g, W, H, mode === 'image' ? '#ffffff' : color);
      if (shadow && mode === 'color') { g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = W / 40; g.shadowOffsetY = W / 120; g.drawImage(cut, 0, 0); g.restore(); }
      else g.drawImage(cut, 0, 0);
    }
    setOut(o);
  }, [cut, face, color, amount, square, shadow, bgPic, spec, shape, ring]);

  const s = PHOTO_SPECS.find((p) => p.id === spec)!;
  async function printSheet() {
    if (!out) return;
    const W = 1800, H = 1200, gap = 30, lay = sheet(out.width, out.height, W, H, gap);
    const c = canvasOf(W, H), g = ctx(c); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#9ca3af'; g.lineWidth = 1; g.setLineDash([8, 8]);
    for (const p of lay.spots) { g.drawImage(out, p.x, p.y); g.strokeRect(p.x - 0.5, p.y - 0.5, out.width + 1, out.height + 1); }
    saveBlob(await toBlob(c, 'image/jpeg', 0.95), `${stem(src.name)}-passport-${spec}-4x6-sheet.jpg`);
  }

  return (
    <div class="grid gap-4">
      {m.view}
      {cut && (
        <div class="flex flex-wrap items-end gap-4">
          {mode === 'color' && <><div class="grid gap-1"><Label>Background</Label><Swatches value={color} set={setColor} list={[...COLORS, ...GRADIENTS]} /></div><label class="flex items-center gap-2 text-sm pb-1"><input type="checkbox" checked={shadow} onChange={(e) => setShadow((e.target as HTMLInputElement).checked)} />Soft shadow</label></>}
          {mode === 'blur' && <Range label="Blur strength" value={amount} set={setAmount} min={2} max={40} />}
          {mode === 'white' && <><Range label="Space around (%)" value={amount} set={setAmount} min={0} max={40} /><label class="flex items-center gap-2 text-sm pb-1"><input type="checkbox" checked={square} onChange={(e) => setSquare((e.target as HTMLInputElement).checked)} />Square (Amazon, eBay, Etsy, Shopify)</label><label class="flex items-center gap-2 text-sm pb-1"><input type="checkbox" checked={shadow} onChange={(e) => setShadow((e.target as HTMLInputElement).checked)} />Ground shadow</label></>}
          {mode === 'image' && <div class="grid gap-1 min-w-64"><Label>New background picture</Label><FilePicker accept="image/*" label="Choose a background picture" onFiles={async (f) => setBgPic(await loadCanvas(f[0]))} /></div>}
          {mode === 'passport' && <><Select label="Country and size" value={spec} set={setSpec} opts={PHOTO_SPECS.map((p) => [p.id, p.name])} /><div class="grid gap-1"><Label>Background</Label><Swatches value={color} set={setColor} list={PASSPORT_BG} /></div></>}
          {mode === 'avatar' && <><div class="grid gap-1"><Label>Background</Label><Swatches value={color} set={setColor} list={[...GRADIENTS, ...COLORS]} /></div>
            <Select label="Shape" value={shape} set={setShape} opts={[['circle', 'Circle'], ['rounded', 'Rounded square'], ['square', 'Square']]} />
            <Select label="Ring" value={ring} set={setRing} opts={[['#ffffff', 'White'], ['#16a34a', 'Green'], ['#111827', 'Black'], ['#f59e0b', 'Gold'], ['none', 'None']]} />
            <Range label="Zoom" value={amount} set={setAmount} min={40} max={140} /></>}
        </div>
      )}
      {mode === 'passport' && cut && !face && <p class="text-sm text-amber-700">No face found, so the photo is framed around the person. Use a front-facing photo with the whole head visible for the best result.</p>}
      {out && <Preview canvas={out} alt="Result" />}
      {out && <Saves canvas={out} name={`${stem(src.name)}-${mode === 'passport' ? `passport-${spec}` : mode === 'avatar' ? 'profile-picture' : mode === 'white' ? 'white-background' : `${mode}-background`}`}
        jpg={mode !== 'avatar'} extra={mode === 'passport' ? <button type="button" class={btn} onClick={printSheet}>Download 4×6 in print sheet</button> : null} />}
      {mode === 'passport' && out && <p class="text-xs text-zinc-500">{s.name}: {out.width}×{out.height}px at 300 DPI. Check your country's latest rules before printing; most require a neutral expression, eyes open and no glasses glare.</p>}
    </div>
  );
}

// ---------- face hiding ----------

const EMOJIS = ['😀', '😎', '🙂', '😂', '🥸', '🤖', '👽', '🐵', '🐱', '🥝', '⭐', '❤️'];

function FacesTool({ src, params }: { src: Src; params: Record<string, unknown> }) {
  const [faces, setFaces] = useState<(Face & { on: boolean })[] | null>(null);
  const [err, setErr] = useState('');
  const [style, setStyle] = useState(String(params.mode ?? 'blur'));
  const [strength, setStrength] = useState(60);
  const [emoji, setEmoji] = useState(String(params.emoji ?? '😀'));
  const [out, setOut] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    import('./faces').then((f) => f.findFaces(src.canvas)).then((list) => setFaces(list.map((f) => ({ ...f, on: true }))))
      .catch((e) => { setErr(`Face detection could not start (${(e as Error).message}). Check your connection and reload.`); setFaces([]); });
  }, []);

  useEffect(() => {
    if (!faces) return;
    const o = canvasOf(src.canvas.width, src.canvas.height), g = ctx(o);
    g.drawImage(src.canvas, 0, 0);
    for (const f of faces.filter((x) => x.on)) {
      const pad = 0.18, b = { x: f.x - f.w * pad, y: f.y - f.h * pad * 1.6, w: f.w * (1 + 2 * pad), h: f.h * (1 + 2.6 * pad) };
      if (style === 'emoji') {
        const size = Math.max(b.w, b.h) * 1.05;
        g.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(emoji, b.x + b.w / 2, b.y + b.h / 2 + size * 0.06);
      } else if (style === 'bar') {
        g.fillStyle = '#000'; g.fillRect(f.x - f.w * 0.08, f.y + f.h * 0.22, f.w * 1.16, f.h * 0.24);
      } else {
        const x = Math.max(0, Math.floor(b.x)), y = Math.max(0, Math.floor(b.y)), w = Math.min(o.width - x, Math.ceil(b.w)), h = Math.min(o.height - y, Math.ceil(b.h));
        if (w < 2 || h < 2) continue;
        const region = g.getImageData(x, y, w, h), img = { width: w, height: h, data: region.data };
        const done = style === 'pixelate' ? fx.pixelate(img, Math.max(4, (w * strength) / 600)) : fx.blurImg(img, Math.max(2, Math.round((w * strength) / 900)));
        const t = fromImg(done);
        g.save(); g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); g.clip(); g.drawImage(t, x, y); g.restore();
      }
    }
    setOut(o);
  }, [faces, style, strength, emoji]);

  const toggleAt = (x: number, y: number) => setFaces((list) => {
    if (!list) return list;
    const hit = list.findIndex((f) => x >= f.x && x <= f.x + f.w && y >= f.y - f.h * 0.3 && y <= f.y + f.h);
    if (hit >= 0) return list.map((f, i) => (i === hit ? { ...f, on: !f.on } : f));
    const size = Math.max(40, Math.min(src.canvas.width, src.canvas.height) / 8);
    return [...list, { x: x - size / 2, y: y - size / 2, w: size, h: size, score: 1, on: true }];
  });

  const n = faces?.filter((f) => f.on).length ?? 0;
  return (
    <div class="grid gap-4">
      {!faces && <p class="text-sm text-zinc-500">Looking for faces on your device…</p>}
      {err && <ErrorNote>{err}</ErrorNote>}
      {faces && (
        <div class="flex flex-wrap items-end gap-4">
          <Select label="Hide with" value={style} set={setStyle} opts={[['blur', 'Blur'], ['pixelate', 'Pixelate'], ['emoji', 'Emoji'], ['bar', 'Black eye bar']]} />
          {(style === 'blur' || style === 'pixelate') && <Range label="Strength" value={strength} set={setStrength} min={20} max={100} />}
          {style === 'emoji' && <div class="grid gap-1"><Label>Emoji</Label><div class="flex flex-wrap gap-1">{EMOJIS.map((e) => <button key={e} type="button" onClick={() => setEmoji(e)} class={`text-2xl rounded-lg px-1 cursor-pointer ${emoji === e ? 'bg-kiwi-100 ring-2 ring-kiwi-500' : ''}`}>{e}</button>)}</div></div>}
        </div>
      )}
      {faces && <p class="text-sm">{faces.length ? `Found ${faces.length} face${faces.length > 1 ? 's' : ''}; hiding ${n}.` : 'No faces found.'} Click a face to skip it, or click anywhere else to hide that spot too.</p>}
      {out && <Preview canvas={out} alt="Photo with faces hidden" onClick={toggleAt} />}
      {out && <Saves canvas={out} name={`${stem(src.name)}-faces-hidden`} />}
    </div>
  );
}

// ---------- effects ----------

type Style = 'cartoon' | 'sketch' | 'pixel' | 'ascii' | 'popart';

function FxTool({ src, params }: { src: Src; params: Record<string, unknown> }) {
  const style = params.style as Style;
  const [a, setA] = useState(style === 'cartoon' ? 6 : style === 'sketch' ? 8 : style === 'pixel' ? 12 : 100);
  const [b, setB] = useState(style === 'cartoon' ? 5 : style === 'sketch' ? 12 : style === 'pixel' ? 6 : 0);
  const [out, setOut] = useState<HTMLCanvasElement | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setBusy(true);
    const t = setTimeout(() => {
      const base = toImg(scaled(src.canvas, style === 'popart' ? 900 : style === 'ascii' ? 1200 : 1600));
      if (style === 'ascii') { setText(fx.ascii(base, a, b === 1)); setOut(null); }
      else setOut(fromImg(style === 'cartoon' ? fx.cartoon(base, a, b / 10) : style === 'sketch' ? fx.sketch(base, a, b / 10) : style === 'pixel' ? fx.pixelArt(base, (a * base.width) / 600, b) : fx.popArt(base)));
      setBusy(false);
    }, 120);
    return () => clearTimeout(t);
  }, [a, b]);

  const asciiPng = async () => {
    const lines = text.split('\n'), size = 12, cw = size * 0.6, c = canvasOf(Math.max(...lines.map((l) => l.length)) * cw + 24, lines.length * size + 24), g = ctx(c);
    g.fillStyle = b === 1 ? '#000' : '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = b === 1 ? '#fff' : '#000'; g.font = `${size}px ui-monospace,Menlo,Consolas,monospace`; g.textBaseline = 'top';
    lines.forEach((l, i) => g.fillText(l, 12, 12 + i * size));
    saveBlob(await toBlob(c), `${stem(src.name)}-ascii.png`);
  };

  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap items-end gap-4">
        {style === 'cartoon' && <><Range label="Colour steps" value={a} set={setA} min={3} max={12} /><Range label="Outline strength" value={b} set={setB} min={0} max={10} /></>}
        {style === 'sketch' && <><Range label="Pencil softness" value={a} set={setA} min={2} max={30} /><Range label="Darkness" value={b} set={setB} min={8} max={30} /></>}
        {style === 'pixel' && <><Range label="Pixel size" value={a} set={setA} min={3} max={40} /><Range label="Colour levels" value={b} set={setB} min={2} max={12} /></>}
        {style === 'ascii' && <><Range label="Width in characters" value={a} set={setA} min={30} max={240} step={10} /><label class="flex items-center gap-2 text-sm pb-1"><input type="checkbox" checked={b === 1} onChange={(e) => setB((e.target as HTMLInputElement).checked ? 1 : 0)} />Light text on dark</label></>}
        {busy && <span class="text-sm text-zinc-500 pb-1">Updating…</span>}
      </div>
      {style === 'ascii' ? (
        <>
          <pre class={`overflow-auto max-h-[560px] rounded-xl p-3 text-[7px] leading-[7px] sm:text-[8px] sm:leading-[8px] font-mono ${b === 1 ? 'bg-black text-white' : 'bg-white text-black border border-line'}`}>{text}</pre>
          <div class="flex flex-wrap gap-2"><CopyButton text={text} /><button type="button" class={btn} onClick={() => saveBlob(new Blob([text], { type: 'text/plain' }), `${stem(src.name)}-ascii.txt`)}>Download .txt</button><button type="button" class={btnPrimary} onClick={asciiPng}>Download PNG</button></div>
        </>
      ) : <>{out && <Preview canvas={out} alt={`${style} effect`} />}<Saves canvas={out} name={`${stem(src.name)}-${style}`} /></>}
    </div>
  );
}

// ---------- describe the image ----------

function CaptionTool({ src, params }: { src: Src; params: Record<string, unknown> }) {
  const flavor = String(params.flavor ?? 'caption') as 'caption' | 'prompt' | 'alt';
  const m = useModel();
  const [detail, setDetail] = useState<CaptionDetail>(flavor === 'alt' ? 'short' : flavor === 'prompt' ? 'more' : 'detailed');
  const [raw, setRaw] = useState('');
  const [target, setTarget] = useState('sd');
  const ar = (() => { const g = (x: number, y: number): number => (y ? g(y, x % y) : x); const w = src.canvas.width, h = src.canvas.height, d = g(w, h); const r = w / h; return Math.abs(r - 1) < 0.05 ? '1:1' : Math.abs(r - 16 / 9) < 0.05 ? '16:9' : Math.abs(r - 9 / 16) < 0.05 ? '9:16' : Math.abs(r - 4 / 3) < 0.05 ? '4:3' : Math.abs(r - 3 / 4) < 0.05 ? '3:4' : Math.abs(r - 3 / 2) < 0.05 ? '3:2' : Math.abs(r - 2 / 3) < 0.05 ? '2:3' : `${w / d}:${h / d}`; })();

  const preview = useMemo(() => scaled(src.canvas, 800).toDataURL('image/jpeg', 0.8), []);
  const go = () => m.run(async (on) => {
    const small = scaled(src.canvas, 1024);
    const { text } = await runTask({ task: 'caption', image: await toBlob(small, 'image/jpeg', 0.92), detail }, on);
    setRaw(text ?? '');
  });

  const sentence = raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : '';
  const text = !raw ? '' : flavor === 'alt' ? (sentence.length > 125 ? sentence.slice(0, 122).replace(/\s+\S*$/, '') + '…' : sentence).replace(/^(The|This) (image|picture|photo) (shows|is of|features) /i, '').replace(/^./, (c) => c.toUpperCase())
    : flavor === 'prompt' ? (() => {
      const core = raw.replace(/^(the|this) (image|picture|photo) (shows|is|features|depicts) /i, '').replace(/\.\s*$/, '').replace(/\.\s+/g, ', ');
      return target === 'mj' ? `${core}, highly detailed --ar ${ar} --v 7` : target === 'sd' ? `${core}, highly detailed, sharp focus, professional photography, 8k` : core;
    })() : sentence;

  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap items-end gap-3">
        {flavor !== 'alt' && <Select label="Detail" value={detail} set={(v) => setDetail(v as CaptionDetail)} opts={[['short', 'One line'], ['detailed', 'A few sentences'], ['more', 'Very detailed']]} />}
        {flavor === 'prompt' && <Select label="Prompt for" value={target} set={setTarget} opts={[['sd', 'Stable Diffusion, Flux, DALL·E'], ['mj', 'Midjourney'], ['plain', 'Plain description']]} />}
        <button type="button" class={btnPrimary} disabled={m.busy} onClick={go}>{m.busy ? 'Looking…' : flavor === 'prompt' ? 'Get prompt' : flavor === 'alt' ? 'Write alt text' : 'Describe image'}</button>
      </div>
      <img src={preview} alt="Your picture" class="max-h-72 w-auto rounded-xl border border-line justify-self-start" />
      {m.view}
      {!raw && !m.busy && <p class="text-sm text-zinc-500">The first run downloads Microsoft's Florence-2 model (about 250 MB) from Hugging Face and keeps it in your browser. Your picture stays on this device.</p>}
      {text && (
        <section class="grid gap-2 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
          <textarea class={`${input} min-h-28 text-base`} value={text} readOnly />
          <div class="flex gap-2 items-center"><CopyButton text={text} />{flavor === 'alt' && <span class="text-xs text-zinc-500">{text.length} characters (screen readers work best under 125)</span>}</div>
        </section>
      )}
    </div>
  );
}

// ---------- enhance ----------

function EnhanceTool({ src }: { src: Src; params: Record<string, unknown> }) {
  const m = useModel();
  const small = Math.max(src.canvas.width, src.canvas.height) <= 1200;
  const [upscale, setUpscale] = useState(small);
  const [sharp, setSharp] = useState(6);
  const [color, setColor] = useState(12);
  const [base, setBase] = useState<HTMLCanvasElement | null>(null);
  const [out, setOut] = useState<HTMLCanvasElement | null>(null);
  const [split, setSplit] = useState(50);

  const go = () => m.run(async (on) => {
    let c = src.canvas;
    if (upscale) {
      const s = scaled(c, UPSCALE_MAX);
      const { blobs } = await runTask({ task: 'upscale', image: await toBlob(s), scale: 2 }, on);
      const bmp = await createImageBitmap(blobs[0]); c = canvasOf(bmp.width, bmp.height); ctx(c).drawImage(bmp, 0, 0);
    }
    setBase(c);
  });
  useEffect(() => { if (base) setOut(fromImg(fx.enhance(toImg(base), sharp / 10, 1 + color / 100))); }, [base, sharp, color]);

  const before = useMemo(() => { if (!out) return ''; const c = canvasOf(out.width, out.height); ctx(c).drawImage(src.canvas, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.85); }, [out?.width, out?.height]);
  const after = useMemo(() => out?.toDataURL('image/jpeg', 0.9) ?? '', [out]);
  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap items-end gap-4">
        <label class="flex items-center gap-2 text-sm pb-1"><input type="checkbox" checked={upscale} onChange={(e) => { setUpscale((e.target as HTMLInputElement).checked); setBase(null); setOut(null); }} />Make it 2× bigger with AI {small ? '(recommended for small photos)' : ''}</label>
        <button type="button" class={btnPrimary} disabled={m.busy} onClick={go}>{m.busy ? 'Enhancing…' : 'Enhance photo'}</button>
      </div>
      {m.view}
      {out && <div class="flex flex-wrap gap-4"><Range label="Sharpness" value={sharp} set={setSharp} min={0} max={15} /><Range label="Colour boost" value={color} set={setColor} min={0} max={40} /></div>}
      {out && (
        <div class="grid gap-2">
          <div class="relative rounded-xl overflow-hidden justify-self-start max-w-full">
            <img src={after} alt="Enhanced" class="block max-h-[560px] w-auto max-w-full" />
            <img src={before} alt="Original" class="absolute inset-0 h-full w-full" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} />
            <span class="absolute top-2 left-2 rounded bg-black/60 text-white text-xs px-2 py-0.5">Before</span>
            <span class="absolute top-2 right-2 rounded bg-kiwi-600 text-white text-xs px-2 py-0.5">After</span>
          </div>
          <label class="grid gap-1 max-w-md"><Label>Drag to compare</Label><input type="range" min={0} max={100} value={split} onInput={(e) => setSplit(Number((e.target as HTMLInputElement).value))} /></label>
          <Saves canvas={out} name={`${stem(src.name)}-enhanced`} />
        </div>
      )}
      {!out && !m.busy && upscale && <p class="text-sm text-zinc-500">The AI upscaler (about 55 MB) downloads once from Hugging Face. Your photo stays on this device.</p>}
    </div>
  );
}
