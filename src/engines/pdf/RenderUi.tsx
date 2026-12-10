import { useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import FilePicker from '../image/FilePicker';
import { btn, btnPrimary, CopyButton, download, ErrorNote, input } from '../../components/ui';
import { formatBytes } from '../image/plan';
import * as ops from './ops';
import { parseRanges } from './ranges';
import { isPdf, readBytes, stem, type OutFile } from './files';
import { canvasBlob, openPdf, pageText, renderPage } from './render';
import { Field, Results } from './parts';

type Mode = 'image' | 'compress' | 'grayscale' | 'text';
type Fmt = 'jpeg' | 'png' | 'webp';
const EXT: Record<Fmt, string> = { jpeg: 'jpg', png: 'png', webp: 'webp' };
const LEVELS = {
  lossless: { label: 'Light: lossless, keeps text selectable', dpi: 0, q: 0 },
  balanced: { label: 'Balanced: 150 dpi images, good quality', dpi: 150, q: 0.7 },
  strong: { label: 'Strong: 100 dpi images, smallest file', dpi: 100, q: 0.5 },
} as const;
type Level = keyof typeof LEVELS;
const MAX_SIDE = 8000;

function toGray(c: HTMLCanvasElement) {
  const ctx = c.getContext('2d')!;
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    d[i] = d[i + 1] = d[i + 2] = y;
  }
  ctx.putImageData(img, 0, 0);
}

