import { useState } from 'preact/hooks';
import { toolsForFile } from '../lib/detect';
import type { SearchEntry } from '../lib/search';
import { loadIndex } from './CommandPalette';
import { saveHandoff } from '../lib/handoff';

// Seeds sit on two rings around the core, each pointing outward like a real slice.
const SEEDS = Array.from({ length: 34 }, (_, i) => {
  const ring = i % 2;
  const a = (i / 34) * Math.PI * 2 + ring * 0.09;
  const r = ring ? 58 : 46;
  return { x: 100 + Math.cos(a) * r, y: 100 + Math.sin(a) * r, deg: (a * 180) / Math.PI };
});

function KiwiSlice() {
  return (
    <svg viewBox="0 0 200 200" class="w-full h-auto drop-shadow-[0_18px_30px_rgba(60,80,20,0.25)]" aria-hidden="true">
      <defs>
        <radialGradient id="flesh" cx="50%" cy="50%" r="50%">
          <stop offset="0.22" stop-color="#f7fee7" />
          <stop offset="0.45" stop-color="#bef264" />
          <stop offset="0.9" stop-color="#4ade80" />
          <stop offset="1" stop-color="#22c55e" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="98" fill="#7a5a36" />
      <circle cx="100" cy="100" r="91" fill="#86efac" />
      <circle cx="100" cy="100" r="88" fill="url(#flesh)" />
      <g stroke="#f0fdf4" stroke-opacity="0.55" stroke-width="1">
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return <line key={i} x1={100 + Math.cos(a) * 30} y1={100 + Math.sin(a) * 30} x2={100 + Math.cos(a) * 84} y2={100 + Math.sin(a) * 84} />;
        })}
      </g>
      <g class="kiwi-seeds">
        {SEEDS.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y} rx="4.2" ry="2.1" fill="#231a10" transform={`rotate(${s.deg} ${s.x} ${s.y})`} />)}
      </g>
      <ellipse cx="100" cy="100" rx="24" ry="20" fill="#ffffff" />
    </svg>
  );
}

export default function DropZone() {
  const [over, setOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [matches, setMatches] = useState<SearchEntry[]>([]);

  async function take(f?: File | null) {
    if (!f) return;
    setFile(f);
    saveHandoff({ name: f.name, type: f.type, blob: f, from: 'home', at: Date.now() });
    setMatches(toolsForFile(await loadIndex(), f).slice(0, 10));
  }

  return (
    <div class="grid gap-4 justify-items-center">
      <label
        data-over={String(over)}
        class="kiwi-drop relative block w-full max-w-[240px] sm:max-w-[340px] cursor-pointer rounded-full focus-within:outline-2 focus-within:outline-kiwi-500 focus-within:outline-offset-4"
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer?.files[0]); }}>
        <KiwiSlice />
        <input type="file" class="sr-only" onChange={(e) => take((e.target as HTMLInputElement).files?.[0])} />
        <span class="sr-only">Choose a file</span>
      </label>
      <div class="text-center">
        <p class="text-2xl font-bold tracking-tight" style="font-stretch: 85%">{over ? 'Let go to drop it' : 'Drop any file on the kiwi'}</p>
        <p class="text-mute">Pick a tool and your file opens in it. It never leaves your device.</p>
      </div>
      {file && (
        <div class="w-full max-w-md text-center text-sm" aria-live="polite">
          {matches.length ? (
            <>
              <p class="mb-2 text-mute">Tools for <strong class="text-ink">{file.name}</strong></p>
              <ul class="flex flex-wrap justify-center gap-2">
                {matches.map((m) => <li key={m.slug}><a class="inline-block rounded-full border border-line bg-panel px-3 py-1 hover:border-kiwi-500 hover:bg-kiwi-50" href={`/tools/${m.slug}/?file=last`}>{m.title}</a></li>)}
              </ul>
            </>
          ) : <p class="text-mute">No tools open <strong class="text-ink">{file.name}</strong> yet.</p>}
        </div>
      )}
    </div>
  );
}
