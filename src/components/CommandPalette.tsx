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
    const onOpen = () => setOpen(true);
    addEventListener('keydown', onKey);
    addEventListener('kiwi:search', onOpen);
    return () => { removeEventListener('keydown', onKey); removeEventListener('kiwi:search', onOpen); };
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
        class="hidden md:flex w-full max-w-lg items-center gap-2.5 rounded-full border-2 border-seed bg-panel px-4 h-10 text-[15px] text-mute hover:bg-core dark:hover:bg-panel cursor-pointer">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <span class="flex-1 text-left">Search tools, like "compress pdf"</span>
        <kbd class="rounded-md border border-line bg-paper px-1.5 text-xs font-sans">⌘K</kbd>
      </button>
      {open && (
        <div class="fixed inset-0 z-50 bg-seed/50 flex items-start justify-center pt-20 px-4" onClick={() => setOpen(false)}>
          <div role="dialog" aria-label="Search tools" class="board w-full max-w-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <input ref={inputRef} value={q} placeholder="What do you want to do?" aria-label="Search"
              class="w-full bg-transparent px-5 py-4 text-xl outline-none border-b-2 border-seed"
              onInput={(e) => setQ((e.target as HTMLInputElement).value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, list.length - 1)); }
                if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                if (e.key === 'Enter') go(list[sel]);
              }} />
            <ul class="max-h-96 overflow-auto py-2">
              {list.length === 0 && <li class="px-4 py-2 text-sm text-zinc-500">No tools found</li>}
              {list.map((e, i) => (
                <li key={e.slug}><a href={`/tools/${e.slug}/`} class={`block px-4 py-2 ${i === sel ? 'bg-core dark:bg-lime' : ''}`}>
                  <span class="font-medium">{e.title}</span> <span class="block text-sm text-mute truncate">{e.summary}</span>
                </a></li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
