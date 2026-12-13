import { useState } from 'preact/hooks';

const box = 'rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[conic-gradient(#eee_25%,#fff_0_50%,#eee_0_75%,#fff_0)] bg-[length:16px_16px]';
const tag = 'absolute top-2 rounded px-2 py-0.5 text-xs text-white pointer-events-none';

/**
 * Before/after view. Same shape: a slider to wipe between them (arrow keys work on the slider).
 * Different shape (cropped or padded): the two side by side.
 */
export default function Compare({ before, after }: { before: string; after: string }) {
  const [pos, setPos] = useState(50);
  const [ratio, setRatio] = useState<{ a?: number; b?: number }>({});
  const load = (k: 'a' | 'b') => (e: Event) => { const i = e.target as HTMLImageElement; setRatio((r) => ({ ...r, [k]: i.naturalWidth / i.naturalHeight })); };
  const differ = ratio.a && ratio.b && Math.abs(ratio.a / ratio.b - 1) > 0.02;

  if (differ) {
    return (
      <figure class="grid gap-1">
        <div class="grid grid-cols-2 gap-2">
          <div class={`relative grid place-items-center p-1 ${box}`}><img src={before} alt="Before" class="max-h-72 max-w-full object-contain" /><span class={`${tag} left-2 bg-black/60`}>Before</span></div>
          <div class={`relative grid place-items-center p-1 ${box}`}><img src={after} alt="After" class="max-h-72 max-w-full object-contain" /><span class={`${tag} right-2 bg-kiwi-600`}>After</span></div>
        </div>
      </figure>
    );
  }
  return (
    <figure class="grid gap-1">
      <div class={`relative overflow-hidden select-none ${box}`}>
        <img src={after} alt="After" onLoad={load('b')} class="block w-full max-h-[480px] object-contain" draggable={false} />
        <img src={before} alt="Before" onLoad={load('a')} class="absolute inset-0 w-full h-full object-contain" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} draggable={false} />
        <div class="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(0,0,0,.3)] pointer-events-none" style={{ left: `${pos}%` }} />
        <span class={`${tag} left-2 bg-black/60`}>Before</span>
        <span class={`${tag} right-2 bg-kiwi-600`}>After</span>
        <input type="range" min={0} max={100} value={pos} aria-label="Compare before and after" class="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          onInput={(e) => setPos(Number((e.target as HTMLInputElement).value))} />
      </div>
      <figcaption class="text-xs text-zinc-500">Drag across the picture to compare the original with the result.</figcaption>
    </figure>
  );
}
