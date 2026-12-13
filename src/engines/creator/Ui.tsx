import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import FilePicker from '../image/FilePicker';
import { saveBlob } from '../image/render';
import { btn, btnPrimary, download, ErrorNote, input, Label } from '../../components/ui';
import { runTask, StatusBar, type Status } from '../ai/client';
import type { Seg } from '../speech/plan';
import {
  PLATFORMS, NICHES, captionAt, captionsToText, checkTags, chunkCaptions, detectNiches, frameSize, hashtags, textToCaptions, wrap,
} from './plan';
import {
  DISPLAY, PLAIN, canvasOf, compose, drawText, loadBitmap, loadFont, outlined, toBlob, type Job, type Overlay, type TextStyle, type VideoOptions,
} from './render';

const stem = (n: string) => n.replace(/\.[^.]+$/, '') || 'kiwiface';
const IMG = 'image/*';
const VID = 'video/*,.mp4,.mov,.webm,.mkv,.m4v';

export default function CreatorTool({ params }: EngineProps) {
  useEffect(() => { void loadFont(); }, []);
  switch (params.op) {
    case 'meme': return <Meme params={params} />;
    case 'thumbnail': return <Thumbnail params={params} />;
    case 'reels': return <VideoMaker params={params} />;
    case 'textvideo': return <VideoMaker params={params} />;
    case 'autocaption': return <VideoMaker params={params} />;
    case 'gif': return <GifMaker params={params} />;
    case 'hashtag': return params.mode === 'check' ? <TagCheck params={params} /> : <Hashtags params={params} />;
    default: return <ErrorNote>Unknown tool.</ErrorNote>;
  }
}
type P = { params: Record<string, unknown> };

// ---------- small widgets ----------

const Range = ({ label, value, set, min, max, step = 1, show }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number; show?: string }) => (
  <label class="grid gap-1 min-w-44"><Label>{label}: {show ?? value}</Label><input type="range" min={min} max={max} step={step} value={value} onInput={(e) => set(Number((e.target as HTMLInputElement).value))} /></label>
);
const Select = ({ label, value, set, opts }: { label: string; value: string; set: (v: string) => void; opts: [string, string][] }) => (
  <label class="grid gap-1"><Label>{label}</Label><select class={input} value={value} onChange={(e) => set((e.target as HTMLSelectElement).value)}>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
);
const Text = ({ label, value, set, rows = 1, placeholder }: { label: string; value: string; set: (v: string) => void; rows?: number; placeholder?: string }) => (
  <label class="grid gap-1 min-w-0"><Label>{label}</Label>
    {rows > 1
      ? <textarea class={`${input} w-full leading-relaxed`} rows={rows} value={value} placeholder={placeholder} onInput={(e) => set((e.target as HTMLTextAreaElement).value)} />
      : <input class={`${input} w-full`} value={value} placeholder={placeholder} onInput={(e) => set((e.target as HTMLInputElement).value)} />}
  </label>
);
const Swatches = ({ label, value, set, list }: { label: string; value: string; set: (v: string) => void; list: string[] }) => (
  <div class="grid gap-1"><Label>{label}</Label>
    <div class="flex flex-wrap items-center gap-1.5">
      {list.map((c) => <button key={c} type="button" aria-label={c} title={c} onClick={() => set(c)} class={`size-7 rounded-full border-2 cursor-pointer ${value === c ? 'border-kiwi-600 ring-2 ring-kiwi-500/40' : 'border-zinc-300'}`} style={{ background: c }} />)}
      <label class="size-7 rounded-full border-2 border-dashed border-zinc-400 grid place-items-center cursor-pointer text-xs" title="Any colour">+<input type="color" class="sr-only" value={value.startsWith('#') ? value : '#ffffff'} onInput={(e) => set((e.target as HTMLInputElement).value)} /></label>
    </div>
  </div>
);

function Canvas({ canvas, alt }: { canvas: HTMLCanvasElement | null; alt: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = host.current; if (!h || !canvas) return;
    canvas.className = 'max-w-full max-h-[560px] h-auto w-auto rounded-lg shadow';
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', alt);
    h.replaceChildren(canvas);
  }, [canvas]);
  return <div ref={host} class="grid place-items-center rounded-xl bg-zinc-100 dark:bg-zinc-900 p-3 min-h-40" />;
}

function Saves({ canvas, name }: { canvas: HTMLCanvasElement | null; name: string }) {
  if (!canvas) return null;
  return (
    <div class="flex flex-wrap gap-2">
      <button type="button" class={btnPrimary} onClick={async () => saveBlob(await toBlob(canvas, 'image/jpeg', 0.92), `${name}.jpg`)}>Download JPG</button>
      <button type="button" class={btn} onClick={async () => saveBlob(await toBlob(canvas), `${name}.png`)}>Download PNG</button>
    </div>
  );
}

function Progress({ value, label }: { value: number | null; label: string }) {
  return (
    <div class="grid gap-1" aria-live="polite">
      <div class="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
        {value === null ? <div class="h-full w-1/3 bg-kiwi-500 animate-pulse" /> : <div class="h-full bg-kiwi-500 transition-[width]" style={{ width: `${Math.round(value * 100)}%` }} />}
      </div>
      <p class="text-sm text-zinc-500">{label}{value !== null ? ` ${Math.round(value * 100)}%` : ''}</p>
    </div>
  );
}

const WHITE_BLACK = ['#ffffff', '#000000', '#facc15', '#ef4444', '#22c55e', '#3b82f6', '#ec4899', '#f97316'];

