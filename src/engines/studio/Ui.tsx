import { useEffect, useMemo, useState } from 'preact/hooks';
import { zipSync } from 'fflate';
import type { EngineProps } from '../types';
import FilePicker from '../image/FilePicker';
import { saveBlob } from '../image/render';
import { btn, btnPrimary, ErrorNote, Label } from '../../components/ui';
import { useDragSort } from '../../lib/dragsort';
import { place } from '../creator/plan';
import { DISPLAY, PLAIN, canvasOf, drawText, loadBitmap, loadFont, toBlob, type TextStyle } from '../creator/render';
import { Canvas, Range, Saves, Select, Swatches, Text } from '../creator/widgets';
import { blurImg } from '../photo/fx';
import * as L from './looks';

type P = { params: Record<string, unknown> };
const IMG = 'image/*';
const stem = (n: string) => n.replace(/\.[^.]+$/, '') || 'kiwiface';
const COLORS = ['#ffffff', '#000000', '#f5f0e6', '#65a30d', '#facc15', '#ef4444', '#3b82f6', '#ec4899'];

export default function StudioTool({ params }: EngineProps) {
  useEffect(() => { void loadFont(); }, []);
  switch (params.op) {
    case 'look': return <Look params={params} />;
    case 'frame': return <Frame params={params} />;
    case 'text': return <TextOn params={params} />;
    case 'collage': return <Collage params={params} />;
    case 'split': return <Split params={params} />;
    case 'quote': return <Quote params={params} />;
    default: return <ErrorNote>Unknown tool.</ErrorNote>;
  }
}

/** One picture, loaded as a canvas (HEIC handled by FilePicker). */
function usePicture(max = 2400) {
  const [pic, setPic] = useState<HTMLCanvasElement | null>(null);
  const [name, setName] = useState('photo');
  const [err, setErr] = useState('');
  const take = async (f: File) => {
    setErr('');
    try { setPic(await loadBitmap(f, max)); setName(stem(f.name)); } catch (e) { setErr((e as Error).message); }
  };
  const picker = (label = 'Drop a photo here, or click to choose') => <FilePicker accept={IMG} onFiles={(f) => take(f[0])} label={label} />;
  return { pic, name, err, picker, reset: () => setPic(null) };
}

const toImg = (c: HTMLCanvasElement): L.Img => c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
function fromImg(img: L.Img): HTMLCanvasElement {
  const c = canvasOf(img.width, img.height);
  c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(img.data), img.width, img.height), 0, 0);
  return c;
}
const Layout = ({ side, children }: { side: preact.ComponentChildren; children: preact.ComponentChildren }) => (
  <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,300px)]"><div class="grid gap-3 min-w-0 content-start">{children}</div><div class="grid gap-3 content-start min-w-0">{side}</div></div>
);
const Again = ({ onClick, label = 'Use another photo' }: { onClick: () => void; label?: string }) => <button type="button" class={btn} onClick={onClick}>{label}</button>;

// ---------- looks and effects ----------

const EFFECTS: [string, string][] = [
  ...Object.entries(L.LOOKS).map(([k, v]) => [k, v.name] as [string, string]),
  ['duotone', 'Duotone'], ['glitch', 'Glitch'], ['vhs', 'VHS'], ['splash', 'Colour splash'], ['halftone', 'Halftone dots'],
  ['posterize', 'Posterize'], ['solarize', 'Solarize'], ['rgbsplit', 'RGB split'], ['glow', 'Dreamy glow'], ['vignette', 'Vignette'],
  ['grain', 'Film grain'], ['overlay', 'Colour overlay'], ['infrared', 'Infrared'], ['thermal', 'Thermal camera'],
];
const DUOS: [string, string][] = [['#1e1b4b', '#f472b6'], ['#0f172a', '#facc15'], ['#14532d', '#bef264'], ['#7f1d1d', '#fde68a'], ['#0c4a6e', '#67e8f9'], ['#312e81', '#fb923c']];

