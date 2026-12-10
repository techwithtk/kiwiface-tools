import { useEffect, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import FilePicker from '../image/FilePicker';
import { parseDataUrl } from '../image/dataurl';
import { formatBytes } from '../image/plan';
import { area, btnPrimary, CopyButton, ErrorNote, Label } from '../../components/ui';

const EXT: Record<string, string> = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp', 'image/bmp': '.bmp', 'image/svg+xml': '.svg', 'image/avif': '.avif' };

function Encode() {
  const [out, setOut] = useState('');
  const [info, setInfo] = useState('');
  const read = (files: File[]) => {
    const f = files[0];
    const r = new FileReader();
    r.onload = () => { setOut(String(r.result)); setInfo(`${f.name}: ${formatBytes(f.size)} → ${formatBytes(String(r.result).length)} of text`); };
    r.readAsDataURL(f);
  };
  return (
    <div class="grid gap-3">
      <FilePicker accept="image/*" onFiles={read} />
      {out && (<>
        <p class="text-xs text-zinc-500">{info}</p>
        <label class="grid gap-1"><Label>Data URL</Label><textarea class={area} readOnly value={out} /></label>
        <div class="flex flex-wrap gap-2"><CopyButton text={out} /></div>
        <label class="grid gap-1"><Label>HTML</Label><textarea class={area} style={{ minHeight: '4rem' }} readOnly value={`<img src="${out}" alt="">`} /></label>
        <label class="grid gap-1"><Label>CSS</Label><textarea class={area} style={{ minHeight: '4rem' }} readOnly value={`background-image: url("${out}");`} /></label>
      </>)}
    </div>
  );
}

function Decode() {
  const [text, setText] = useState('');
  const [res, setRes] = useState<{ url: string; name: string; size: number } | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (res) URL.revokeObjectURL(res.url);
    if (!text.trim()) { setRes(null); setErr(''); return; }
    try {
      const { mime, bytes } = parseDataUrl(text);
      if (!mime.startsWith('image/')) throw new Error('This Base64 does not look like an image.');
      setRes({ url: URL.createObjectURL(new Blob([bytes], { type: mime })), name: `image${EXT[mime] ?? '.bin'}`, size: bytes.length });
      setErr('');
    } catch (e) { setRes(null); setErr((e as Error).message); }
  }, [text]);
  return (
    <div class="grid gap-3">
      <label class="grid gap-1"><Label>Base64 or data URL</Label>
        <textarea class={area} value={text} placeholder="data:image/png;base64,iVBORw0KGgo..." onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} /></label>
      {err && <ErrorNote>{err}</ErrorNote>}
      {res && (
        <div class="grid gap-2 justify-items-start">
          <img src={res.url} alt="Decoded" class="max-h-80 rounded border border-zinc-200 dark:border-zinc-800" />
          <span class="text-xs text-zinc-500">{formatBytes(res.size)}</span>
          <a class={btnPrimary} href={res.url} download={res.name}>Download {res.name}</a>
        </div>
      )}
    </div>
  );
}

export default function ImageBase64({ params }: EngineProps) {
  return params.mode === 'decode' ? <Decode /> : <Encode />;
}