// ---------- caption styles shared by video tools ----------

export const STYLES: Record<string, { name: string; st: TextStyle }> = {
  pop: { name: 'Bold white outline', st: { font: DISPLAY, upper: true, color: '#ffffff', stroke: '#000000', strokeWidth: 0.16, shadow: true } },
  yellow: { name: 'Bold yellow outline', st: { font: DISPLAY, upper: true, color: '#facc15', stroke: '#000000', strokeWidth: 0.16, shadow: true } },
  box: { name: 'White on black box', st: { font: PLAIN, weight: '700', color: '#ffffff', box: 'rgba(0,0,0,.78)' } },
  light: { name: 'Black on white box', st: { font: PLAIN, weight: '700', color: '#111111', box: 'rgba(255,255,255,.92)' } },
  kiwi: { name: 'Kiwi green box', st: { font: DISPLAY, upper: true, color: '#ffffff', box: '#16a34a' } },
  clean: { name: 'Clean with shadow', st: { font: PLAIN, weight: '700', color: '#ffffff', shadow: true } },
};
const STYLE_OPTS = Object.entries(STYLES).map(([k, v]) => [k, v.name] as [string, string]);
type Pos = 'top' | 'middle' | 'bottom';
const POS_OPTS: [string, string][] = [['bottom', 'Bottom'], ['middle', 'Middle'], ['top', 'Top']];

function textRect(w: number, h: number, pos: Pos, scale: number) {
  const bh = Math.min(h * 0.4, Math.min(w, h) * 0.3 * scale);
  const y = pos === 'top' ? h * 0.1 : pos === 'middle' ? (h - bh) / 2 : h * 0.86 - bh;
  return { x: w * 0.07, y, w: w * 0.86, h: bh };
}
function textOverlay(get: (t: number) => string | undefined, style: string, pos: Pos, scale: number): Overlay {
  return (g, t, w, h) => {
    const s = get(t);
    if (!s) return;
    drawText(g, s, textRect(w, h, pos, scale), { ...STYLES[style].st, valign: pos === 'top' ? 'top' : pos === 'bottom' ? 'bottom' : 'middle', maxSize: Math.min(w, h) * (w > h ? 0.12 : 0.09) * scale });
  };
}

// ---------- meme ----------

function Meme({ params }: P) {
  const [img, setImg] = useState<HTMLCanvasElement | null>(null);
  const [name, setName] = useState('meme');
  const [style, setStyle] = useState(String(params.style ?? 'classic'));
  const [top, setTop] = useState('');
  const [bottom, setBottom] = useState('');
  const [color, setColor] = useState('#ffffff');
  const [scale, setScale] = useState(1);
  const [err, setErr] = useState('');
  const [tick, setTick] = useState(0);
  useEffect(() => { void loadFont().then(() => setTick((n) => n + 1)); }, []);

  const out = useMemo(() => {
    if (!img) return null;
    const iw = img.width, ih = img.height;
    if (style === 'modern') {
      const size = Math.max(18, iw * 0.055 * scale), pad = size * 0.9;
      const meas = canvasOf(1, 1).getContext('2d')!;
      const lines = wrap((t, s) => { meas.font = `600 ${s}px ${PLAIN}`; return meas.measureText(t).width; }, top || ' ', size, iw - pad * 2);
      const bar = Math.round(lines.length * size * 1.3 + pad * 1.6);
      const c = canvasOf(iw, ih + bar), g = c.getContext('2d')!;
      g.fillStyle = '#fff'; g.fillRect(0, 0, iw, bar); g.drawImage(img, 0, bar);
      g.fillStyle = '#111'; g.font = `600 ${size}px ${PLAIN}`; g.textBaseline = 'top';
      lines.forEach((l, i) => g.fillText(l, pad, pad * 0.8 + i * size * 1.3));
      return c;
    }
    if (style === 'demotivational') {
      const m = Math.round(iw * 0.1), c = canvasOf(iw + m * 2, ih + m * 2 + iw * 0.3), g = c.getContext('2d')!;
      g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, iw * 0.004);
      g.strokeRect(m - g.lineWidth * 2, m - g.lineWidth * 2, iw + g.lineWidth * 4, ih + g.lineWidth * 4);
      g.drawImage(img, m, m);
      drawText(g, top, { x: m, y: m + ih + iw * 0.04, w: iw, h: iw * 0.13 * scale }, { font: '"Times New Roman", Georgia, serif', upper: true, color: '#fff', maxSize: iw * 0.11 });
      drawText(g, bottom, { x: m, y: m + ih + iw * 0.18, w: iw, h: iw * 0.08 }, { font: PLAIN, color: '#ddd', maxSize: iw * 0.04 });
      return c;
    }
    const c = canvasOf(iw, ih), g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    const st: TextStyle = { font: DISPLAY, upper: true, color, stroke: color === '#000000' ? '#ffffff' : '#000000', strokeWidth: 0.14, maxSize: Math.min(iw, ih) * 0.14 * scale };
    drawText(g, top, { x: iw * 0.04, y: ih * 0.03, w: iw * 0.92, h: ih * 0.25 * scale }, { ...st, valign: 'top' });
    drawText(g, bottom, { x: iw * 0.04, y: ih * (0.97 - 0.25 * scale), w: iw * 0.92, h: ih * 0.25 * scale }, { ...st, valign: 'bottom' });
    return c;
  }, [img, style, top, bottom, color, scale, tick]);

  async function take(f: File) {
    setErr('');
    try { setImg(await loadBitmap(f, 1600)); setName(`${stem(f.name)}-meme`); } catch (e) { setErr((e as Error).message); }
  }
  function blank(bg: string) { const c = canvasOf(1200, 900); const g = c.getContext('2d')!; g.fillStyle = bg; g.fillRect(0, 0, 1200, 900); setImg(c); }

  return (
    <div class="grid gap-4">
      {!img ? <>
        <FilePicker accept={IMG} onFiles={(f) => take(f[0])} label="Drop a picture or screenshot here, or click to choose" />
        <p class="text-sm text-zinc-500">No picture? <button type="button" class="underline" onClick={() => blank('#ffffff')}>Start with white</button> or <button type="button" class="underline" onClick={() => blank('#000000')}>black</button>.</p>
      </> : <button type="button" class={`${btn} w-fit`} onClick={() => setImg(null)}>Choose another picture</button>}
      {err && <ErrorNote>{err}</ErrorNote>}
      <div class="grid gap-3 sm:grid-cols-2">
        <Text label={style === 'modern' ? 'Caption above the picture' : style === 'demotivational' ? 'Title' : 'Top text'} value={top} set={setTop} rows={2} placeholder={style === 'modern' ? 'me explaining why I need one more monitor' : 'WHEN THE CODE WORKS'} />
        {style !== 'modern' && <Text label={style === 'demotivational' ? 'Line under the title' : 'Bottom text'} value={bottom} set={setBottom} rows={2} placeholder="ON THE FIRST TRY" />}
      </div>
      <div class="flex flex-wrap items-end gap-4">
        <Select label="Meme style" value={style} set={setStyle} opts={[['classic', 'Classic (top and bottom text)'], ['modern', 'Modern (caption above)'], ['demotivational', 'Demotivational poster']]} />
        {style === 'classic' && <Swatches label="Text colour" value={color} set={setColor} list={['#ffffff', '#000000', '#facc15', '#ef4444']} />}
        <Range label="Text size" value={scale} set={setScale} min={0.5} max={1.5} step={0.05} show={`${Math.round(scale * 100)}%`} />
      </div>
      {out && <><Canvas canvas={out} alt="Meme preview" /><Saves canvas={out} name={name} /></>}
    </div>
  );
}