function Look({ params }: P) {
  const { pic, name, err, picker, reset } = usePicture(2000);
  const [fx, setFx] = useState(String(params.fx ?? 'vintage'));
  const [amt, setAmt] = useState(Number(params.amount ?? 100));
  const [c1, setC1] = useState(String(params.c1 ?? DUOS[0][0]));
  const [c2, setC2] = useState(String(params.c2 ?? DUOS[0][1]));
  const [hue, setHue] = useState(Number(params.hue ?? 0));
  const [n, setN] = useState(Number(params.n ?? (fx === 'posterize' ? 4 : fx === 'halftone' ? 12 : 1)));
  const [seed, setSeed] = useState(7);
  const out = useMemo(() => {
    if (!pic) return null;
    const src = toImg(pic), a = amt / 100, w = pic.width;
    if (fx === 'halftone') {
      const cell = Math.max(4, Math.round((w / 600) * n)), c = canvasOf(pic.width, pic.height), g = c.getContext('2d')!;
      g.fillStyle = c2; g.fillRect(0, 0, c.width, c.height); g.fillStyle = c1;
      for (const d of L.halftoneDots(src, cell)) { g.beginPath(); g.arc(d.x, d.y, d.r, 0, Math.PI * 2); g.fill(); }
      return c;
    }
    const res = fx in L.LOOKS ? L.grade(src, L.LOOKS[fx].grade, a)
      : fx === 'duotone' ? L.duotone(src, c1, c2)
      : fx === 'glitch' ? L.glitch(src, a * 1.5, seed)
      : fx === 'vhs' ? L.vhs(src, a)
      : fx === 'splash' ? L.colorSplash(src, hue, 15 + n * 2)
      : fx === 'posterize' ? L.posterize(src, n)
      : fx === 'solarize' ? L.solarize(src, 255 - amt * 1.27)
      : fx === 'rgbsplit' ? L.rgbSplit(src, (w / 400) * (amt / 10))
      : fx === 'glow' ? L.glow(src, blurImg(src as never, Math.max(4, Math.round(w / 60))) as never, a * 0.8)
      : fx === 'vignette' ? L.grade(src, { vignette: a })
      : fx === 'grain' ? L.grade(src, { grain: amt * 0.6 })
      : fx === 'overlay' ? overlay(src, c1, a)
      : fx === 'infrared' ? L.infrared(src)
      : fx === 'thermal' ? L.thermal(src)
      : src;
    return fromImg(res);
  }, [pic, fx, amt, c1, c2, hue, n, seed]);
  if (!pic) return <div class="grid gap-2">{picker()}{err && <ErrorNote>{err}</ErrorNote>}</div>;
  const uses = { amount: fx in L.LOOKS || ['glitch', 'vhs', 'solarize', 'rgbsplit', 'glow', 'vignette', 'grain', 'overlay'].includes(fx) };
  return (
    <Layout side={<>
      <Select label="Effect" value={fx} set={(v) => { setFx(v); if (v === 'posterize') setN(4); if (v === 'halftone') setN(12); if (v === 'splash') setN(8); }} opts={EFFECTS} />
      {uses.amount && <Range label="Strength" value={amt} set={setAmt} min={0} max={100} show={`${amt}%`} />}
      {fx === 'duotone' && <div class="flex flex-wrap gap-1.5">{DUOS.map(([a, b]) => <button key={a + b} type="button" aria-label={`${a} and ${b}`} class="size-8 rounded-full border-2 border-zinc-300 cursor-pointer" style={{ background: `linear-gradient(135deg, ${a} 50%, ${b} 50%)` }} onClick={() => { setC1(a); setC2(b); }} />)}</div>}
      {(fx === 'duotone' || fx === 'halftone') && <><Swatches label={fx === 'halftone' ? 'Dots' : 'Shadows'} value={c1} set={setC1} list={COLORS} /><Swatches label={fx === 'halftone' ? 'Paper' : 'Highlights'} value={c2} set={setC2} list={COLORS} /></>}
      {fx === 'overlay' && <Swatches label="Colour" value={c1} set={setC1} list={COLORS} />}
      {fx === 'splash' && <><label class="grid gap-1"><Label>Colour to keep</Label><input type="range" min={0} max={359} value={hue} onInput={(e) => setHue(Number((e.target as HTMLInputElement).value))} style={{ background: 'linear-gradient(90deg,red,yellow,lime,cyan,blue,magenta,red)', height: '10px', borderRadius: '6px' }} /></label><Range label="How wide a range" value={n} set={setN} min={2} max={30} /></>}
      {fx === 'posterize' && <Range label="Colour levels" value={n} set={setN} min={2} max={8} />}
      {fx === 'halftone' && <Range label="Dot size" value={n} set={setN} min={4} max={40} />}
      {fx === 'glitch' && <button type="button" class={btn} onClick={() => setSeed((s) => s + 1)}>Shuffle glitch</button>}
      <Saves canvas={out} name={`${name}-${fx}`} />
      <Again onClick={reset} />
    </>}>
      <Canvas canvas={out} alt={`Photo with ${fx} effect`} />
    </Layout>
  );
}
function overlay(img: L.Img, color: string, a: number): L.Img {
  const [r, g, b] = L.hex(color), o = L.copy(img), d = o.data, k = a * 0.5;
  for (let i = 0; i < d.length; i += 4) { d[i] += (r - d[i]) * k; d[i + 1] += (g - d[i + 1]) * k; d[i + 2] += (b - d[i + 2]) * k; }
  return o;
}

// ---------- frames, borders, shapes ----------

const RATIOS: [string, string][] = [['1:1', 'Square 1:1'], ['4:5', 'Portrait 4:5'], ['9:16', 'Story 9:16'], ['16:9', 'Wide 16:9'], ['3:2', 'Photo 3:2']];
const ratioOf = (r: string) => { const [a, b] = r.split(':').map(Number); return a / b; };

