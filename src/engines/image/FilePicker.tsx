import { useState } from 'preact/hooks';

interface Props { accept?: string; multiple?: boolean; onFiles: (files: File[]) => void; label?: string }

export default function FilePicker({ accept, multiple, onFiles, label }: Props) {
  const [over, setOver] = useState(false);
  return (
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
  );
}
