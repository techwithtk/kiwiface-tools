import { useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import FilePicker from '../image/FilePicker';
import { loadImage, renderImage } from '../image/render';
import { buildIco } from '../image/ico';
import { btnPrimary, CopyButton, ErrorNote, Label, area } from '../../components/ui';

const PNGS = [
  { name: 'favicon-32x32.png', size: 32 },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'android-chrome-192x192.png', size: 192 },
  { name: 'android-chrome-512x512.png', size: 512 },
];

const SNIPPET = `<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">`;

export default function Favicon(_: EngineProps) {
  const [files, setFiles] = useState<{ name: string; url: string }[]>([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function make(list: File[]) {
    setBusy(true); setErr('');
    files.forEach((f) => URL.revokeObjectURL(f.url));
    try {
      const img = await loadImage(list[0]);
      if (img.width < 64) setErr('Tip: use an image at least 512×512px for sharp icons.');
      const square = (size: number): Promise<Uint8Array<ArrayBuffer>> => renderImage(img, { format: 'ico', icoSize: size }).then(async (b) => {
        const bytes = new Uint8Array(await b.arrayBuffer());
        const off = new DataView(bytes.buffer).getUint32(18, true);
        return bytes.slice(off);
      });
      const icoParts = await Promise.all([16, 32, 48].map(async (s) => ({ size: s, png: await square(s) })));
      const out = [{ name: 'favicon.ico', url: URL.createObjectURL(new Blob([buildIco(icoParts)], { type: 'image/x-icon' })) }];
      for (const p of PNGS) out.push({ name: p.name, url: URL.createObjectURL(new Blob([await square(p.size)], { type: 'image/png' })) });
      setFiles(out);
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  return (
    <div class="grid gap-4">
      <FilePicker accept="image/*" onFiles={make} label="Drop your logo (square PNG or SVG works best)" />
      {busy && <p class="text-sm text-zinc-500">Creating icons…</p>}
      {err && <ErrorNote>{err}</ErrorNote>}
      {files.length > 0 && (<>
        <ul class="grid gap-2 sm:grid-cols-2">
          {files.map((f) => (
            <li key={f.name} class="flex items-center gap-3 rounded-lg border border-zinc-200 dark:border-zinc-800 p-2">
              <img src={f.url} alt="" class="h-10 w-10 object-contain" />
              <span class="text-sm grow">{f.name}</span>
              <a class={btnPrimary} href={f.url} download={f.name}>Download</a>
            </li>
          ))}
        </ul>
        <label class="grid gap-2"><Label>Add this to your page's &lt;head&gt;</Label>
          <textarea class={area} readOnly value={SNIPPET} style={{ minHeight: '5rem' }} /></label>
        <div><CopyButton text={SNIPPET} /></div>
      </>)}
    </div>
  );
}
