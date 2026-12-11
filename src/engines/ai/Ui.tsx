import { useEffect, useRef, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import FilePicker from '../image/FilePicker';
import { saveBlob } from '../image/render';
import { btn, btnPrimary, ErrorNote, input, Label } from '../../components/ui';
import { DOWNLOAD_MB, UPSCALE_MAX, scaleToFit, type AiEvent, type AiRequest, type Task } from './types';

interface Out { blob: Blob; url: string; name: string }
type Status = { phase: 'download' | 'prepare' | 'run'; loaded?: number; total?: number } | null;

let worker: Worker | null = null;
const getWorker = () => (worker ??= new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }));

function runTask(req: AiRequest, onStatus: (s: Status) => void): Promise<Blob[]> {
  const w = getWorker();
  return new Promise((resolve, reject) => {
    w.onmessage = (e: MessageEvent<AiEvent>) => {
      const m = e.data;
      if (m.type === 'progress') onStatus(m);
      else if (m.type === 'done') resolve(m.blobs);
      else reject(new Error(m.message));
    };
    w.onerror = (e) => reject(new Error(e.message || 'The AI worker stopped. Reload the page and try again.'));
    w.postMessage(req);
  });
}

const stem = (n: string) => n.replace(/\.[^.]+$/, '') || 'image';
const mb = (n: number) => `${Math.round(n / 1e6).toLocaleString()} MB`;