function Frame({ params }: P) {
  const { pic, name, err, picker, reset } = usePicture();
  const [mode, setMode] = useState(String(params.mode ?? 'border'));
  const [size, setSize] = useState(Number(params.size ?? 5));
  const [color, setColor] = useState(String(params.color ?? '#ffffff'));
  const [ratio, setRatio] = useState(String(params.ratio ?? '1:1'));
  const [fill, setFill] = useState(String(params.fill ?? 'blur'));
  const [caption, setCaption] = useState('');
  const [tick, setTick] = useState(0);
  useEffect(() => { void loadFont().then(() => setTick((t) => t + 1)); }, []);
  const out = useMemo(() => {
    if (!pic) return null;
    const w = pic.width, h = pic.height, m = Math.round((Math.min(w, h) * size) / 100);
    if (mode === 'border') {
      const c = canvasOf(w + m * 2, h + m * 2), g = c.getContext('2d')!;
      g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); g.drawImage(pic, m, m); return c;
    }
    if (mode === 'gallery') {
      const mat = Math.round(Math.min(w, h) * 0.12), line = Math.max(2, Math.round(Math.min(w, h) * 0.012)), outer = Math.round(m * 0.8) + line;
      const c = canvasOf(w + (mat + outer) * 2, h + (mat + outer) * 2), g = c.getContext('2d')!;
      g.fillStyle = color === '#ffffff' ? '#111' : color; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#fbfaf7'; g.fillRect(outer, outer, c.width - outer * 2, c.height - outer * 2);
      g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = line * 3; g.drawImage(pic, outer + mat, outer + mat); return c;
    }
    if (mode === 'polaroid') {
      const side = Math.min(w, h), pad = Math.round(side * 0.06), bottom = Math.round(side * 0.24);
      const c = canvasOf(side + pad * 2, side + pad + bottom), g = c.getContext('2d')!;
      g.fillStyle = color === '#000000' ? '#111' : '#fdfcf8'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(pic, (w - side) / 2, (h - side) / 2, side, side, pad, pad, side, side);
      if (caption) drawText(g, caption, { x: pad, y: pad + side + bottom * 0.12, w: side, h: bottom * 0.7 }, { font: '"Segoe Print","Bradley Hand","Comic Sans MS",cursive', color: color === '#000000' ? '#eee' : '#333', maxSize: bottom * 0.38 });
      return c;
    }
    if (mode === 'round' || mode === 'circle') {
      const side = Math.min(w, h), cw = mode === 'circle' ? side : w, ch = mode === 'circle' ? side : h;
      const c = canvasOf(cw, ch), g = c.getContext('2d')!;
      g.beginPath();
      if (mode === 'circle') g.arc(cw / 2, ch / 2, side / 2, 0, Math.PI * 2); else g.roundRect(0, 0, cw, ch, (Math.min(w, h) * size * 2) / 100);
      g.clip();
      g.drawImage(pic, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, cw, ch);
      if (mode === 'circle' && size > 0 && color) { g.lineWidth = (side * size) / 100; g.strokeStyle = color; g.beginPath(); g.arc(cw / 2, ch / 2, side / 2, 0, Math.PI * 2); g.stroke(); }
      return c;
    }
    if (mode === 'shadow') {
      const s = Math.round(Math.min(w, h) * (0.04 + size / 100)), c = canvasOf(w + s * 3, h + s * 3), g = c.getContext('2d')!;
      if (fill === 'color') { g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); }
      g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = s; g.shadowOffsetY = s * 0.35;
      g.beginPath(); g.roundRect(s * 1.5, s * 1.2, w, h, s * 0.3); g.fillStyle = '#fff'; g.fill();
      g.shadowColor = 'transparent'; g.save(); g.clip(); g.drawImage(pic, s * 1.5, s * 1.2); g.restore();
      return c;
    }
    // fit: whole photo on a canvas of another shape, no cropping
    const r = ratioOf(ratio), long = Math.max(w, h);
    const cw = r >= 1 ? long : Math.round(long * r), ch = r >= 1 ? Math.round(long / r) : long;
    const c = canvasOf(cw, ch), g = c.getContext('2d')!;
    if (fill === 'blur') {
      const cover = place(w, h, cw, ch, 'cover');
      g.filter = `blur(${Math.round(cw / 30)}px) brightness(.8)`; g.drawImage(pic, cover.x - cw * 0.05, cover.y - ch * 0.05, cover.w * 1.1, cover.h * 1.1); g.filter = 'none';
    } else { g.fillStyle = color; g.fillRect(0, 0, cw, ch); }
    const inner = place(w, h, cw * (1 - size / 50), ch * (1 - size / 50), 'contain');
    g.drawImage(pic, inner.x + (cw * size) / 100, inner.y + (ch * size) / 100, inner.w, inner.h);
    return c;
  }, [pic, mode, size, color, ratio, fill, caption, tick]);
  if (!pic) return <div class="grid gap-2">{picker()}{err && <ErrorNote>{err}</ErrorNote>}</div>;
  const png = mode === 'round' || mode === 'circle' || (mode === 'shadow' && fill !== 'color');
  return (
    <Layout side={<>
      <Select label="Style" value={mode} set={setMode} opts={[['border', 'Border'], ['gallery', 'Gallery frame'], ['polaroid', 'Polaroid'], ['round', 'Rounded corners'], ['circle', 'Circle'], ['shadow', 'Drop shadow'], ['fit', 'Fit without cropping']]} />
      {mode === 'fit' && <Select label="Shape" value={ratio} set={setRatio} opts={RATIOS} />}
      {(mode === 'fit' || mode === 'shadow') && <Select label="Background" value={fill} set={setFill} opts={mode === 'fit' ? [['blur', 'Blurred photo'], ['color', 'Colour']] : [['none', 'Transparent'], ['color', 'Colour']]} />}
      <Range label={mode === 'round' ? 'Corner size' : mode === 'circle' ? 'Ring width' : mode === 'fit' ? 'Margin' : mode === 'shadow' ? 'Shadow size' : 'Border width'} value={size} set={setSize} min={0} max={mode === 'fit' ? 15 : 25} show={`${size}%`} />
      {(['border', 'gallery', 'polaroid', 'circle'].includes(mode) || fill === 'color') && <Swatches label="Colour" value={color} set={setColor} list={COLORS} />}
      {mode === 'polaroid' && <Text label="Caption (optional)" value={caption} set={setCaption} placeholder="Summer 2026" />}
      {png ? <button type="button" class={btnPrimary} onClick={async () => out && saveBlob(await toBlob(out), `${name}-${mode}.png`)}>Download PNG</button> : <Saves canvas={out} name={`${name}-${mode}`} />}
      <Again onClick={reset} />
    </>}>
      <Canvas canvas={out} alt="Framed photo" />
    </Layout>
  );
}

