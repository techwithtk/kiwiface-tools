import { useState } from 'preact/hooks';
import { toolsForFile } from '../lib/detect';
import type { SearchEntry } from '../lib/search';
import { loadIndex } from './CommandPalette';

export default function DropZone() {
  const [over, setOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [matches, setMatches] = useState<SearchEntry[]>([]);

  async function take(f?: File | null) {
    if (!f) return;
    setFile(f);
    setMatches(toolsForFile(await loadIndex(), f).slice(0, 12));
  }

  return (
    <div class="grid gap-3">
      <label
        class={`grid place-items-center gap-1 rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition ${over ? 'border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900' : 'border-zinc-300 dark:border-zinc-700'}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer?.files[0]); }}>
        <span class="text-lg font-medium">Drop any file</span>
        <span class="text-sm text-zinc-500">We'll suggest tools for it. Nothing leaves your device.</span>
        <input type="file" class="sr-only" onChange={(e) => take((e.target as HTMLInputElement).files?.[0])} />
      </label>
      {file && (
        <div class="text-sm">
          {matches.length ? (
            <ul class="flex flex-wrap gap-2">
              {matches.map((m) => <li key={m.slug}><a class="rounded-full bg-kiwi-100 dark:bg-kiwi-900 px-3 py-1 hover:underline" href={`/tools/${m.slug}/`}>{m.title}</a></li>)}
            </ul>
          ) : <p class="text-zinc-500">No tools for <strong>{file.name}</strong> yet. More file types are coming.</p>}
        </div>
      )}
    </div>
  );
}