// ---------- thumbnail ----------

const SIZES: [string, string, number, number][] = [
  ['yt', 'YouTube thumbnail (1280×720)', 1280, 720],
  ['short', 'Shorts, Reels, TikTok cover (1080×1920)', 1080, 1920],
  ['ig', 'Instagram post square (1080×1080)', 1080, 1080],
  ['ig45', 'Instagram portrait (1080×1350)', 1080, 1350],
  ['fb', 'Facebook and link preview (1200×630)', 1200, 630],
  ['x', 'X (Twitter) post (1600×900)', 1600, 900],
  ['pin', 'Pinterest pin (1000×1500)', 1000, 1500],
  ['li', 'LinkedIn post (1200×627)', 1200, 627],
  ['tw', 'Twitch offline banner (1920×1080)', 1920, 1080],
];
const BGS = ['linear-gradient(135deg,#ef4444,#f59e0b)', 'linear-gradient(135deg,#2563eb,#7c3aed)', 'linear-gradient(135deg,#16a34a,#0ea5e9)', 'linear-gradient(135deg,#111827,#374151)', 'linear-gradient(135deg,#ec4899,#8b5cf6)', '#facc15', '#ffffff', '#111827'];
const STICKERS = ['', '😱', '🔥', '🤯', '✅', '❌', '💰', '👉', '👈', '⚠️', '❤️', '😂', '🚀', '⭐'];