// ---------- text, watermark, logo, date stamp ----------

const TSTYLES: Record<string, [string, TextStyle]> = {
  bold: ['Bold white, outline', { font: DISPLAY, color: '#fff', stroke: '#000', strokeWidth: 0.12, upper: true }],
  clean: ['Clean, shadow', { font: PLAIN, weight: '700', color: '#fff', shadow: true }],
  box: ['White box', { font: PLAIN, weight: '700', color: '#111', box: '#fff' }],
  dark: ['Dark box', { font: PLAIN, weight: '700', color: '#fff', box: 'rgba(0,0,0,.72)' }],
  kiwi: ['Kiwi green', { font: DISPLAY, color: '#d9f99d', stroke: '#14532d', strokeWidth: 0.14, upper: true }],
  serif: ['Elegant serif', { font: 'Georgia, "Times New Roman", serif', color: '#fff', shadow: true }],
};
const today = () => { const d = new Date(); return `'${String(d.getFullYear()).slice(2)} ${d.getMonth() + 1} ${d.getDate()}`; };

function TextOn({ params }: P) {
  const { pic, name, err, picker, reset } = usePicture();
  const mode = String(params.mode ?? 'text');
  const [text, setText] = useState(mode === 'date' ? today() : mode === 'watermark' ? '© Your Name' : '');
  const [style, setStyle] = useState(String(params.style ?? 'bold'));
  const [pos, setPos] = useState(String(params.pos ?? (mode === 'text' ? 'bottom' : mode === 'watermark' ? 'tile' : 'br')));
  const [size, setSize] = useState(mode === 'logo' ? 20 : mode === 'watermark' ? 5 : 100);
  const [opacity, setOpacity] = useState(mode === 'watermark' ? 35 : 100);
  const [color, setColor] = useState(mode === 'caption' ? '#ffffff' : '#ffffff');
  const [logo, setLogo] = useState<HTMLCanvasElement | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => { void loadFont().then(() => setTick((t) => t + 1)); }, []);
  const out = useMemo(() => {
    if (!pic) return null;
    const w = pic.width, h = pic.height, m = Math.round(Math.min(w, h) * 0.04);
    if (mode === 'caption') {
      const bar = Math.round(h * 0.16), c = canvasOf(w, h + bar), g = c.getContext('2d')!;
      g.drawImage(pic, 0, 0); g.fillStyle = color; g.fillRect(0, h, w, bar);
      drawText(g, text || ' ', { x: m, y: h + bar * 0.15, w: w - m * 2, h: bar * 0.7 }, { font: PLAIN, weight: '600', color: color === '#ffffff' ? '#111' : '#fff', maxSize: bar * 0.45 });
      return c;
    }
    const c = canvasOf(w, h), g = c.getContext('2d')!;
    g.drawImage(pic, 0, 0);
    g.globalAlpha = opacity / 100;
    const spot = (bw: number, bh: number) => {
      const x = pos.endsWith('l') ? m : pos.endsWith('r') ? w - bw - m : (w - bw) / 2;
      const y = pos.startsWith('t') ? m : pos.startsWith('b') ? h - bh - m : (h - bh) / 2;
      return { x, y };
    };
    if (mode === 'logo') {
      if (logo) {
        const lw = (w * size) / 100, lh = (lw * logo.height) / logo.width;
        if (pos === 'tile') for (let y = m; y < h; y += lh * 2.5) for (let x = m + ((y / (lh * 2.5)) % 2) * lw; x < w; x += lw * 2.5) g.drawImage(logo, x, y, lw, lh);
        else { const p = spot(lw, lh); g.drawImage(logo, p.x, p.y, lw, lh); }
      }
    } else if (mode === 'date') {
      const fs = Math.round(Math.min(w, h) * 0.055);
      g.font = `700 ${fs}px "Courier New", ui-monospace, monospace`; g.textBaseline = 'top';
      const tw = g.measureText(text).width, p = spot(tw, fs);
      g.shadowColor = '#ff6a00'; g.shadowBlur = fs * 0.5; g.fillStyle = '#ffb347'; g.fillText(text, p.x, p.y);
      g.shadowBlur = fs * 0.15; g.fillStyle = '#ffd08a'; g.fillText(text, p.x, p.y);
    } else if (mode === 'watermark') {
      const fs = Math.max(10, Math.round((Math.min(w, h) * size) / 100));
      g.font = `700 ${fs}px ${PLAIN}`; g.fillStyle = color; g.textBaseline = 'top';
      g.strokeStyle = color === '#000000' ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.35)'; g.lineWidth = Math.max(1, fs * 0.06);
      const tw = g.measureText(text).width;
      if (pos === 'tile') {
        g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 6);
        const span = Math.hypot(w, h);
        for (let y = -span / 2; y < span / 2; y += fs * 4) for (let x = -span / 2 + ((y / (fs * 4)) % 2) * tw * 0.7; x < span / 2; x += tw * 1.6) { g.strokeText(text, x, y); g.fillText(text, x, y); }
        g.restore();
      } else { const p = spot(tw, fs); g.strokeText(text, p.x, p.y); g.fillText(text, p.x, p.y); }
    } else {
      const band = h * 0.3 * (size / 100), y = pos === 'top' ? m : pos === 'middle' ? (h - band) / 2 : h - band - m;
      drawText(g, text || ' ', { x: m * 1.5, y, w: w - m * 3, h: band }, { ...TSTYLES[style][1], ...(style === 'bold' || style === 'clean' || style === 'serif' ? { color } : {}) });
    }
    g.globalAlpha = 1;
    return c;
  }, [pic, text, style, pos, size, opacity, color, logo, tick]);
  if (!pic) return <div class="grid gap-2">{picker()}{err && <ErrorNote>{err}</ErrorNote>}</div>;
  const corners: [string, string][] = [['tl', 'Top left'], ['tr', 'Top right'], ['bl', 'Bottom left'], ['br', 'Bottom right'], ['c', 'Centre']];
  return (
    <Layout side={<>
      {mode !== 'logo' && <Text label={mode === 'date' ? 'Date' : mode === 'watermark' ? 'Watermark text' : 'Text'} value={text} set={setText} rows={mode === 'text' || mode === 'caption' ? 3 : 1} placeholder="Type your text" />}
      {mode === 'logo' && (logo ? <button type="button" class={btn} onClick={() => setLogo(null)}>Change logo</button> : <FilePicker accept={IMG} onFiles={async (f) => setLogo(await loadBitmap(f[0], 1200))} label="Drop your logo (PNG with transparency works best)" />)}
      {mode === 'text' && <Select label="Style" value={style} set={setStyle} opts={Object.entries(TSTYLES).map(([k, v]) => [k, v[0]])} />}
      {mode === 'text' && <Select label="Position" value={pos} set={setPos} opts={[['top', 'Top'], ['middle', 'Middle'], ['bottom', 'Bottom']]} />}
      {(mode === 'watermark' || mode === 'logo') && <Select label="Position" value={pos} set={setPos} opts={[['tile', 'Repeat across the photo'], ...corners]} />}
      {mode === 'date' && <Select label="Position" value={pos} set={setPos} opts={corners} />}
      {mode !== 'date' && mode !== 'caption' && <Range label="Size" value={size} set={setSize} min={mode === 'text' ? 30 : 2} max={mode === 'text' ? 200 : mode === 'logo' ? 60 : 20} show={`${size}%`} />}
      {(mode === 'watermark' || mode === 'logo') && <Range label="Opacity" value={opacity} set={setOpacity} min={5} max={100} show={`${opacity}%`} />}
      {(mode === 'watermark' || mode === 'caption' || (mode === 'text' && ['bold', 'clean', 'serif'].includes(style))) && <Swatches label={mode === 'caption' ? 'Bar colour' : 'Colour'} value={color} set={setColor} list={COLORS} />}
      <Saves canvas={out} name={`${name}-${mode}`} />
      <Again onClick={reset} />
    </>}>
      <Canvas canvas={out} alt="Photo with text" />
    </Layout>
  );
}

