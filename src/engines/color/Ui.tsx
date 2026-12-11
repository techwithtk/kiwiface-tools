import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { CopyButton, ErrorNote, btn, input } from '../../components/ui';
import FilePicker from '../image/FilePicker';
import {
  EXAMPLE, contrast, describe, dominant, formats, mix, nearestName, parseColor, scheme, toHex, wcag,
  type RGBA, type Scheme, type Space,
} from './colors';

type Mode = 'convert' | 'info' | 'contrast' | 'palette' | 'gradient' | 'random' | 'picker' | 'mixer';

const safe = (s: string, hint?: Space): { c: RGBA | null; err: string } => {
  try { return { c: parseColor(s, hint), err: '' }; } catch (e) { return { c: null, err: (e as Error).message }; }
};
const solid = (c: RGBA) => toHex({ ...c, a: 1 });

function ColorInput({ label, value, onInput, hint }: { label: string; value: string; onInput: (v: string) => void; hint?: Space }) {
  const { c } = safe(value, hint);
  return (
    <label class="grid gap-1 text-sm">
      <span class="font-medium text-zinc-600 dark:text-zinc-400">{label}</span>
      <span class="flex items-center gap-2">
        <input type="color" aria-label={`${label} picker`} class="h-9 w-12 cursor-pointer rounded border border-zinc-300 dark:border-zinc-700"
          value={c ? solid(c) : '#000000'} onInput={(e) => onInput((e.target as HTMLInputElement).value)} />
        <input class={`${input} w-56 font-mono`} value={value} spellcheck={false} onInput={(e) => onInput((e.target as HTMLInputElement).value)} />
      </span>
    </label>
  );
}

function Swatches({ colors, big }: { colors: RGBA[]; big?: boolean }) {
  return (
    <ul class={`grid gap-2 ${big ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-3 sm:grid-cols-5'}`}>
      {colors.map((c, i) => {
        const hex = solid(c).toUpperCase();
        return (
          <li key={i} class="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
            <div class="h-16" style={{ background: hex }} />
            <div class="flex items-center justify-between gap-1 p-1.5 text-xs font-mono"><span>{hex}</span><CopyButton text={hex} /></div>
          </li>
        );
      })}
    </ul>
  );
}

function Formats({ c }: { c: RGBA }) {
  const f = formats(c);
  const near = nearestName(c);
  const rows: [string, string][] = [['HEX', f.hex], ['RGB', c.a < 1 ? f.rgba : f.rgb], ['HSL', c.a < 1 ? f.hsla : f.hsl], ['HSV / HSB', f.hsv], ['CMYK', f.cmyk],
    [near.exact ? 'CSS name' : 'Nearest CSS name', near.name]];
  return (
    <div class="grid gap-4 sm:grid-cols-[10rem_1fr]">
      <div class="h-32 rounded-xl border border-zinc-200 dark:border-zinc-800" style={{ background: c.a < 1 ? f.rgba : f.hex }} />
      <dl class="grid grid-cols-[max-content_1fr_auto] items-center gap-x-3 gap-y-1.5 text-sm">
        {rows.map(([k, v]) => <><dt class="text-zinc-600 dark:text-zinc-400">{k}</dt><dd class="font-mono">{v}</dd><dd><CopyButton text={v} /></dd></>)}
      </dl>
      <p class="text-sm text-zinc-600 dark:text-zinc-400 sm:col-span-2">A {describe(c)} colour. Contrast with white {contrast(c, { r: 255, g: 255, b: 255, a: 1 }).toFixed(2)}:1, with black {contrast(c, { r: 0, g: 0, b: 0, a: 1 }).toFixed(2)}:1.</p>
    </div>
  );
}

function Convert({ from, to, initial }: { from: Space; to?: Space; initial: string }) {
  const [v, setV] = useState(initial);
  const { c, err } = safe(v, from);
  const out = c && to && to !== 'name' ? formats(c)[to] : c && to === 'name' ? nearestName(c).name : '';
  return (
    <div class="grid gap-4">
      <ColorInput label={`${from === 'name' ? 'Colour name' : from.toUpperCase()} colour`} value={v} onInput={setV} hint={from} />
      <p class="text-xs text-zinc-500">Example: <code>{EXAMPLE[from]}</code>. Also accepts any HEX, RGB, HSL, HSV, CMYK or CSS colour name.</p>
      {err && v.trim() && <ErrorNote>{err}</ErrorNote>}
      {c && to && (
        <section class="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
          <p><span class="text-sm text-zinc-600 dark:text-zinc-400">{to === 'name' ? 'Nearest CSS colour name' : to.toUpperCase()}</span><br /><strong class="font-mono text-2xl">{out}</strong></p>
          <CopyButton text={out} />
        </section>
      )}
      {c && <Formats c={c} />}
    </div>
  );
}

