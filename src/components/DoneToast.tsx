import { useEffect, useState } from 'preact/hooks';
import { formatBytes, type SavedEvent } from '../lib/handoff';
import { toolsForFile } from '../lib/detect';
import { sharePage } from '../lib/share';
import type { SearchEntry } from '../lib/search';
import { loadIndex } from './CommandPalette';

// Shown after a tool saves a file: proof it stayed on the device, the next
// tools that open the same file (it carries over), and a share button.
export default function DoneToast({ slug, title }: { slug: string; title: string }) {
  const [ev, setEv] = useState<SavedEvent | null>(null);
  const [next, setNext] = useState<SearchEntry[]>([]);
  const [shared, setShared] = useState('');

  useEffect(() => {
    const on = async (e: Event) => {
      const d = (e as CustomEvent<SavedEvent>).detail;
      setEv(d); setShared('');
      setNext(toolsForFile(await loadIndex(), d).filter((t) => t.slug !== slug).slice(0, 5));
    };
    addEventListener('kiwi:saved', on);
    return () => removeEventListener('kiwi:saved', on);
  }, [slug]);

  if (!ev) return null;
  return (
    <div role="status" class="kiwi-toast fixed z-50 bottom-4 left-1/2 -translate-x-1/2 w-[min(560px,calc(100vw-2rem))] rounded-2xl border border-kiwi-500/50 bg-paper shadow-[0_20px_50px_-20px_rgba(20,60,20,0.45)] p-4 grid gap-3">
      <div class="flex items-start gap-3">
        <span class="grid place-items-center size-9 shrink-0 rounded-full bg-kiwi-600 text-white text-lg" aria-hidden="true">✓</span>
        <div class="flex-1 min-w-0">
          <p class="font-semibold truncate">Saved {ev.name} <span class="text-mute font-normal">· {formatBytes(ev.size)}</span></p>
          <p class="text-sm text-mute">Made on your device. 0 bytes uploaded.{ev.stats.files > 1 && ` You've made ${ev.stats.files} files here.`}</p>
        </div>
        <button type="button" class="p-1 -m-1 text-mute hover:text-ink cursor-pointer" aria-label="Close" onClick={() => setEv(null)}>✕</button>
      </div>
      {next.length > 0 && (
        <div>
          <p class="text-sm font-medium mb-1.5">Keep going with this file</p>
          <ul class="flex flex-wrap gap-1.5">
            {next.map((t) => <li key={t.slug}><a class="inline-block rounded-full border border-line bg-panel px-3 py-1 text-sm hover:border-kiwi-500 hover:bg-kiwi-50 dark:hover:bg-kiwi-900" href={`/tools/${t.slug}/?file=last`}>{t.title}</a></li>)}
          </ul>
        </div>
      )}
      <div class="flex items-center gap-3 border-t border-line pt-3">
        <p class="flex-1 text-sm">Free for everyone. Tell a friend?</p>
        <button type="button" class="rounded-lg bg-kiwi-600 text-white px-3 py-1.5 text-sm font-semibold hover:bg-kiwi-700 cursor-pointer"
          onClick={async () => setShared(await sharePage(title))}>{shared === 'copied' ? 'Link copied ✓' : shared === 'shared' ? 'Thanks! ✓' : 'Share this tool'}</button>
      </div>
    </div>
  );
}