// ---------- collage, stitch, before and after ----------

function Collage({ params }: P) {
  const mode = String(params.mode ?? 'grid');
  const [pics, setPics] = useState<{ c: HTMLCanvasElement; n: string }[]>([]);
  const [err, setErr] = useState('');
  const [gap, setGap] = useState(Number(params.gap ?? (mode === 'grid' ? 2 : 0)));
  const [bg, setBg] = useState('#ffffff');
  const [ratio, setRatio] = useState(String(params.ratio ?? '1:1'));
  const [cols, setCols] = useState(0);
  const [labels, setLabels] = useState(true);
  const [tick, setTick] = useState(0);
  const item = useDragSort<{ c: HTMLCanvasElement; n: string }>(setPics);
  useEffect(() => { void loadFont().then(() => setTick((t) => t + 1)); }, []);
  const add = async (files: File[]) => {
    setErr('');
    try { const list = await Promise.all(files.map(async (f) => ({ c: await loadBitmap(f, 2000), n: f.name }))); setPics((p) => [...p, ...list].slice(0, mode === 'beforeafter' ? 2 : 30)); }
    catch (e) { setErr((e as Error).message); }
  };
  const out = useMemo(() => {
    if (!pics.length) return null;
    if (mode === 'vertical' || mode === 'horizontal') {
      const v = mode === 'vertical', base = v ? Math.min(...pics.map((p) => p.c.width), 2000) : Math.min(...pics.map((p) => p.c.height), 2000);
      const g0 = Math.round((base * gap) / 100);
      const sizes = pics.map((p) => (v ? (p.c.height * base) / p.c.width : (p.c.width * base) / p.c.height));
      const total = sizes.reduce((a, b) => a + b, 0) + g0 * (pics.length + 1);
      const c = v ? canvasOf(base + g0 * 2, total) : canvasOf(total, base + g0 * 2), g = c.getContext('2d')!;
      g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
      let at = g0;
      pics.forEach((p, i) => { if (v) g.drawImage(p.c, g0, at, base, sizes[i]); else g.drawImage(p.c, at, g0, sizes[i], base); at += sizes[i] + g0; });
      return c;
    }
    const r = mode === 'beforeafter' ? (pics[0].c.width / pics[0].c.height) * 2 : ratioOf(ratio);
    const W = 2048, H = Math.round(W / r), gp = Math.round((W * gap) / 100);
    const c = canvasOf(W, H), g = c.getContext('2d')!;
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const cells = L.gridCells(pics.length, W, H, gp, mode === 'beforeafter' ? 2 : cols || undefined);
    pics.forEach((p, i) => {
      const cell = cells[i], k = place(p.c.width, p.c.height, cell.w, cell.h, 'cover');
      g.save(); g.beginPath(); g.rect(cell.x, cell.y, cell.w, cell.h); g.clip(); g.drawImage(p.c, cell.x + k.x, cell.y + k.y, k.w, k.h); g.restore();
      if (mode === 'beforeafter' && labels) drawText(g, i ? 'After' : 'Before', { x: cell.x + cell.w * 0.04, y: cell.y + cell.h * 0.03, w: cell.w * 0.4, h: cell.h * 0.1 }, { font: PLAIN, weight: '800', color: '#111', box: '#fff', align: 'left', maxSize: W * 0.035 });
    });
    return c;
  }, [pics, gap, bg, ratio, cols, labels, tick]);
  const need = mode === 'beforeafter' ? 2 : 2;
  return (
    <div class="grid gap-3">
      <FilePicker accept={IMG} multiple onFiles={add} label={mode === 'beforeafter' ? 'Drop the before photo, then the after photo' : 'Drop your photos here (2 to 30), or click to choose'} />
      {err && <ErrorNote>{err}</ErrorNote>}
      {pics.length > 0 && (
        <ul class="flex flex-wrap gap-2" aria-label="Photo order">
          {pics.map((p, i) => (
            <li key={p.n + i} {...item(i)} class={`${item(i).class} relative`}>
              <img src={p.c.toDataURL('image/jpeg', 0.5)} alt={p.n} class="size-16 object-cover rounded-md border border-zinc-300" />
              <button type="button" aria-label={`Remove ${p.n}`} class="absolute -top-2 -right-2 size-5 rounded-full bg-zinc-800 text-white text-xs cursor-pointer" onClick={() => setPics((l) => l.filter((_, j) => j !== i))}>×</button>
            </li>
          ))}
        </ul>
      )}
      {pics.length > 0 && <p class="text-xs text-zinc-500">Drag the thumbnails to change the order.</p>}
      {pics.length >= need ? (
        <Layout side={<>
          {mode === 'grid' && <Select label="Shape" value={ratio} set={setRatio} opts={RATIOS} />}
          {mode === 'grid' && <Range label="Columns" value={cols} set={setCols} min={0} max={6} show={cols ? String(cols) : 'Auto'} />}
          <Range label="Gap" value={gap} set={setGap} min={0} max={8} show={`${gap}%`} />
          {gap > 0 || mode === 'grid' ? <Swatches label="Background" value={bg} set={setBg} list={COLORS} /> : null}
          {mode === 'beforeafter' && <label class="flex items-center gap-2 text-sm"><input type="checkbox" checked={labels} onChange={(e) => setLabels((e.target as HTMLInputElement).checked)} />Show Before and After labels</label>}
          <Saves canvas={out} name={mode === 'beforeafter' ? 'before-after' : mode === 'grid' ? 'collage' : `combined-${mode}`} />
          <button type="button" class={btn} onClick={() => setPics([])}>Start again</button>
        </>}>
          <Canvas canvas={out} alt="Collage" />
        </Layout>
      ) : pics.length === 1 && <p class="text-sm">Add one more photo.</p>}
    </div>
  );
}

