import { useEffect, useRef, useState } from 'preact/hooks';
import { loadHandoff, matchesAccept } from '../../lib/handoff';
import { pastedFiles, prepareFiles, withHeic } from '../../lib/heic';

interface Props { accept?: string; multiple?: boolean; onFiles: (files: File[]) => void; label?: string }

// A file carried over from the previous tool (?file=last) is used once, by the first picker that accepts it.
let carried = false;
// Ctrl+V / Cmd+V goes to the first picker on the page that accepts the pasted file.
const pickers: { accept?: string; take: (f: File[]) => void }[] = [];
let listening = false;
function onPaste(e: ClipboardEvent) {
  const el = document.activeElement as HTMLElement | null;
  if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && (el as HTMLInputElement).type !== 'file' && (el as HTMLInputElement).type !== 'range')) return;
  const files = pastedFiles(e);
  if (!files.length) return;
  const p = pickers.find((x) => files.some((f) => matchesAccept(withHeic(x.accept), f)));
  if (!p) return;
  e.preventDefault();
  p.take(files.filter((f) => matchesAccept(withHeic(p.accept), f)));
}

export default function FilePicker({ accept, multiple, onFiles, label }: Props) {
  const [over, setOver] = useState(false);
  const [from, setFrom] = useState('');
  const [note, setNote] = useState('');

  async function take(raw: File[]) {
    const list = multiple ? raw : raw.slice(0, 1);
    try {
      if (list.some((f) => /\.(heic|heif)$/i.test(f.name) || /hei[cf]/i.test(f.type))) setNote('Converting your iPhone photo (HEIC) to JPG on your device…');
      const ready = await prepareFiles(list, accept);
      setNote('');
      onFiles(ready);
    } catch {
      setNote('This HEIC photo could not be read. On iPhone, set Settings → Camera → Formats → Most Compatible, or share the photo as JPG.');
    }
  }

  const latest = useRef(take);
  latest.current = take;
  useEffect(() => {
    const me = { accept, take: (f: File[]) => void latest.current(f) };
    pickers.push(me);
    if (!listening) { document.addEventListener('paste', onPaste); listening = true; }
    return () => { pickers.splice(pickers.indexOf(me), 1); };
  }, []);

  useEffect(() => {
    if (carried || !new URLSearchParams(location.search).has('file')) return;
    carried = true;
    history.replaceState(null, '', location.pathname + location.hash);
    loadHandoff().then((h) => {
      if (!h || !matchesAccept(accept, h)) return;
      setFrom(h.name);
      onFiles([new File([h.blob], h.name, { type: h.type, lastModified: h.at })]);
    });
  }, []);

  return (
    <div class="grid gap-2">
      {note && <p class="rounded-lg bg-zinc-100 dark:bg-zinc-800 px-3 py-2 text-sm" role="status">{note}</p>}
      {from && <p class="rounded-lg bg-kiwi-50 dark:bg-kiwi-900 text-kiwi-800 dark:text-kiwi-100 px-3 py-2 text-sm" role="status">Opened <strong>{from}</strong> from your last step.</p>}
      <label
        class={`grid place-items-center gap-1 rounded-2xl border-[2.5px] border-dashed p-10 text-center cursor-pointer ${over ? 'border-seed bg-core dark:bg-kiwi-900' : 'border-seed/50 bg-paper hover:bg-core/60 dark:hover:bg-zinc-800'}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); const f = [...(e.dataTransfer?.files ?? [])]; if (f.length) void take(f); }}>
        <span class="font-medium">{label ?? (multiple ? 'Drop images here or click to choose' : 'Drop an image here or click to choose')}</span>
        <span class="text-xs text-zinc-500">Processed on your device. Nothing is uploaded. <span class="hidden sm:inline">You can also paste with <kbd class="font-mono">Ctrl</kbd>+<kbd class="font-mono">V</kbd>.</span></span>
        <input type="file" class="sr-only" accept={withHeic(accept)} multiple={multiple}
          onChange={(e) => { const f = [...((e.target as HTMLInputElement).files ?? [])]; if (f.length) void take(f); (e.target as HTMLInputElement).value = ''; }} />
      </label>
    </div>
  );
}