export default function AiTool({ params }: EngineProps) {
  const task = params.task as Task;
  const [gpu, setGpu] = useState<boolean | null>(null);
  const [prompt, setPrompt] = useState(String(params.placeholder ?? ''));
  const [count, setCount] = useState(2);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e6));
  const [scale, setScale] = useState<2 | 4>(2);
  const [file, setFile] = useState<{ f: File; url: string; w: number; h: number } | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [outs, setOuts] = useState<Out[]>([]);
  const started = useRef(false);

  useEffect(() => {
    const nav = navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } };
    (nav.gpu ? nav.gpu.requestAdapter().then((a) => !!a).catch(() => false) : Promise.resolve(false)).then(setGpu);
  }, []);
  useEffect(() => () => outs.forEach((o) => URL.revokeObjectURL(o.url)), [outs]);

  async function pick(files: File[]) {
    const f = files[0];
    setErr(''); setOuts([]);
    try {
      const bmp = await createImageBitmap(f);
      setFile({ f, url: URL.createObjectURL(f), w: bmp.width, h: bmp.height });
      bmp.close();
    } catch { setErr(`${f.name} is not an image this browser can open.`); }
  }

  async function shrink(f: File, w: number, h: number): Promise<Blob> {
    const size = scaleToFit(w, h, UPSCALE_MAX);
    if (size.width === w && size.height === h) return f;
    const bmp = await createImageBitmap(f, { resizeWidth: size.width, resizeHeight: size.height, resizeQuality: 'high' });
    const c = new OffscreenCanvas(size.width, size.height);
    c.getContext('2d')!.drawImage(bmp, 0, 0);
    return c.convertToBlob({ type: 'image/png' });
  }

  async function go() {
    setErr(''); setOuts([]); setBusy(true); setStatus(null); started.current = true;
    try {
      let req: AiRequest;
      if (task === 'txt2img') {
        if (!prompt.trim()) throw new Error('Describe the picture you want first.');
        req = { task, prompt: prompt.trim(), seed, count };
      } else {
        if (!file) return;
        req = task === 'upscale' ? { task, image: await shrink(file.f, file.w, file.h), scale } : { task, image: file.f };
      }
      const blobs = await runTask(req, setStatus);
      const base = task === 'txt2img' ? prompt.trim().slice(0, 40).replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') || 'kiwiface' : stem(file!.f.name);
      const suffix = { txt2img: '', 'remove-bg': '-no-background', upscale: `-${scale}x`, depth: '-depth' }[task];
      setOuts(blobs.map((blob, i) => ({ blob, url: URL.createObjectURL(blob), name: `${base}${suffix}${blobs.length > 1 ? `-${i + 1}` : ''}.png` })));
      if (task === 'txt2img') setSeed((s) => s + count);
    } catch (e) { setErr((e as Error).message); }
    finally { setBusy(false); setStatus(null); }
  }

  const needsGpu = task === 'txt2img';
  const tooBig = task === 'upscale' && file && Math.max(file.w, file.h) > UPSCALE_MAX;

  return (
    <div class="grid gap-4">
      {needsGpu && gpu === false && (
        <ErrorNote>This browser has no WebGPU, which this tool needs. Open KiwiFace in Chrome or Edge on a laptop or desktop computer.</ErrorNote>
      )}
      {!needsGpu && gpu === false && (
        <p class="text-sm text-zinc-500">No WebGPU here, so this runs on your processor. It still works, just slower.</p>
      )}

      {task === 'txt2img' ? (
        <div class="grid gap-3">
          <label class="grid gap-1"><Label>Describe the picture</Label>
            <textarea class={`${input} min-h-24 text-base`} value={prompt} placeholder="A red fox in a snowy forest at sunrise, soft light, detailed"
              onInput={(e) => setPrompt((e.target as HTMLTextAreaElement).value)}
              onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !busy) go(); }} /></label>
          <div class="flex flex-wrap items-end gap-3">
            <label class="grid gap-1"><Label>Pictures</Label>
              <select class={input} value={count} onChange={(e) => setCount(Number((e.target as HTMLSelectElement).value))}>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
            <label class="grid gap-1"><Label>Seed</Label>
              <input type="number" class={`${input} w-32`} value={seed} onInput={(e) => setSeed(Number((e.target as HTMLInputElement).value) || 0)} /></label>
            <button type="button" class={btn} onClick={() => setSeed(Math.floor(Math.random() * 1e6))}>New seed</button>
            <button type="button" class={btnPrimary} disabled={busy || gpu === false} onClick={go}>{busy ? 'Working…' : 'Generate'}</button>
          </div>
          <p class="text-xs text-zinc-500">Same prompt and seed give the same picture. Pictures are 512×512.</p>
        </div>
      ) : (
        <div class="grid gap-3">
          {!file ? <FilePicker accept="image/*" onFiles={pick} /> : (
            <div class="flex flex-wrap items-center gap-3">
              <img src={file.url} alt="Your image" class="h-20 w-20 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800" />
              <span class="text-sm grow">{file.f.name}<br /><span class="text-zinc-500">{file.w}×{file.h}px</span></span>
              {task === 'upscale' && (
                <div class="flex gap-2">{([2, 4] as const).map((s) => <button key={s} type="button" class={scale === s ? btnPrimary : btn} onClick={() => setScale(s)}>{s}×</button>)}</div>
              )}
              <button type="button" class={btnPrimary} disabled={busy} onClick={go}>{busy ? 'Working…' : String(params.action ?? 'Start')}</button>
              <button type="button" class={btn} disabled={busy} onClick={() => { setFile(null); setOuts([]); }}>Another image</button>
            </div>
          )}
          {tooBig && <p class="text-sm text-zinc-500">Images are first scaled to {UPSCALE_MAX}px on the longest side, so upscaling stays fast and fits in memory.</p>}
        </div>
      )}

      {!started.current && (
        <p class="text-sm text-zinc-500">The first run downloads the AI model (about {DOWNLOAD_MB[task].toLocaleString()} MB) from Hugging Face and keeps it in your browser. After that it works offline. Your {task === 'txt2img' ? 'prompts' : 'pictures'} never leave this device.</p>
      )}

      {busy && <StatusBar status={status} />}
      {err && <ErrorNote>{err}</ErrorNote>}

      {outs.length > 0 && (
        <section class="grid gap-3 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
          <ul class={`grid gap-3 ${outs.length > 1 ? 'sm:grid-cols-2' : ''}`}>
            {outs.map((o) => (
              <li key={o.url} class="grid gap-2">
                <div class="rounded-lg overflow-hidden bg-[conic-gradient(#e5e5e5_25%,#fff_0_50%,#e5e5e5_0_75%,#fff_0)] bg-[length:16px_16px] grid place-items-center">
                  <img src={o.url} alt={task === 'txt2img' ? prompt : 'Result'} class="max-h-[512px] max-w-full" />
                </div>
                <button type="button" class={btnPrimary} onClick={() => saveBlob(o.blob, o.name)}>Download {o.name.endsWith('.png') ? 'PNG' : ''}</button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {task === 'txt2img' && <p class="text-xs text-zinc-500">Powered by Stability AI. Model: SD-Turbo under the Stability AI Community License.</p>}
    </div>
  );
}

function StatusBar({ status }: { status: Status }) {
  const frac = status?.total ? Math.min(1, (status.loaded ?? 0) / status.total) : null;
  const text = !status ? 'Starting…'
    : status.phase === 'download' ? `Downloading the model: ${mb(status.loaded ?? 0)} of ${mb(status.total ?? 0)}. This happens once.`
    : status.phase === 'prepare' ? 'Loading the model into your graphics card…'
    : status.total ? `Generating ${status.loaded} of ${status.total}…` : 'Working on your device…';
  return (
    <div class="grid gap-1" aria-live="polite">
      <div class="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
        {frac === null ? <div class="h-full w-1/3 bg-kiwi-500 animate-pulse" /> : <div class="h-full bg-kiwi-500 transition-[width]" style={{ width: `${Math.round(frac * 100)}%` }} />}
      </div>
      <p class="text-sm text-zinc-500">{text}</p>
    </div>
  );
}