export default function PdfRenderTool({ params }: EngineProps) {
  const mode = params.mode as Mode;
  const [file, setFile] = useState<{ f: File; bytes: ops.Bytes; pages: number } | null>(null);
  const [fmt, setFmt] = useState<Fmt>((params.format as Fmt) ?? 'jpeg');
  const [dpi, setDpi] = useState(Number(params.dpi ?? 150));
  const [spec, setSpec] = useState('');
  const [level, setLevel] = useState<Level>((params.level as Level) ?? 'balanced');
  const [out, setOut] = useState<OutFile[]>([]);
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const [progress, setProgress] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function pick(files: File[]) {
    setErr(''); setOut([]); setText(''); setNote('');
    const f = files.find(isPdf);
    if (!f) { setErr('Choose a PDF file.'); return; }
    try {
      const bytes = await readBytes(f);
      const doc = await openPdf(bytes);
      setFile({ f, bytes, pages: doc.numPages });
      setSpec(`1-${doc.numPages}`);
      await doc.loadingTask.destroy();
    } catch (e) {
      setFile(null);
      setErr((e as Error).message);
    }
  }

  async function run() {
    if (!file) return;
    setErr(''); setOut([]); setText(''); setNote(''); setBusy(true);
    const name = stem(file.f.name);
    const doc = await openPdf(file.bytes).catch((e) => { setErr((e as Error).message); return null; });
    if (!doc) { setBusy(false); return; }
    try {
      const all = Array.from({ length: doc.numPages }, (_, i) => i);
      const scaleFor = async (i: number, wantDpi: number) => {
        const vp = (await doc.getPage(i + 1)).getViewport({ scale: 1 });
        return { scale: Math.min(wantDpi / 72, MAX_SIDE / Math.max(vp.width, vp.height)), w: vp.width, h: vp.height };
      };

      if (mode === 'text') {
        const parts: string[] = [];
        for (const i of all) {
          setProgress(`Reading page ${i + 1} of ${doc.numPages}…`);
          parts.push(`--- Page ${i + 1} ---\n${await pageText(doc, i)}`);
        }
        const joined = parts.join('\n\n');
        setText(joined);
        if (!joined.replace(/--- Page \d+ ---/g, '').trim()) setNote('No text found. This PDF is probably scanned images, which need OCR to turn into text.');
      } else if (mode === 'image') {
        const pages = parseRanges(spec, doc.numPages);
        const files: OutFile[] = [];
        for (const [k, i] of pages.entries()) {
          setProgress(`Rendering page ${k + 1} of ${pages.length}…`);
          const { scale } = await scaleFor(i, dpi);
          const c = await renderPage(doc, i, scale);
          const blob = await canvasBlob(c, `image/${fmt}`, fmt === 'png' ? undefined : 0.9);
          files.push({ name: `${name}-page-${i + 1}.${EXT[fmt]}`, bytes: await readBytes(blob), type: blob.type });
        }
        setOut(files);
      } else if (mode === 'compress' && level === 'lossless') {
        setProgress('Optimizing…');
        const bytes = await ops.restructure(file.bytes);
        if (bytes.length >= file.bytes.length) {
          setNote('This PDF is already well optimized, so lossless compression could not make it smaller. Try Balanced or Strong.');
          setOut([{ name: `${name}.pdf`, bytes: file.bytes, type: 'application/pdf' }]);
        } else setOut([{ name: `${name}-compressed.pdf`, bytes, type: 'application/pdf' }]);
      } else {
        // compress (raster levels) and grayscale: rebuild the PDF from page images
        const want = mode === 'grayscale' ? dpi : LEVELS[level].dpi;
        const q = mode === 'grayscale' ? 0.8 : LEVELS[level].q;
        const images: (ops.PdfImage & { pageW: number; pageH: number })[] = [];
        for (const i of all) {
          setProgress(`Processing page ${i + 1} of ${doc.numPages}…`);
          const { scale, w, h } = await scaleFor(i, want);
          const c = await renderPage(doc, i, scale);
          if (mode === 'grayscale') toGray(c);
          const blob = await canvasBlob(c, 'image/jpeg', q);
          images.push({ bytes: await readBytes(blob), kind: 'jpg', width: c.width, height: c.height, pageW: w, pageH: h });
        }
        setProgress('Building PDF…');
        const bytes = await ops.imagesToPdf(images, { pageSize: 'fit', orientation: 'auto', marginMm: 0 });
        if (mode === 'compress' && bytes.length >= file.bytes.length) {
          setNote('The result was not smaller than the original, so your original file is offered instead. This PDF is already compact.');
          setOut([{ name: `${name}.pdf`, bytes: file.bytes, type: 'application/pdf' }]);
        } else setOut([{ name: `${name}-${mode === 'grayscale' ? 'grayscale' : 'compressed'}.pdf`, bytes, type: 'application/pdf' }]);
      }
    } catch (e) {
      setErr((e as Error).message || 'Something went wrong. Try another file.');
    } finally {
      setProgress('');
      setBusy(false);
      await doc.loadingTask.destroy();
    }
  }

  return (
    <div class="grid gap-4">
      <FilePicker accept=".pdf,application/pdf" onFiles={pick} label={file ? 'Choose a different PDF' : 'Drop a PDF here or click to choose'} />
      {file && (
        <>
          <p class="text-sm text-zinc-600 dark:text-zinc-400"><strong>{file.f.name}</strong> · {file.pages} page{file.pages === 1 ? '' : 's'} · {formatBytes(file.f.size)}</p>
          <div class="flex flex-wrap items-end gap-3">
            {mode === 'image' && (
              <>
                <Field label="Format">
                  <select class={input} value={fmt} onChange={(e) => setFmt((e.target as HTMLSelectElement).value as Fmt)}>
                    <option value="jpeg">JPG</option><option value="png">PNG</option><option value="webp">WebP</option>
                  </select>
                </Field>
                <Field label="Pages"><input class={`${input} w-40`} value={spec} onInput={(e) => setSpec((e.target as HTMLInputElement).value)} /></Field>
              </>
            )}
            {(mode === 'image' || mode === 'grayscale') && (
              <Field label="Resolution">
                <select class={input} value={dpi} onChange={(e) => setDpi(Number((e.target as HTMLSelectElement).value))}>
                  <option value={72}>72 dpi (screen, small)</option><option value={150}>150 dpi (recommended)</option><option value={300}>300 dpi (print, large)</option>
                </select>
              </Field>
            )}
            {mode === 'compress' && (
              <Field label="Compression">
                <select class={input} value={level} onChange={(e) => setLevel((e.target as HTMLSelectElement).value as Level)}>
                  {(Object.keys(LEVELS) as Level[]).map((k) => <option value={k}>{LEVELS[k].label}</option>)}
                </select>
              </Field>
            )}
            <button type="button" class={btnPrimary} disabled={busy} onClick={run}>{busy ? 'Working…' : String(params.action ?? 'Convert')}</button>
          </div>
          {mode === 'compress' && level !== 'lossless' && <p class="text-xs text-zinc-500">Balanced and Strong turn each page into an image, so text can no longer be selected or searched.</p>}
        </>
      )}
      {progress && <p class="text-sm text-zinc-500" aria-live="polite">{progress}</p>}
      {note && <p class="text-sm" role="status">{note}</p>}
      {err && <ErrorNote>{err}</ErrorNote>}
      {mode === 'text' && text && (
        <div class="grid gap-2">
          <textarea class="w-full min-h-72 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 font-mono text-sm" readOnly value={text} aria-label="Extracted text" />
          <div class="flex gap-2">
            <CopyButton text={text} />
            <button type="button" class={btn} onClick={() => download(text, `${file ? stem(file.f.name) : 'document'}.txt`)}>Download .txt</button>
          </div>
        </div>
      )}
      <Results files={out} before={mode === 'compress' && file ? file.f.size : undefined} zipName={file ? `${stem(file.f.name)}-images.zip` : undefined} />
    </div>
  );
}
