import { useEffect, useMemo, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import FilePicker from './FilePicker';
import { loadImage, renderImage, saveBlob, type LoadedImage } from './render';
import { filterCss, fitSize, formatBytes, formatFromMime, outputName, type FilterName, type ImageFormat } from './plan';
import { btn, btnPrimary, ErrorNote, input, Label } from '../../components/ui';

type Control = 'quality' | 'resize' | 'crop' | 'rotate' | 'flip' | 'filter' | 'format';

interface Item { file: File; img: LoadedImage; preview: string }
interface Result { name: string; blob: Blob; url: string; before: number }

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
  const [format, setFormat] = useState<ImageFormat | 'keep'>((params.output as ImageFormat | 'keep') ?? 'keep');
  const [quality, setQuality] = useState(Number(params.quality ?? 80));
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [percent, setPercent] = useState(0);
  const [keepAspect, setKeepAspect] = useState(true);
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
    for (const it of items) {
      try {
        const fmt = targetFormat(it);
        const base = has('crop') ? { width: crop.width, height: crop.height } : { width: it.img.width, height: it.img.height };
        const size = has('resize') ? fitSize(base.width, base.height, { width, height, percent, keepAspect }) : base;
        const blob = await renderImage(it.img, {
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
        <div class="grid gap-4 md:grid-cols-[1fr_280px]">
          <div class="grid gap-2 content-start">
            <div class="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[conic-gradient(#eee_25%,#fff_0_50%,#eee_0_75%,#fff_0)] bg-[length:16px_16px] grid place-items-center p-2 min-h-48">
              <img src={first.preview} alt="Preview" class="max-h-80 max-w-full transition" style={previewStyle} />
            </div>
            <p class="text-xs text-zinc-500">{items.length} image{items.length > 1 ? 's' : ''} · first is {first.img.width}×{first.img.height}px, {formatBytes(first.file.size)}</p>
          </div>

          <div class="grid gap-3 content-start">
            {has('format') && (
              <label class="grid gap-1"><Label>Save as</Label>
                <select class={input} value={format} onChange={(e) => setFormat((e.target as HTMLSelectElement).value as ImageFormat | 'keep')}>
                  <option value="keep">Same as original</option>
                  {FORMATS.map((f) => <option key={f} value={f}>{f === 'jpeg' ? 'JPG' : f.toUpperCase()}</option>)}
                </select></label>
            )}
            {has('quality') && (
              <label class="grid gap-1"><Label>Quality: {quality}%</Label>
                <input type="range" min={10} max={100} value={quality} onInput={num(setQuality)} />
                <span class="text-xs text-zinc-500">Affects JPG and WebP. PNG is always lossless.</span></label>
            )}
            {has('resize') && (<>
              <div class="flex gap-2">
                <label class="grid gap-1 w-1/2"><Label>Width</Label><input type="number" class={input} value={width || ''} placeholder="auto" onInput={num(setWidth)} /></label>
                <label class="grid gap-1 w-1/2"><Label>Height</Label><input type="number" class={input} value={height || ''} placeholder="auto" onInput={num(setHeight)} /></label>
              </div>
              <label class="grid gap-1"><Label>Or scale (%)</Label><input type="number" class={input} value={percent || ''} placeholder="e.g. 50" onInput={num(setPercent)} /></label>
              <label class="flex items-center gap-2 text-sm"><input type="checkbox" checked={keepAspect} onChange={(e) => setKeepAspect((e.target as HTMLInputElement).checked)} />Keep aspect ratio</label>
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
            <button type="button" class={btnPrimary} disabled={busy} onClick={run}>{busy ? 'Working…' : String(params.action ?? 'Convert')}</button>
            <button type="button" class={btn} onClick={() => { setItems([]); setResults([]); }}>Clear</button>
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div class="grid gap-2">
          <div class="flex items-center justify-between"><Label>Results</Label>
            {results.length > 1 && <button type="button" class={btn} onClick={() => results.forEach((r, i) => setTimeout(() => saveBlob(r.blob, r.name), i * 300))}>Download all</button>}</div>
          <ul class="grid gap-2">
            {results.map((r) => (
              <li key={r.url} class="flex flex-wrap items-center gap-3 rounded-lg border border-zinc-200 dark:border-zinc-800 p-2">
                <img src={r.url} alt="" class="h-12 w-12 object-contain" />
                <span class="text-sm grow">{r.name}<br /><span class="text-xs text-zinc-500">{formatBytes(r.before)} → {formatBytes(r.blob.size)}{r.blob.size < r.before ? ` (${Math.round((1 - r.blob.size / r.before) * 100)}% smaller)` : ''}</span></span>
                <a class={btnPrimary} href={r.url} download={r.name}>Download</a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
