import { useEffect, useState } from 'preact/hooks';
import { loadHandoff, matchesAccept } from '../../lib/handoff';

interface Props { accept?: string; multiple?: boolean; onFiles: (files: File[]) => void; label?: string }

// A file carried over from the previous tool (?file=last) is used once, by the first picker that accepts it.
let carried = false;

export default function FilePicker({ accept, multiple, onFiles, label }: Props) {
  const [over, setOver] = useState(false);
  const [from, setFrom] = useState('');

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
      {from && <p class="rounded-lg bg-kiwi-50 dark:bg-kiwi-900 text-kiwi-800 dark:text-kiwi-100 px-3 py-2 text-sm" role="status">Opened <strong>{from}</strong> from your last step.</p>}
      <label
        class={`grid place-items-center gap-1 rounded-xl border-2 border-dashed p-8 text-center cursor-pointer ${over ? 'border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900' : 'border-zinc-300 dark:border-zinc-700'}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); const f = [...(e.dataTransfer?.files ?? [])]; if (f.length) onFiles(multiple ? f : f.slice(0, 1)); }}>
        <span class="font-medium">{label ?? (multiple ? 'Drop images here or click to choose' : 'Drop an image here or click to choose')}</span>
        <span class="text-xs text-zinc-500">Processed on your device. Nothing is uploaded.</span>
        <input type="file" class="sr-only" accept={accept} multiple={multiple}
          onChange={(e) => { const f = [...((e.target as HTMLInputElement).files ?? [])]; if (f.length) onFiles(f); (e.target as HTMLInputElement).value = ''; }} />
      </label>
    </div>
  );
}