function Contrast() {
  const [fg, setFg] = useState('#1f2937');
  const [bg, setBg] = useState('#ffffff');
  const a = safe(fg), b = safe(bg);
  const r = a.c && b.c ? contrast(a.c, b.c) : 0;
  const w = wcag(r);
  const Pass = ({ ok, label }: { ok: boolean; label: string }) =>
    <li class={`rounded-lg px-3 py-2 text-sm ${ok ? 'bg-kiwi-50 dark:bg-kiwi-900/40 text-kiwi-800 dark:text-kiwi-200' : 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300'}`}>{ok ? '✓ Pass' : '✗ Fail'}: {label}</li>;
  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap items-end gap-4">
        <ColorInput label="Text colour" value={fg} onInput={setFg} />
        <button type="button" class={btn} onClick={() => { setFg(bg); setBg(fg); }}>⇄ Swap</button>
        <ColorInput label="Background colour" value={bg} onInput={setBg} />
      </div>
      {(a.err || b.err) && <ErrorNote>{a.err || b.err}</ErrorNote>}
      {a.c && b.c && (
        <>
          <div class="rounded-xl border border-zinc-200 dark:border-zinc-800 p-5" style={{ color: solid(a.c), background: solid(b.c) }}>
            <p class="text-2xl font-bold">Large text sample (24px bold)</p>
            <p class="mt-1">Normal body text sample. The quick brown fox jumps over the lazy dog.</p>
          </div>
          <p class="text-3xl font-bold" aria-live="polite">{r.toFixed(2)}:1</p>
          <ul class="grid gap-2 sm:grid-cols-2">
            <Pass ok={w.aaNormal} label="WCAG AA, normal text (4.5:1)" />
            <Pass ok={w.aaLarge} label="WCAG AA, large text (3:1)" />
            <Pass ok={w.aaaNormal} label="WCAG AAA, normal text (7:1)" />
            <Pass ok={w.aaaLarge} label="WCAG AAA, large text (4.5:1)" />
            <Pass ok={w.ui} label="UI components and graphics (3:1)" />
          </ul>
        </>
      )}
    </div>
  );
}

const SCHEMES: Scheme[] = ['complementary', 'analogous', 'triadic', 'tetradic', 'split-complementary', 'monochromatic', 'shades', 'tints'];
function Palette({ initial }: { initial?: Scheme }) {
  const [v, setV] = useState('#6aa84f');
  const [kind, setKind] = useState<Scheme>(initial ?? 'complementary');
  const { c, err } = safe(v);
  const list = c ? scheme(c, kind) : [];
  const css = list.map((x, i) => `  --color-${i + 1}: ${solid(x)};`).join('\n');
  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap items-end gap-4">
        <ColorInput label="Base colour" value={v} onInput={setV} />
        <label class="grid gap-1 text-sm"><span class="font-medium text-zinc-600 dark:text-zinc-400">Scheme</span>
          <select class={input} value={kind} onChange={(e) => setKind((e.target as HTMLSelectElement).value as Scheme)}>
            {SCHEMES.map((s) => <option value={s}>{s[0].toUpperCase() + s.slice(1).replace('-', ' ')}</option>)}
          </select></label>
      </div>
      {err && v.trim() && <ErrorNote>{err}</ErrorNote>}
      {c && <><Swatches colors={list} />
        <div class="flex items-center gap-2"><span class="text-sm text-zinc-600 dark:text-zinc-400">CSS variables</span><CopyButton text={`:root {\n${css}\n}`} /></div></>}
    </div>
  );
}

function Gradient() {
  const [a, setA] = useState('#6aa84f');
  const [b, setB] = useState('#1e90ff');
  const [type, setType] = useState<'linear' | 'radial'>('linear');
  const [angle, setAngle] = useState(90);
  const ca = safe(a).c, cb = safe(b).c;
  const css = ca && cb ? (type === 'linear' ? `linear-gradient(${angle}deg, ${solid(ca)}, ${solid(cb)})` : `radial-gradient(circle, ${solid(ca)}, ${solid(cb)})`) : '';
  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap items-end gap-4">
        <ColorInput label="Start colour" value={a} onInput={setA} />
        <ColorInput label="End colour" value={b} onInput={setB} />
        <label class="grid gap-1 text-sm"><span class="font-medium text-zinc-600 dark:text-zinc-400">Type</span>
          <select class={input} value={type} onChange={(e) => setType((e.target as HTMLSelectElement).value as 'linear')}><option value="linear">Linear</option><option value="radial">Radial</option></select></label>
        {type === 'linear' && <label class="grid gap-1 text-sm"><span class="font-medium text-zinc-600 dark:text-zinc-400">Angle: {angle}°</span>
          <input type="range" min={0} max={360} value={angle} onInput={(e) => setAngle(+(e.target as HTMLInputElement).value)} /></label>}
      </div>
      {css ? <>
        <div class="h-40 rounded-xl border border-zinc-200 dark:border-zinc-800" style={{ background: css }} />
        <div class="flex flex-wrap items-center gap-2"><code class="rounded bg-zinc-100 dark:bg-zinc-800 px-2 py-1 text-sm">background: {css};</code><CopyButton text={`background: ${css};`} /></div>
        <Swatches colors={Array.from({ length: 5 }, (_, i) => mix(ca!, cb!, i / 4))} />
      </> : <ErrorNote>Enter two valid colours.</ErrorNote>}
    </div>
  );
}

