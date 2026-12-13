import { useEffect, useRef } from 'preact/hooks';
import { saveBlob } from '../image/render';
import { btn, btnPrimary, input, Label } from '../../components/ui';
import { toBlob } from './render';

// ---------- small widgets ----------

export const Range = ({ label, value, set, min, max, step = 1, show }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number; show?: string }) => (
  <label class="grid gap-1 min-w-44"><Label>{label}: {show ?? value}</Label><input type="range" min={min} max={max} step={step} value={value} onInput={(e) => set(Number((e.target as HTMLInputElement).value))} /></label>
);
export const Select = ({ label, value, set, opts }: { label: string; value: string; set: (v: string) => void; opts: [string, string][] }) => (
  <label class="grid gap-1"><Label>{label}</Label><select class={input} value={value} onChange={(e) => set((e.target as HTMLSelectElement).value)}>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
);
export const Text = ({ label, value, set, rows = 1, placeholder }: { label: string; value: string; set: (v: string) => void; rows?: number; placeholder?: string }) => (
  <label class="grid gap-1 min-w-0"><Label>{label}</Label>
    {rows > 1
      ? <textarea class={`${input} w-full leading-relaxed`} rows={rows} value={value} placeholder={placeholder} onInput={(e) => set((e.target as HTMLTextAreaElement).value)} />
      : <input class={`${input} w-full`} value={value} placeholder={placeholder} onInput={(e) => set((e.target as HTMLInputElement).value)} />}
  </label>
);
export const Swatches = ({ label, value, set, list }: { label: string; value: string; set: (v: string) => void; list: string[] }) => (
  <div class="grid gap-1"><Label>{label}</Label>
    <div class="flex flex-wrap items-center gap-1.5">
      {list.map((c) => <button key={c} type="button" aria-label={c} title={c} onClick={() => set(c)} class={`size-7 rounded-full border-2 cursor-pointer ${value === c ? 'border-kiwi-600 ring-2 ring-kiwi-500/40' : 'border-zinc-300'}`} style={{ background: c }} />)}
      <label class="size-7 rounded-full border-2 border-dashed border-zinc-400 grid place-items-center cursor-pointer text-xs" title="Any colour">+<input type="color" class="sr-only" value={value.startsWith('#') ? value : '#ffffff'} onInput={(e) => set((e.target as HTMLInputElement).value)} /></label>
    </div>
  </div>
);

export function Canvas({ canvas, alt }: { canvas: HTMLCanvasElement | null; alt: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = host.current; if (!h || !canvas) return;
    canvas.className = 'max-w-full max-h-[560px] h-auto w-auto rounded-lg shadow';
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', alt);
    h.replaceChildren(canvas);
  }, [canvas]);
  return <div ref={host} class="grid place-items-center rounded-xl bg-zinc-100 dark:bg-zinc-900 p-3 min-h-40" />;
}

export function Saves({ canvas, name }: { canvas: HTMLCanvasElement | null; name: string }) {
  if (!canvas) return null;
  return (
    <div class="flex flex-wrap gap-2">
      <button type="button" class={btnPrimary} onClick={async () => saveBlob(await toBlob(canvas, 'image/jpeg', 0.92), `${name}.jpg`)}>Download JPG</button>
      <button type="button" class={btn} onClick={async () => saveBlob(await toBlob(canvas), `${name}.png`)}>Download PNG</button>
    </div>
  );
}