function fillBg(g: CanvasRenderingContext2D, w: number, h: number, bg: string) {
  const m = bg.match(/linear-gradient\(135deg,(#[0-9a-f]+),(#[0-9a-f]+)\)/i);
  if (m) { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, m[1]); gr.addColorStop(1, m[2]); g.fillStyle = gr; } else g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
}

function Thumbnail({ params }: P) {
  const [size, setSize] = useState(String(params.size ?? 'yt'));
  const [bgImg, setBgImg] = useState<HTMLCanvasElement | null>(null);
  const [bg, setBg] = useState(BGS[0]);
  const [dim, setDim] = useState(0.25);
  const [cut, setCut] = useState<HTMLCanvasElement | null>(null);
  const [side, setSide] = useState('right');
  const [subjectSize, setSubjectSize] = useState(0.95);
  const [ring, setRing] = useState(true);
  const [text, setText] = useState('THIS CHANGED\nEVERYTHING');
  const [color, setColor] = useState('#ffffff');
  const [accent, setAccent] = useState('#facc15');
  const [sticker, setSticker] = useState('');
  const [status, setStatus] = useState<Status>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [tick, setTick] = useState(0);
  useEffect(() => { void loadFont().then(() => setTick((n) => n + 1)); }, []);
  const [, , W, H] = SIZES.find((s) => s[0] === size) ?? SIZES[0];

  async function addSubject(f: File) {
    setErr(''); setBusy(true);
    try {
      const src = await loadBitmap(f, 1600);
      const { blobs } = await runTask({ task: 'remove-bg', image: await toBlob(src) }, setStatus);
      const c = await loadBitmap(blobs[0], 1600);
      // Trim empty space so the subject sits on the bottom edge.
      const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
      for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 <= x0) throw new Error('No person or object was found in that photo. Try a clearer photo.');
      const t = canvasOf(x1 - x0 + 2, y1 - y0 + 2);
      t.getContext('2d')!.drawImage(c, -x0, -y0);
      setCut(t);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); setStatus(null); }
  }

  const out = useMemo(() => {
    const c = canvasOf(W, H), g = c.getContext('2d')!;
    if (bgImg) {
      const s = Math.max(W / bgImg.width, H / bgImg.height);
      g.drawImage(bgImg, (W - bgImg.width * s) / 2, (H - bgImg.height * s) / 2, bgImg.width * s, bgImg.height * s);
    } else fillBg(g, W, H, bg);
    if (dim > 0) { g.fillStyle = `rgba(0,0,0,${dim})`; g.fillRect(0, 0, W, H); }
    const portrait = H > W;
    let textBox = { x: W * 0.05, y: H * 0.08, w: W * 0.9, h: H * 0.84 };
    if (cut) {
      const sub = ring ? outlined(cut, Math.max(4, cut.width * 0.012)) : cut;
      const sh = (portrait ? H * 0.55 : H) * subjectSize, sw = (sub.width / sub.height) * sh;
      const x = side === 'left' ? W * 0.02 : side === 'center' ? (W - sw) / 2 : W - sw - W * 0.02;
      g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = H * 0.03;
      g.drawImage(sub, x, H - sh, sw, sh); g.restore();
      if (portrait) textBox = { x: W * 0.06, y: H * 0.06, w: W * 0.88, h: H * 0.36 };
      else if (side === 'right') textBox = { x: W * 0.04, y: H * 0.08, w: Math.max(W * 0.4, x - W * 0.06), h: H * 0.84 };
      else if (side === 'left') textBox = { x: x + sw + W * 0.02, y: H * 0.08, w: Math.max(W * 0.4, W - x - sw - W * 0.06), h: H * 0.84 };
      else textBox = { x: W * 0.05, y: H * 0.04, w: W * 0.9, h: H * 0.34 };
    }
    const fs = drawText(g, text, textBox, { font: DISPLAY, upper: true, color, accent, stroke: '#000000', strokeWidth: 0.09, shadow: true, align: cut && !portrait && side !== 'center' ? (side === 'right' ? 'left' : 'right') : 'center', maxSize: Math.min(W, H) * 0.3, lineHeight: 1.02 });
    if (sticker) {
      const s = Math.min(W, H) * 0.2;
      g.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      g.textBaseline = 'top';
      const sx = cut && side === 'right' ? W - s * 1.2 : cut && side === 'left' ? W * 0.03 : W - s * 1.25;
      g.fillText(sticker, sx, H * 0.04);
    }
    void fs;
    return c;
  }, [W, H, bgImg, bg, dim, cut, side, subjectSize, ring, text, color, accent, sticker, tick]);

  return (
    <div class="grid gap-4">
      <Canvas canvas={out} alt="Thumbnail preview" />
      <Saves canvas={out} name={`thumbnail-${W}x${H}`} />
      {busy && <StatusBar status={status} />}
      {err && <ErrorNote>{err}</ErrorNote>}
      <div class="grid gap-4 sm:grid-cols-2">
        <Select label="Size" value={size} set={setSize} opts={SIZES.map(([k, l]) => [k, l])} />
        <Text label="Headline (each new line alternates colour)" value={text} set={setText} rows={3} />
        <div class="grid gap-2"><Label>Background picture</Label>
          {bgImg ? <button type="button" class={`${btn} w-fit`} onClick={() => setBgImg(null)}>Remove background picture</button>
            : <FilePicker accept={IMG} onFiles={async (f) => setBgImg(await loadBitmap(f[0], 2400))} label="Optional: drop a background picture" />}
        </div>
        <div class="grid gap-2"><Label>Your face or product (the AI cuts it out)</Label>
          {cut ? <button type="button" class={`${btn} w-fit`} onClick={() => setCut(null)}>Remove cut-out</button>
            : <FilePicker accept={IMG} onFiles={(f) => addSubject(f[0])} label="Optional: drop a photo of you or your product" />}
          <p class="text-xs text-zinc-500">The first cut-out downloads a background-removal model (about 45 MB) once.</p>
        </div>
        {!bgImg && <Swatches label="Background colour" value={bg} set={setBg} list={BGS} />}
        <Range label="Darken background" value={dim} set={setDim} min={0} max={0.7} step={0.05} show={`${Math.round(dim * 100)}%`} />
        <Swatches label="Text colour" value={color} set={setColor} list={WHITE_BLACK} />
        <Swatches label="Second line colour" value={accent} set={setAccent} list={WHITE_BLACK} />
        {cut && <>
          <Select label="Cut-out position" value={side} set={setSide} opts={[['right', 'Right'], ['left', 'Left'], ['center', 'Centre']]} />
          <Range label="Cut-out size" value={subjectSize} set={setSubjectSize} min={0.5} max={1.2} step={0.05} show={`${Math.round(subjectSize * 100)}%`} />
          <label class="flex items-center gap-2 text-sm"><input type="checkbox" checked={ring} onChange={(e) => setRing((e.target as HTMLInputElement).checked)} /> White outline around the cut-out</label>
        </>}
        <div class="grid gap-1"><Label>Sticker</Label>
          <div class="flex flex-wrap gap-1">{STICKERS.map((s) => <button key={s || 'none'} type="button" class={`${sticker === s ? btnPrimary : btn} text-lg`} onClick={() => setSticker(s)}>{s || 'None'}</button>)}</div>
        </div>
      </div>
    </div>
  );
}

// ---------- video tools: reels resizer, text on video, auto captions ----------

