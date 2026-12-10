import { useEffect, useRef, useState } from 'preact/hooks';
import { searchTools, type SearchEntry } from '../lib/search';

let cache: Promise<SearchEntry[]> | null = null;
export const loadIndex = (): Promise<SearchEntry[]> => (cache ??= fetch('/search-index.json').then((r) => r.json()));

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [list, setList] = useState<SearchEntry[]>([]);
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(true); }
      if (e.key === 'Escape') setOpen(false);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    loadIndex().then((idx) => setList(q ? searchTools(idx, q, 12) : idx.slice(0, 12)));
    setSel(0);
  }, [open, q]);

  const go = (e?: SearchEntry) => { if (e) location.href = `/tools/${e.slug}/`; };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        class="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer">
        Search tools <kbd class="ml-2 text-xs">⌘K</kbd>
      </button>
      {open && (
        <div class="fixed inset-0 z-50 bg-black/40 flex items-start justify-center pt-24 px-4" onClick={() => setOpen(false)}>
          <div role="dialog" aria-label="Search tools" class="w-full max-w-xl rounded-xl bg-white dark:bg-zinc-900 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <input ref={inputRef} value={q} placeholder="Search tools…" aria-label="Search"
              class="w-full rounded-t-xl bg-transparent px-4 py-3 outline-none border-b border-zinc-200 dark:border-zinc-800"
              onInput={(e) => setQ((e.target as HTMLInputElement).value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, list.length - 1)); }
                if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                if (e.key === 'Enter') go(list[sel]);
              }} />
            <ul class="max-h-96 overflow-auto py-2">
              {list.length === 0 && <li class="px-4 py-2 text-sm text-zinc-500">No tools found</li>}
              {list.map((e, i) => (
                <li key={e.slug}><a href={`/tools/${e.slug}/`} class={`block px-4 py-2 ${i === sel ? 'bg-kiwi-50 dark:bg-kiwi-900' : ''}`}>
                  <span class="font-medium">{e.title}</span> <span class="text-sm text-zinc-500">{e.summary}</span>
                </a></li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