// ---------- split into tiles or carousel slides ----------

async function saveAll(parts: { c: HTMLCanvasElement; name: string }[], zipName: string) {
  const files: Record<string, Uint8Array> = {};
  for (const p of parts) files[p.name] = new Uint8Array(await (await toBlob(p.c, 'image/jpeg', 0.95)).arrayBuffer());
  saveBlob(new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' }), zipName);
}

function Split({ params }: P) {
  const { pic, name, err, picker, reset } = usePicture(4096);
  const mode = String(params.mode ?? 'grid');
  const [rows, setRows] = useState(Number(params.rows ?? (mode === 'carousel' ? 1 : 3)));
  const [cols, setCols] = useState(Number(params.cols ?? 3));
  const [ratio, setRatio] = useState(String(params.ratio ?? (mode === 'carousel' ? '4:5' : '1:1')));
  const parts = useMemo(() => {
    if (!pic) return [];
    let src = pic;
    if (mode !== 'free') { // crop to the exact shape so every tile has the chosen ratio
      const r = (ratioOf(ratio) * cols) / rows, k = place(pic.width, pic.height, 1000 * r, 1000, 'cover');
      const s = pic.width / k.w, cw = Math.round(1000 * r * s), ch = Math.round(1000 * s);
      src = canvasOf(cw, ch); src.getContext('2d')!.drawImage(pic, -k.x * s, -k.y * s, pic.width, pic.height);
    }
    const t = L.tiles(src.width, src.height, rows, cols);
    // Instagram shows the newest post first, so number tiles in posting order: last tile first.
    return t.map((r, i) => {
      const c = canvasOf(r.w, r.h); c.getContext('2d')!.drawImage(src, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);
      const order = mode === 'grid' ? t.length - i : i + 1;
      return { c, name: `${name}-${String(order).padStart(2, '0')}.jpg`, order };
    });
  }, [pic, rows, cols, ratio, mode]);
  if (!pic) return <div class="grid gap-2">{picker(mode === 'carousel' ? 'Drop a wide photo or panorama' : 'Drop a photo to split')}{err && <ErrorNote>{err}</ErrorNote>}</div>;
  return (
    <Layout side={<>
      {mode !== 'carousel' && <Range label="Rows" value={rows} set={setRows} min={1} max={mode === 'grid' ? 5 : 10} />}
      <Range label={mode === 'carousel' ? 'Slides' : 'Columns'} value={cols} set={setCols} min={mode === 'carousel' ? 2 : 1} max={10} />
      {mode !== 'free' && <Select label="Each piece" value={ratio} set={setRatio} opts={mode === 'carousel' ? [['4:5', 'Portrait 4:5 (best for Instagram)'], ['1:1', 'Square 1:1'], ['9:16', 'Story 9:16']] : [['1:1', 'Square 1:1'], ['4:5', 'Portrait 4:5']]} />}
      <button type="button" class={btnPrimary} onClick={() => saveAll(parts, `${name}-${mode === 'carousel' ? 'carousel' : 'tiles'}.zip`)}>Download all ({parts.length}) as ZIP</button>
      {mode === 'grid' && <p class="text-xs text-zinc-500">Post the pieces in number order, 01 first. Instagram puts the newest post at the top left, so the picture comes together on your profile.</p>}
      {mode === 'carousel' && <p class="text-xs text-zinc-500">Add the slides to one carousel post in number order and the photo scrolls as one long picture.</p>}
      <Again onClick={reset} />
    </>}>
      <div class="grid gap-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 p-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {parts.map((p) => (
          <button key={p.name} type="button" title={`Download piece ${p.order}`} class="relative cursor-pointer" onClick={async () => saveBlob(await toBlob(p.c, 'image/jpeg', 0.95), p.name)}>
            <img src={p.c.toDataURL('image/jpeg', 0.6)} alt={`Piece ${p.order}`} class="w-full h-auto rounded-sm" />
            <span class="absolute top-1 left-1 rounded bg-black/70 px-1 text-xs text-white">{p.order}</span>
          </button>
        ))}
      </div>
    </Layout>
  );
}