const RATIOS: [string, string][] = [['9:16', '9:16 Reels, Shorts, TikTok'], ['1:1', '1:1 Square post'], ['4:5', '4:5 Instagram portrait'], ['16:9', '16:9 YouTube landscape']];

function useVideo() {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [dur, setDur] = useState(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const vid = useRef<HTMLVideoElement | null>(null);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  function take(f: File) {
    setFile(f);
    const u = URL.createObjectURL(f);
    setUrl(u);
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = u;
    v.onloadedmetadata = () => { setDur(v.duration); setSize({ w: v.videoWidth, h: v.videoHeight }); v.currentTime = Math.min(1, v.duration / 3); };
    vid.current = v;
  }
  return { file, url, dur, size, vid, take, clear: () => { setFile(null); setUrl(''); setDur(0); } };
}

/** Draws one frame of the video through the same pipeline as the export, so the preview matches. */
function FramePreview({ v, size, o, at }: { v: ReturnType<typeof useVideo>; size: { width: number; height: number }; o: VideoOptions; at: number }) {
  const [canvas] = useState(() => canvasOf(2, 2));
  const [tick, setTick] = useState(0);
  const el = v.vid.current;
  useEffect(() => {
    if (!el) return;
    const on = () => setTick((n) => n + 1);
    el.addEventListener('seeked', on); el.addEventListener('loadeddata', on);
    return () => { el.removeEventListener('seeked', on); el.removeEventListener('loadeddata', on); };
  }, [el]);
  useEffect(() => { if (el && el.readyState >= 1 && Math.abs(el.currentTime - at) > 0.05) el.currentTime = at; }, [el, at]);
  useEffect(() => {
    if (!el || el.readyState < 2 || !v.size.w) return;
    const s = Math.min(1, 640 / Math.max(size.width, size.height));
    canvas.width = Math.round(size.width * s); canvas.height = Math.round(size.height * s);
    const g = canvas.getContext('2d')!;
    const scratch = canvasOf(Math.max(8, canvas.width / 6), Math.max(8, canvas.height / 6));
    compose(g, (c, x, y, w, h) => c.drawImage(el, x, y, w, h), v.size.w, v.size.h, canvas.width, canvas.height, o, scratch, el.currentTime);
  }, [tick, size.width, size.height, o, v.size.w]);
  return <Canvas canvas={canvas} alt="Preview of one frame" />;
}

function VideoMaker({ params }: P) {
  const op = String(params.op);
  const v = useVideo();
  const [ratio, setRatio] = useState(String(params.ratio ?? '9:16'));
  const [fill, setFill] = useState<'blur' | 'cover' | 'contain'>((params.fit as 'blur') ?? 'blur');
  const [bgColor, setBgColor] = useState('#000000');
  const [res, setRes] = useState('1920');
  const [text, setText] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [style, setStyle] = useState(String(params.style ?? 'pop'));
  const [pos, setPos] = useState<Pos>(op === 'textvideo' ? 'top' : 'bottom');
  const [scale, setScale] = useState(1);
  const [words, setWords] = useState(3);
  const [segs, setSegs] = useState<Seg[]>([]);
  const [capText, setCapText] = useState('');
  const [lang, setLang] = useState('');
  const [model, setModel] = useState<'base' | 'small'>('base');
  const [at, setAt] = useState(1);
  const [progress, setProgress] = useState<number | null>(null);
  const [phase, setPhase] = useState('');
  const [err, setErr] = useState('');
  const [out, setOut] = useState<{ blob: Blob; url: string } | null>(null);
  const job = useRef<Job<Blob> | null>(null);
  const [fontTick, setFontTick] = useState(0);
  useEffect(() => { void loadFont().then(() => setFontTick((n) => n + 1)); }, []);
  useEffect(() => () => { if (out) URL.revokeObjectURL(out.url); }, [out]);
  useEffect(() => { setCapText(captionsToText(chunkCaptions(segs, words))); }, [segs, words]);
  useEffect(() => { if (v.dur) setAt(Math.min(1, v.dur / 3)); }, [v.dur]);

  const caps = useMemo(() => textToCaptions(capText), [capText]);
  const outSize = useMemo(() => {
    if (op === 'reels') return frameSize(ratio, Number(res));
    const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);
    return { width: even(v.size.w || 2), height: even(v.size.h || 2) };
  }, [op, ratio, res, v.size.w, v.size.h]);
  const overlay = useMemo<Overlay | undefined>(() => {
    if (op === 'textvideo') {
      const a = Number(from) || 0, b = Number(to) || Infinity;
      return textOverlay((t) => (t >= a && t < b ? text : undefined), style, pos, scale);
    }
    if (op === 'autocaption') return textOverlay((t) => captionAt(caps, t)?.text, style, pos, scale);
    return undefined;
  }, [op, text, from, to, style, pos, scale, caps, fontTick]);
  const opts = useMemo<VideoOptions>(() => ({ ...(op === 'reels' ? { fit: fill, background: bgColor } : { fit: 'contain' as const }), overlay }), [op, fill, bgColor, overlay]);

  async function transcribe() {
    if (!v.file) return;
    setErr(''); setSegs([]); setPhase('Reading the sound…'); setProgress(null);
    try {
      const a = await import('../audio/run');
      const { toMono } = await import('../audio/dsp');
      const p = await a.resample(toMono(await a.decode(v.file)), 16000);
      if (p.ch[0].length < 1600) throw new Error('The video has less than a second of sound.');
      const { run } = await import('../speech/Ui');
      const all: Seg[] = [];
      setPhase('Starting the speech model…');
      await run({ type: 'stt', audio: p.ch[0], model, language: lang || null, task: 'transcribe' }, (e) => {
        if (e.type === 'download') { setPhase('Downloading the speech model (first time only)…'); setProgress(e.total ? e.loaded / e.total : null); }
        else if (e.type === 'progress') { setPhase('Listening…'); setProgress(e.total ? e.done / e.total : null); }
        else if (e.type === 'segments') { all.push(...e.segs); setSegs([...all]); }
      });
      if (!all.length) throw new Error('No speech was found. Check that the video has spoken words and the right language is chosen.');
    } catch (e) {
      setErr((e as Error).message.includes('no audio') ? 'This video has no sound track to caption.' : (e as Error).message);
    } finally { setPhase(''); setProgress(null); }
  }

  async function render() {
    if (!v.file) return;
    setErr(''); setOut(null); setPhase(op === 'reels' ? 'Resizing your video…' : 'Adding text to your video…'); setProgress(0);
    try {
      const { renderVideo } = await import('./render');
      const j = renderVideo(v.file, { ...opts, ...outSize, quality: 'high' }, setProgress);
      job.current = j;
      const blob = await j.promise;
      setOut({ blob, url: URL.createObjectURL(blob) });
    } catch (e) { if ((e as Error).message !== 'Canceled.') setErr((e as Error).message); } finally { setPhase(''); setProgress(null); job.current = null; }
  }

  const busy = !!phase;
  const suffix = op === 'reels' ? `-${ratio.replace(':', 'x')}` : op === 'autocaption' ? '-captioned' : '-text';
  const needsVideoCodecs = typeof window !== 'undefined' && !('VideoEncoder' in window);
  return (
    <div class="grid gap-4">
      {needsVideoCodecs && <ErrorNote>This browser cannot make videos. Use Chrome, Edge or Safari 17+ on a computer or phone.</ErrorNote>}
      {!v.file ? <FilePicker accept={VID} onFiles={(f) => { setOut(null); setSegs([]); v.take(f[0]); }} label="Drop a video here or click to choose" />
        : <div class="flex flex-wrap items-center gap-2 text-sm"><span class="font-medium truncate max-w-[40ch]">{v.file.name}</span>
            <button type="button" class={btn} disabled={busy} onClick={() => { v.clear(); setOut(null); setSegs([]); }}>Choose another video</button></div>}

      {v.file && <>
        <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start">
          <div class="grid gap-2">
            <FramePreview v={v} size={outSize} o={opts} at={at} />
            {v.dur > 0 && <Range label="Preview at" value={Math.round(at * 10) / 10} set={setAt} min={0} max={Math.max(0.1, v.dur - 0.1)} step={0.1} show={`${at.toFixed(1)} s`} />}
          </div>
          <div class="grid gap-3 content-start">
            {op === 'reels' && <>
              <Select label="Shape" value={ratio} set={setRatio} opts={RATIOS} />
              <Select label="Fill the frame with" value={fill} set={(x) => setFill(x as 'blur')} opts={[['blur', 'Blurred copy of the video'], ['cover', 'Zoom in and crop the edges'], ['contain', 'A plain colour']]} />
              {fill === 'contain' && <Swatches label="Colour" value={bgColor} set={setBgColor} list={['#000000', '#ffffff', '#16a34a', '#111827', '#f472b6']} />}
              <Select label="Quality" value={res} set={setRes} opts={[['1920', 'Full HD (1080p)'], ['1280', 'HD (720p, smaller file)']]} />
            </>}
            {op === 'textvideo' && <>
              <Text label="Text" value={text} set={setText} rows={2} placeholder="Wait for it… 😂" />
              <div class="flex flex-wrap gap-3">
                <label class="grid gap-1 w-28"><Label>From (seconds)</Label><input class={input} inputMode="decimal" placeholder="start" value={from} onInput={(e) => setFrom((e.target as HTMLInputElement).value)} /></label>
                <label class="grid gap-1 w-28"><Label>To (seconds)</Label><input class={input} inputMode="decimal" placeholder="end" value={to} onInput={(e) => setTo((e.target as HTMLInputElement).value)} /></label>
              </div>
            </>}
            {op === 'autocaption' && <>
              <div class="flex flex-wrap items-end gap-3">
                <Select label="Spoken language" value={lang} set={setLang} opts={[['', 'Detect automatically'], ['en', 'English'], ['hi', 'Hindi'], ['ur', 'Urdu'], ['es', 'Spanish'], ['fr', 'French'], ['de', 'German'], ['pt', 'Portuguese'], ['ar', 'Arabic'], ['id', 'Indonesian'], ['tr', 'Turkish'], ['ru', 'Russian'], ['ja', 'Japanese'], ['ko', 'Korean'], ['it', 'Italian']]} />
                <Select label="Accuracy" value={model} set={(x) => setModel(x as 'base')} opts={[['base', 'Fast (80 MB once)'], ['small', 'Accurate (250 MB once)']]} />
                <button type="button" class={segs.length ? btn : btnPrimary} disabled={busy} onClick={transcribe}>{segs.length ? 'Listen again' : '1. Make captions'}</button>
              </div>
              {segs.length > 0 && <>
                <Range label="Words per caption" value={words} set={setWords} min={1} max={8} />
                <Text label="Edit captions (time | words)" value={capText} set={setCapText} rows={8} />
                <div class="flex flex-wrap gap-2">
                  <button type="button" class={btn} onClick={async () => { const { toSrt } = await import('../speech/plan'); download(toSrt(caps), `${stem(v.file!.name)}.srt`); }}>Download .srt</button>
                </div>
              </>}
            </>}
            {op !== 'reels' && <div class="flex flex-wrap gap-3">
              <Select label="Style" value={style} set={setStyle} opts={STYLE_OPTS} />
              <Select label="Position" value={pos} set={(x) => setPos(x as Pos)} opts={POS_OPTS} />
              <Range label="Size" value={scale} set={setScale} min={0.5} max={1.8} step={0.05} show={`${Math.round(scale * 100)}%`} />
            </div>}
            <div class="flex flex-wrap gap-2">
              <button type="button" class={btnPrimary} disabled={busy || (op === 'autocaption' && !caps.length) || (op === 'textvideo' && !text.trim())} onClick={render}>
                {op === 'reels' ? `Make ${ratio} video` : op === 'autocaption' ? '2. Burn captions into video' : 'Add text to video'}
              </button>
              {job.current && <button type="button" class={btn} onClick={() => job.current?.cancel()}>Cancel</button>}
            </div>
            <p class="text-xs text-zinc-500">Output: MP4, {outSize.width}×{outSize.height}. Sound is kept. Rendering takes about as long as the video plays, often less.</p>
          </div>
        </div>
      </>}
      {phase && <Progress value={progress} label={phase} />}
      {err && <ErrorNote>{err}</ErrorNote>}
      {out && v.file && (
        <section class="grid gap-3 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
          <p class="font-semibold">Done: {(out.blob.size / 1e6).toFixed(1)} MB MP4</p>
          <video src={out.url} controls playsInline class="max-h-[480px] w-auto max-w-full rounded-lg bg-black" />
          <div><button type="button" class={btnPrimary} onClick={() => saveBlob(out.blob, `${stem(v.file!.name)}${suffix}.mp4`)}>Download MP4</button></div>
        </section>
      )}
    </div>
  );
}

