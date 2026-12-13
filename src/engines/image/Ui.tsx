import { useEffect, useMemo, useState } from 'preact/hooks';
import { zipSync } from 'fflate';
import type { EngineProps } from '../types';
import FilePicker from './FilePicker';
import { loadImage, renderImage, renderToSize, saveBlob, type LoadedImage } from './render';
import { filterCss, fitSize, formatBytes, formatFromMime, outputName, SIZE_PRESETS, type Fit, type FilterName, type ImageFormat } from './plan';
import Compare from './Compare';
import { btn, btnPrimary, ErrorNote, input, Label } from '../../components/ui';

type Control = 'quality' | 'resize' | 'crop' | 'rotate' | 'flip' | 'filter' | 'format' | 'target';

interface Item { file: File; img: LoadedImage; preview: string }
interface Result { name: string; blob: Blob; url: string; before: number; note?: string }

const FORMATS: ImageFormat[] = ['jpeg', 'png', 'webp', 'bmp', 'ico'];
const BIG = 100 * 1024 * 1024;

export default function ImageTool({ params, accepts }: EngineProps) {
  const controls = (params.controls as Control[]) ?? [];
  const has = (c: Control) => controls.includes(c);
  const filterName = params.filter as FilterName | undefined;

  const [items, setItems] = useState<Item[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [format, setFormat] = useState<ImageFormat | 'keep'>((params.output as ImageFormat | 'keep') ?? 'keep');
  const [quality, setQuality] = useState(Number(params.quality ?? 80));
  const [width, setWidth] = useState(Number(params.width ?? 0));
  const [height, setHeight] = useState(Number(params.height ?? 0));
  const [targetKB, setTargetKB] = useState(Number(params.targetKB ?? 100));
  const [percent, setPercent] = useState(0);
  const [fit, setFit] = useState<Fit>((params.fit as Fit) ?? 'contain');
  const [preset, setPreset] = useState('');
  const [padColor, setPadColor] = useState('#ffffff');
  const keepAspect = fit !== 'stretch';
  const [rotate, setRotate] = useState(Number(params.rotate ?? 90));
  const [flipX, setFlipX] = useState(params.flip !== 'vertical');
  const [flipY, setFlipY] = useState(params.flip === 'vertical');
  const [amount, setAmount] = useState(Number(params.defaultAmount ?? 100));
  const [crop, setCrop] = useState({ x: 0, y: 0, width: 0, height: 0 });

  useEffect(() => () => { items.forEach((i) => URL.revokeObjectURL(i.preview)); results.forEach((r) => URL.revokeObjectURL(r.url)); }, []);

  async function add(files: File[]) {
    setErr(''); setResults([]);
    const loaded: Item[] = [];
    for (const file of files) {
      try {
        const img = await loadImage(file);
        loaded.push({ file, img, preview: URL.createObjectURL(file) });
      } catch (e) { setErr(`${file.name}: ${(e as Error).message}`); }
    }
    const all = has('crop') ? loaded.slice(0, 1) : [...items, ...loaded];
    setItems(all);
    const first = all[0]?.img;
    if (first && has('crop')) setCrop({ x: 0, y: 0, width: first.width, height: first.height });
  }

  const filter = filterName ? filterCss(filterName, amount) : undefined;
  const targetFormat = (it: Item): ImageFormat => (format === 'keep' ? formatFromMime(it.file.type) ?? 'png' : format);

  async function run() {
    setBusy(true); setErr('');
    results.forEach((r) => URL.revokeObjectURL(r.url));
    const out: Result[] = [];
    setDone(0);
    for (const it of items) {
      setDone(out.length);
      try {
        const fmt = targetFormat(it);
        const base = has('crop') ? { width: crop.width, height: crop.height } : { width: it.img.width, height: it.img.height };
        const size = has('resize') ? fitSize(base.width, base.height, { width, height, percent, keepAspect }) : base;
        const exact = has('resize') && !percent && width > 0 && height > 0 && fit !== 'contain';
        if (has('target')) {
          const tf: ImageFormat = fmt === 'webp' ? 'webp' : 'jpeg';
          const r = await renderToSize(it.img, { format: tf, width: size.width, height: size.height, crop: has('crop') ? crop : undefined }, targetKB * 1000);
          out.push({ name: outputName(it.file.name, tf, `-${targetKB}kb`), blob: r.blob, url: URL.createObjectURL(r.blob), before: it.file.size, note: `${r.width}×${r.height}px at ${Math.round(r.quality * 100)}% quality` });
          continue;
        }
        const blob = await renderImage(it.img, {
          box: exact ? { width, height, fit: fit as Exclude<Fit, 'contain'>, background: padColor } : undefined,
          format: fmt,
          quality: quality / 100,
          width: size.width,
          height: size.height,
          rotate: has('rotate') ? rotate : 0,
          flipX: has('flip') && flipX,
          flipY: has('flip') && flipY,
          filter,
          crop: has('crop') ? crop : undefined,
        });
        out.push({ name: outputName(it.file.name, fmt, String(params.suffix ?? '')), blob, url: URL.createObjectURL(blob), before: it.file.size });
      } catch (e) { setErr(`${it.file.name}: ${(e as Error).message}`); }
    }
    setResults(out);
    setBusy(false);
  }

  const first = items[0];
  const previewStyle = useMemo(() => {
    const t: string[] = [];
    if (has('rotate')) t.push(`rotate(${rotate}deg)`);
    if (has('flip')) t.push(`scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`);
    return { filter: filter ?? 'none', transform: t.join(' ') || 'none' };
  }, [rotate, flipX, flipY, filter]);

  const num = (set: (n: number) => void) => (e: Event) => set(Math.max(0, Number((e.target as HTMLInputElement).value) || 0));

  return (
    <div class="grid gap-4">
      <FilePicker accept={accepts?.join(',') || 'image/*'} multiple={!has('crop')} onFiles={add} />
      {items.some((i) => i.file.size > BIG) && <ErrorNote>Some files are over 100 MB. Processing may be slow or fail on phones.</ErrorNote>}
      {err && <ErrorNote>{err}</ErrorNote>}

      {first && (
        <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
          <div class="grid gap-2 content-start min-w-0">
            <div class="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[conic-gradient(#eee_25%,#fff_0_50%,#eee_0_75%,#fff_0)] bg-[length:16px_16px] grid place-items-center p-2 min-h-48">
              <img src={first.preview} alt="Preview" class="max-h-80 max-w-full transition" style={previewStyle} />
            </div>
            <p class="text-xs text-zinc-500">{items.length} image{items.length > 1 ? 's' : ''} · first is {first.img.width}×{first.img.height}px, {formatBytes(first.file.size)}</p>
          </div>

          <div class="grid gap-3 content-start min-w-0 [&_select]:w-full [&_input[type=number]]:w-full [&_input[type=number]]:min-w-0 [&_input[type=range]]:w-full">
            {has('format') && (
              <label class="grid gap-1"><Label>Save as</Label>
                <select class={input} value={format} onChange={(e) => setFormat((e.target as HTMLSelectElement).value as ImageFormat | 'keep')}>
                  <option value="keep">Same as original</option>
                  {FORMATS.map((f) => <option key={f} value={f}>{f === 'jpeg' ? 'JPG' : f.toUpperCase()}</option>)}
                </select></label>
            )}
            {has('target') && (
              <label class="grid gap-1"><Label>Target size</Label>
                <span class="flex items-center gap-2"><input type="number" min={5} class={input} value={targetKB || ''} onInput={num(setTargetKB)} /> KB</span>
                <span class="text-xs text-zinc-500">Saves the best-looking JPG under this size. Large photos are made smaller only if needed.</span></label>
            )}
            {has('quality') && !has('target') && (
              <label class="grid gap-1"><Label>Quality: {quality}%</Label>
                <input type="range" min={10} max={100} value={quality} onInput={num(setQuality)} />
                <span class="text-xs text-zinc-500">Affects JPG and WebP. PNG is always lossless.</span></label>
            )}
            {has('resize') && (<>
              <label class="grid gap-1"><Label>Size preset</Label>
                <select class={input} value={preset} onChange={(e) => {
                  const id = (e.target as HTMLSelectElement).value; setPreset(id);
                  const p = SIZE_PRESETS.find((x) => x[0] === id);
                  if (p) { setWidth(p[2]); setHeight(p[3]); setPercent(0); if (fit === 'contain') setFit('cover'); }
                }}>
                  <option value="">Custom size</option>
                  {SIZE_PRESETS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select></label>
              <div class="grid grid-cols-2 gap-2">
                <label class="grid gap-1 min-w-0"><Label>Width</Label><input type="number" class={input} value={width || ''} placeholder="auto" onInput={(e) => { setPreset(''); num(setWidth)(e); }} /></label>
                <label class="grid gap-1 min-w-0"><Label>Height</Label><input type="number" class={input} value={height || ''} placeholder="auto" onInput={(e) => { setPreset(''); num(setHeight)(e); }} /></label>
              </div>
              <label class="grid gap-1"><Label>Or scale (%)</Label><input type="number" class={input} value={percent || ''} placeholder="e.g. 50" onInput={num(setPercent)} /></label>
              <label class="grid gap-1"><Label>When the shape differs</Label>
                <select class={input} value={fit} onChange={(e) => setFit((e.target as HTMLSelectElement).value as Fit)}>
                  <option value="contain">Fit inside, keep shape</option>
                  <option value="cover">Fill exactly, crop the edges</option>
                  <option value="pad">Fit exactly, add bars</option>
                  <option value="stretch">Stretch to the exact size</option>
                </select>
                {fit === 'pad' && <span class="flex items-center gap-2 text-sm">Bar colour <input type="color" value={padColor} onInput={(e) => setPadColor((e.target as HTMLInputElement).value)} />
                  <button type="button" class={btn} onClick={() => setPadColor('transparent')}>Transparent</button></span>}
              </label>
            </>)}
            {has('crop') && (
              <div class="grid grid-cols-2 gap-2">
                {(['x', 'y', 'width', 'height'] as const).map((k) => (
                  <label key={k} class="grid gap-1"><Label>{k === 'x' ? 'Left' : k === 'y' ? 'Top' : k === 'width' ? 'Width' : 'Height'} (px)</Label>
                    <input type="number" class={input} value={crop[k]} onInput={(e) => setCrop({ ...crop, [k]: Math.max(0, Number((e.target as HTMLInputElement).value) || 0) })} /></label>
                ))}
              </div>
            )}
            {has('rotate') && (
              <div class="grid gap-1"><Label>Rotate</Label>
                <div class="flex gap-2">{[90, 180, 270].map((d) => <button key={d} type="button" class={rotate === d ? btnPrimary : btn} onClick={() => setRotate(d)}>{d}°</button>)}</div></div>
            )}
            {has('flip') && (
              <div class="grid gap-1"><Label>Flip</Label>
                <label class="flex items-center gap-2 text-sm"><input type="checkbox" checked={flipX} onChange={(e) => setFlipX((e.target as HTMLInputElement).checked)} />Horizontal (mirror)</label>
                <label class="flex items-center gap-2 text-sm"><input type="checkbox" checked={flipY} onChange={(e) => setFlipY((e.target as HTMLInputElement).checked)} />Vertical (upside down)</label></div>
            )}
            {has('filter') && filterName && (
              <label class="grid gap-1"><Label>Strength: {amount}{filterName === 'blur' ? 'px' : '%'}</Label>
                <input type="range" min={0} max={filterName === 'blur' ? 40 : ['brightness', 'contrast', 'saturate'].includes(filterName) ? 300 : 100} value={amount} onInput={num(setAmount)} /></label>
            )}
            <button type="button" class={btnPrimary} disabled={busy} onClick={run}>{busy ? (items.length > 1 ? `Working… ${done + 1} of ${items.length}` : 'Working…') : items.length > 1 ? `${String(params.action ?? 'Convert')} all ${items.length}` : String(params.action ?? 'Convert')}</button>
            <button type="button" class={btn} onClick={() => { setItems([]); setResults([]); }}>Clear</button>
          </div>
        </div>
      )}

      {results.length > 0 && first && results[0] && (
        <Compare before={first.preview} after={results[0].url} />
      )}
      {results.length > 0 && (
        <div class="grid gap-2">
          <div class="flex items-center justify-between"><Label>Results</Label>
            {results.length > 1 && <button type="button" class={btnPrimary} onClick={() => saveZip(results)}>Download all {results.length} as ZIP</button>}</div>
          <ul class="grid gap-2">
            {results.map((r) => (
              <li key={r.url} class="flex flex-wrap items-center gap-3 rounded-lg border border-zinc-200 dark:border-zinc-800 p-2">
                <img src={r.url} alt="" class="h-12 w-12 object-contain" />
                <span class="text-sm grow">{r.name}<br /><span class="text-xs text-zinc-500">{formatBytes(r.before)} → {formatBytes(r.blob.size)}{r.blob.size < r.before ? ` (${Math.round((1 - r.blob.size / r.before) * 100)}% smaller)` : ''}{r.note ? ` · ${r.note}` : ''}</span></span>
                <a class={btnPrimary} href={r.url} download={r.name}>Download</a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** One ZIP for a batch: browsers block a long run of separate downloads. Names are made unique. */
async function saveZip(results: { name: string; blob: Blob }[]) {
  const used = new Map<string, number>();
  const files: Record<string, Uint8Array> = {};
  for (const r of results) {
    const n = used.get(r.name) ?? 0;
    used.set(r.name, n + 1);
    const name = n ? r.name.replace(/(\.[^.]+)?$/, (ext) => `-${n + 1}${ext}`) : r.name;
    files[name] = new Uint8Array(await r.blob.arrayBuffer());
  }
  saveBlob(new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' }), 'kiwiface-images.zip');
}