// ---------- quote cards, text posts, carousels ----------

const BGS: Record<string, [string, (g: CanvasRenderingContext2D, w: number, h: number) => void, string]> = {
  kiwi: ['Kiwi', (g, w, h) => { const l = g.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#14532d'); l.addColorStop(1, '#65a30d'); g.fillStyle = l; g.fillRect(0, 0, w, h); }, '#ffffff'],
  sunset: ['Sunset', (g, w, h) => { const l = g.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#f97316'); l.addColorStop(1, '#db2777'); g.fillStyle = l; g.fillRect(0, 0, w, h); }, '#ffffff'],
  ocean: ['Ocean', (g, w, h) => { const l = g.createLinearGradient(0, h, w, 0); l.addColorStop(0, '#1e3a8a'); l.addColorStop(1, '#06b6d4'); g.fillStyle = l; g.fillRect(0, 0, w, h); }, '#ffffff'],
  night: ['Night', (g, w, h) => { const l = g.createRadialGradient(w * 0.3, h * 0.2, 0, w / 2, h / 2, Math.max(w, h)); l.addColorStop(0, '#312e81'); l.addColorStop(1, '#020617'); g.fillStyle = l; g.fillRect(0, 0, w, h); }, '#f8fafc'],
  paper: ['Paper', (g, w, h) => { g.fillStyle = '#f5f0e6'; g.fillRect(0, 0, w, h); }, '#1c1917'],
  black: ['Black', (g, w, h) => { g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, w, h); }, '#fafafa'],
  white: ['White', (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); }, '#111111'],
  peach: ['Peach', (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#fde68a'); l.addColorStop(1, '#fbcfe8'); g.fillStyle = l; g.fillRect(0, 0, w, h); }, '#3f1d38'],
};
const FONTS: [string, string, string][] = [['serif', 'Serif', 'Georgia, "Times New Roman", serif'], ['sans', 'Sans', PLAIN], ['display', 'Bold display', DISPLAY], ['mono', 'Typewriter', '"Courier New", ui-monospace, monospace']];
const SIZES: Record<string, [string, number, number]> = {
  '1:1': ['Square post 1080×1080', 1080, 1080], '4:5': ['Portrait post 1080×1350', 1080, 1350], '9:16': ['Story 1080×1920', 1080, 1920],
  '16:9': ['Wide 1920×1080', 1920, 1080], phone: ['Phone wallpaper 1290×2796', 1290, 2796], tw: ['X / Twitter 1600×900', 1600, 900],
};

function Quote({ params }: P) {
  const mode = String(params.mode ?? 'quote');
  const [text, setText] = useState(String(params.text ?? (mode === 'carousel' ? '5 habits that changed my mornings\n\n1. No phone for the first hour\n\n2. A glass of water before coffee\n\n3. Ten minutes outside\n\nWhich one will you try first?' : 'The best time to plant a tree was 20 years ago. The second best time is now.')));
  const [author, setAuthor] = useState(String(params.author ?? (mode === 'quote' ? 'Proverb' : '')));
  const [handle, setHandle] = useState('');
  const [bg, setBg] = useState(String(params.bg ?? 'kiwi'));
  const [font, setFont] = useState(String(params.font ?? (mode === 'quote' ? 'serif' : 'sans')));
  const [size, setSize] = useState(String(params.size ?? (mode === 'carousel' ? '4:5' : mode === 'wallpaper' ? 'phone' : '1:1')));
  const [align, setAlign] = useState<'left' | 'center'>(mode === 'carousel' ? 'left' : 'center');
  const [photo, setPhoto] = useState<HTMLCanvasElement | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => { void loadFont().then(() => setTick((t) => t + 1)); }, []);
  const pages = mode === 'carousel' ? L.slides(text) : [text];
  const cards = useMemo(() => pages.map((t, i) => {
    const [, W, H] = SIZES[size], c = canvasOf(W, H), g = c.getContext('2d')!;
    const [, paint, ink] = BGS[bg];
    let color = ink;
    if (photo) {
      const k = place(photo.width, photo.height, W, H, 'cover');
      g.drawImage(photo, k.x, k.y, k.w, k.h); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, 0, W, H); color = '#ffffff';
    } else paint(g, W, H);
    const fam = FONTS.find((f) => f[0] === font)![2], m = W * 0.1;
    const isQuote = mode === 'quote';
    if (isQuote) { g.fillStyle = color; g.globalAlpha = 0.25; g.font = `700 ${W * 0.3}px Georgia, serif`; g.textBaseline = 'top'; g.fillText('“', m * 0.6, H * 0.08); g.globalAlpha = 1; }
    const top = H * (mode === 'wallpaper' ? 0.3 : 0.16), boxH = H * (mode === 'wallpaper' ? 0.4 : 0.6);
    const shown = isQuote ? t : t;
    drawText(g, shown || ' ', { x: m, y: top, w: W - m * 2, h: boxH }, { font: fam, weight: font === 'display' ? '400' : '700', color, align, lineHeight: 1.25, maxSize: (mode === 'carousel' && i === 0 ? 0.11 : 0.085) * W, upper: font === 'display' });
    const foot = (s: string, y: number, sz: number, w = '600') => { g.font = `${w} ${sz}px ${PLAIN}`; g.fillStyle = color; g.textBaseline = 'middle'; const tw = g.measureText(s).width; g.fillText(s, align === 'left' ? m : (W - tw) / 2, y); };
    if (author.trim()) foot(`— ${author.trim()}`, top + boxH + H * 0.06, W * 0.035);
    if (handle.trim()) foot(handle.trim(), H - H * 0.06, W * 0.028, '500');
    if (mode === 'carousel' && pages.length > 1) {
      g.globalAlpha = 0.6; foot(`${i + 1} / ${pages.length}`, H * 0.07, W * 0.028, '700'); g.globalAlpha = 1;
      if (i < pages.length - 1) { g.font = `700 ${W * 0.05}px ${PLAIN}`; g.fillStyle = color; g.textBaseline = 'middle'; g.fillText('→', W - m, H - H * 0.06); }
    }
    return c;
  }), [text, author, handle, bg, font, size, align, photo, tick]);
  const base = mode === 'carousel' ? 'carousel' : mode === 'wallpaper' ? 'wallpaper' : 'quote';
  async function pdf() {
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.create();
    for (const c of cards) {
      const img = await doc.embedJpg(new Uint8Array(await (await toBlob(c, 'image/jpeg', 0.92)).arrayBuffer()));
      doc.addPage([c.width, c.height]).drawImage(img, { x: 0, y: 0, width: c.width, height: c.height });
    }
    saveBlob(new Blob([(await doc.save()) as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }), `${base}.pdf`);
  }
  return (
    <Layout side={<>
      <Text label={mode === 'carousel' ? 'Slides (leave an empty line between slides)' : mode === 'quote' ? 'Quote' : 'Text'} value={text} set={setText} rows={mode === 'carousel' ? 10 : 4} />
      {mode === 'quote' && <Text label="Author" value={author} set={setAuthor} />}
      <Text label="Your name or @handle (optional)" value={handle} set={setHandle} placeholder="@kiwiface" />
      <div class="grid gap-1"><Label>Background</Label><div class="flex flex-wrap gap-1.5">{Object.entries(BGS).map(([k, [n]]) => {
        const c = canvasOf(28, 28); BGS[k][1](c.getContext('2d')!, 28, 28);
        return <button key={k} type="button" title={n} aria-label={n} onClick={() => { setBg(k); setPhoto(null); }} class={`size-8 rounded-full border-2 cursor-pointer ${bg === k && !photo ? 'border-kiwi-600 ring-2 ring-kiwi-500/40' : 'border-zinc-300'}`} style={{ backgroundImage: `url(${c.toDataURL()})` }} />;
      })}</div></div>
      {photo ? <button type="button" class={btn} onClick={() => setPhoto(null)}>Remove background photo</button> : <FilePicker accept={IMG} onFiles={async (f) => setPhoto(await loadBitmap(f[0], 2800))} label="Optional: use a photo as the background" />}
      <Select label="Font" value={font} set={setFont} opts={FONTS.map(([k, n]) => [k, n])} />
      <Select label="Size" value={size} set={setSize} opts={Object.entries(SIZES).map(([k, v]) => [k, v[0]])} />
      <Select label="Align" value={align} set={(v) => setAlign(v as 'left' | 'center')} opts={[['center', 'Centre'], ['left', 'Left']]} />
      {cards.length === 1 ? <Saves canvas={cards[0]} name={base} /> : <>
        <button type="button" class={btnPrimary} onClick={() => saveAll(cards.map((c, i) => ({ c, name: `${base}-${String(i + 1).padStart(2, '0')}.jpg` })), `${base}.zip`)}>Download {cards.length} slides (ZIP)</button>
        <button type="button" class={btn} onClick={pdf}>Download as PDF (for LinkedIn)</button>
      </>}
    </>}>
      {cards.length === 1 ? <Canvas canvas={cards[0]} alt="Quote card" /> : (
        <div class="grid gap-2 grid-cols-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 p-3">
          {cards.map((c, i) => <img key={i} src={c.toDataURL('image/jpeg', 0.7)} alt={`Slide ${i + 1}`} class="w-full h-auto rounded-md shadow" />)}
        </div>
      )}
    </Layout>
  );
}