// ---------- GIF with caption ----------

function GifMaker({ params }: P) {
  const v = useVideo();
  const [start, setStart] = useState(0);
  const [len, setLen] = useState(3);
  const [fps, setFps] = useState(12);
  const [width, setWidth] = useState(480);
  const [top, setTop] = useState('');
  const [bottom, setBottom] = useState(String(params.sample ?? ''));
  const [style, setStyle] = useState('pop');
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [out, setOut] = useState<{ blob: Blob; url: string } | null>(null);
  useEffect(() => () => { if (out) URL.revokeObjectURL(out.url); }, [out]);

  const overlay = useMemo<Overlay>(() => (g, _t, w, h) => {
    const st = { ...STYLES[style].st, maxSize: Math.min(w, h) * 0.16 };
    drawText(g, top, { x: w * 0.04, y: h * 0.03, w: w * 0.92, h: h * 0.26 }, { ...st, valign: 'top' });
    drawText(g, bottom, { x: w * 0.04, y: h * 0.71, w: w * 0.92, h: h * 0.26 }, { ...st, valign: 'bottom' });
  }, [top, bottom, style]);
  const opts = useMemo<VideoOptions>(() => ({ fit: 'contain', overlay }), [overlay]);
  const size = useMemo(() => ({ width: width, height: v.size.w ? Math.round((width * v.size.h) / v.size.w) : width }), [width, v.size.w, v.size.h]);

  async function go() {
    if (!v.file) return;
    setErr(''); setOut(null); setBusy(true); setProgress(0);
    try {
      await loadFont();
      const { renderGif } = await import('./render');
      const blob = await renderGif(v.file, { start, end: Math.min(v.dur || Infinity, start + len), fps, width, overlay }, setProgress).promise;
      setOut({ blob, url: URL.createObjectURL(blob) });
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); setProgress(null); }
  }

  return (
    <div class="grid gap-4">
      {!v.file ? <FilePicker accept={VID} onFiles={(f) => { setOut(null); v.take(f[0]); }} label="Drop a video here or click to choose" />
        : <div class="flex flex-wrap items-center gap-2 text-sm"><span class="font-medium truncate max-w-[40ch]">{v.file.name}</span>
            <button type="button" class={btn} disabled={busy} onClick={() => { v.clear(); setOut(null); }}>Choose another video</button></div>}
      {v.file && (
        <div class="grid gap-4 lg:grid-cols-2 items-start">
          <FramePreview v={v} size={size} o={opts} at={start} />
          <div class="grid gap-3 content-start">
            <Text label="Top text" value={top} set={setTop} placeholder="ME AT 3 AM" />
            <Text label="Bottom text" value={bottom} set={setBottom} placeholder="ONE MORE EPISODE" />
            <Select label="Style" value={style} set={setStyle} opts={STYLE_OPTS} />
            <Range label="Start" value={start} set={setStart} min={0} max={Math.max(0, (v.dur || 1) - 0.5)} step={0.1} show={`${start.toFixed(1)} s`} />
            <Range label="Length" value={len} set={setLen} min={0.5} max={15} step={0.5} show={`${len} s`} />
            <div class="flex flex-wrap gap-3">
              <Select label="Width" value={String(width)} set={(x) => setWidth(Number(x))} opts={[['320', '320 px (small)'], ['480', '480 px'], ['640', '640 px'], ['800', '800 px (large)']]} />
              <Select label="Smoothness" value={String(fps)} set={(x) => setFps(Number(x))} opts={[['8', '8 fps'], ['12', '12 fps'], ['15', '15 fps'], ['20', '20 fps']]} />
            </div>
            <div><button type="button" class={btnPrimary} disabled={busy} onClick={go}>{busy ? 'Making GIF…' : 'Make GIF'}</button></div>
          </div>
        </div>
      )}
      {busy && <Progress value={progress} label="Making your GIF…" />}
      {err && <ErrorNote>{err}</ErrorNote>}
      {out && v.file && (
        <section class="grid gap-3 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
          <p class="font-semibold">Done: {(out.blob.size / 1e6).toFixed(1)} MB GIF</p>
          <img src={out.url} alt="Your GIF" class="max-h-[420px] w-auto max-w-full rounded-lg" />
          <div><button type="button" class={btnPrimary} onClick={() => saveBlob(out.blob, `${stem(v.file!.name)}.gif`)}>Download GIF</button></div>
        </section>
      )}
    </div>
  );
}