const rand = (): RGBA => { const b = crypto.getRandomValues(new Uint8Array(3)); return { r: b[0], g: b[1], b: b[2], a: 1 }; };
function Random() {
  const [list, setList] = useState<RGBA[]>([]);
  useEffect(() => setList(Array.from({ length: 6 }, rand)), []);
  return (
    <div class="grid gap-4">
      <button type="button" class={`${btn} w-fit`} onClick={() => setList(Array.from({ length: 6 }, rand))}>🎲 New colours</button>
      <Swatches colors={list} big />
      {list[0] && <Formats c={list[0]} />}
    </div>
  );
}

function Mixer() {
  const [a, setA] = useState('#ff0000');
  const [b, setB] = useState('#0000ff');
  const [t, setT] = useState(50);
  const ca = safe(a).c, cb = safe(b).c;
  const m = ca && cb ? mix(ca, cb, t / 100) : null;
  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap items-end gap-4">
        <ColorInput label="Colour A" value={a} onInput={setA} />
        <ColorInput label="Colour B" value={b} onInput={setB} />
        <label class="grid gap-1 text-sm"><span class="font-medium text-zinc-600 dark:text-zinc-400">Amount of B: {t}%</span>
          <input type="range" min={0} max={100} value={t} onInput={(e) => setT(+(e.target as HTMLInputElement).value)} /></label>
      </div>
      {m ? <><Formats c={m} /><Swatches colors={Array.from({ length: 5 }, (_, i) => mix(ca!, cb!, i / 4))} /></> : <ErrorNote>Enter two valid colours.</ErrorNote>}
    </div>
  );
}

function Picker() {
  const [url, setUrl] = useState('');
  const [palette, setPalette] = useState<RGBA[]>([]);
  const [picked, setPicked] = useState<RGBA | null>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const load = (f: File) => {
    const u = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 800 / Math.max(img.width, img.height));
      const c = cv.current!;
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const ctx = c.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0, c.width, c.height);
      setPalette(dominant(ctx.getImageData(0, 0, c.width, c.height).data, 8));
      setPicked(null);
    };
    img.src = u;
    setUrl(u);
  };
  const pick = (e: MouseEvent) => {
    const c = cv.current!;
    const r = c.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * c.width), y = Math.floor(((e.clientY - r.top) / r.height) * c.height);
    const d = c.getContext('2d')!.getImageData(x, y, 1, 1).data;
    setPicked({ r: d[0], g: d[1], b: d[2], a: 1 });
  };
  return (
    <div class="grid gap-4">
      <FilePicker accept="image/*" onFiles={(f) => load(f[0])} />
      <canvas ref={cv} onClick={pick} class={`max-w-full cursor-crosshair rounded-lg ${url ? '' : 'hidden'}`} />
      {url && <p class="text-sm text-zinc-500">Click anywhere on the image to pick that pixel's colour.</p>}
      {picked && <Formats c={picked} />}
      {palette.length > 0 && <><h3 class="font-semibold">Main colours in this image</h3><Swatches colors={palette} /></>}
    </div>
  );
}

export default function ColorTool({ params }: EngineProps) {
  const mode = (params.mode as Mode) ?? 'convert';
  const initial = useMemo(() => String(params.color ?? EXAMPLE[(params.from as Space) ?? 'hex']), [params]);
  switch (mode) {
    case 'info': return <Convert from="hex" initial={initial} />;
    case 'convert': return <Convert from={(params.from as Space) ?? 'hex'} to={params.to as Space | undefined} initial={initial} />;
    case 'contrast': return <Contrast />;
    case 'palette': return <Palette initial={params.scheme as Scheme | undefined} />;
    case 'gradient': return <Gradient />;
    case 'random': return <Random />;
    case 'picker': return <Picker />;
    case 'mixer': return <Mixer />;
  }
}