// ---------- hashtags ----------

function CopyLabel({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" class={btnPrimary} onClick={async () => { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1200); }}>{done ? 'Copied ✓' : label}</button>;
}

const PLATFORM_OPTS = Object.entries(PLATFORMS).map(([k, p]) => [k, p.name] as [string, string]);

function Hashtags({ params }: P) {
  const [text, setText] = useState('');
  const [platform, setPlatform] = useState(String(params.platform ?? 'instagram'));
  const [picked, setPicked] = useState<string[]>(params.niche ? [String(params.niche)] : []);
  const [touched, setTouched] = useState(!!params.niche);
  const [count, setCount] = useState(PLATFORMS[String(params.platform ?? 'instagram')].best);
  const p = PLATFORMS[platform];
  useEffect(() => setCount(p.best), [platform]);
  const auto = useMemo(() => detectNiches(text), [text]);
  const niches = touched ? picked : auto.slice(0, 2);
  const tags = useMemo(() => (text.trim() || niches.length ? hashtags(text, niches, count) : []), [text, niches.join(), count]);
  const block = tags.join(' ');
  const toggle = (n: string) => { setTouched(true); setPicked((l) => { const cur = touched ? l : auto.slice(0, 2); return cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]; }); };

  return (
    <div class="grid gap-4">
      <Text label="What is your post about? Paste your caption or a few words" value={text} set={setText} rows={4} placeholder="Leg day at the gym, new squat PR and a protein smoothie after" />
      <div class="flex flex-wrap items-end gap-4">
        <Select label="Platform" value={platform} set={setPlatform} opts={PLATFORM_OPTS} />
        <Range label="How many" value={count} set={setCount} min={1} max={p.max} show={`${count} (best: ${p.best}, max ${p.max})`} />
      </div>
      <div class="grid gap-1"><Label>Topics (picked for you from your text; click to change)</Label>
        <div class="flex flex-wrap gap-1.5">{Object.keys(NICHES).map((n) => <button key={n} type="button" class={niches.includes(n) ? btnPrimary : btn} onClick={() => toggle(n)}>{n}</button>)}</div>
      </div>
      {tags.length > 0 && (
        <section class="grid gap-3 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
          <p class="font-semibold">{tags.length} hashtags for {p.name}</p>
          <p class="text-[15px] leading-relaxed break-words text-kiwi-800 dark:text-kiwi-200">{block}</p>
          <div class="flex flex-wrap gap-2">
            <CopyLabel text={block} label="Copy hashtags" />
            {text.trim() && <CopyLabel text={`${text.trim()}\n\n${block}`} label="Copy caption + hashtags" />}
          </div>
          <p class="text-xs text-zinc-500">Tip: mix 2–3 big tags with specific ones about this exact post. Specific tags bring people who actually care.</p>
        </section>
      )}
    </div>
  );
}

function TagCheck({ params }: P) {
  const [text, setText] = useState('');
  const [platform, setPlatform] = useState(String(params.platform ?? 'instagram'));
  const p = PLATFORMS[platform];
  const r = useMemo(() => checkTags(text), [text]);
  const over = r.unique > p.max, long = r.chars > p.chars;
  const Row = ({ ok, children }: { ok: boolean; children: preact.ComponentChildren }) => <li class={ok ? 'text-kiwi-700 dark:text-kiwi-300' : 'text-red-600'}>{ok ? '✓' : '✗'} {children}</li>;
  return (
    <div class="grid gap-4">
      <Select label="Platform" value={platform} set={setPlatform} opts={PLATFORM_OPTS} />
      <Text label="Paste your caption with hashtags" value={text} set={setText} rows={7} placeholder="Sunday reset ☕ #sundayvibes #coffee #slowliving" />
      {text && (
        <ul class="grid gap-1 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <Row ok={!long}>{r.chars.toLocaleString()} of {p.chars.toLocaleString()} characters</Row>
          <Row ok={!over}>{r.unique} hashtags ({p.name} allows {p.max}, works best with about {p.best})</Row>
          <Row ok={!r.repeats.length}>{r.repeats.length ? `Repeated: ${r.repeats.join(' ')}` : 'No repeated hashtags'}</Row>
          <Row ok={!r.broken.length}>{r.broken.length ? `These will not link (spaces, symbols or only numbers): ${r.broken.join(' ')}` : 'Every hashtag will link'}</Row>
        </ul>
      )}
      {r.unique > 0 && <div class="flex flex-wrap gap-2"><CopyLabel text={[...new Set(r.tags.map((t) => t.toLowerCase()))].filter((t) => !r.broken.includes(t)).join(' ')} label="Copy clean hashtag list" /></div>}
    </div>
  );
}
