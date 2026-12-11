import { useEffect, useRef, useState } from 'preact/hooks';
import type { Worker as TessWorker } from 'tesseract.js';
import type { EngineProps } from '../types';
import FilePicker from '../image/FilePicker';
import { btn, btnPrimary, CopyButton, download, ErrorNote, input, Label } from '../../components/ui';
import { OCR_LANGS, langName } from './langs';

interface Page { name: string; text: string; fromLayer?: boolean }
const MAX_PAGES = 50;
const RTL = new Set(['ara', 'fas', 'urd', 'heb']);
// Tesseract puts spaces between Chinese, Japanese and Thai characters; those scripts do not use them.
const NOSPACE = '\\u0E00-\\u0E7F\\u3000-\\u303F\\u3040-\\u30FF\\u3400-\\u9FFF\\uF900-\\uFAFF\\uFF00-\\uFFEF';
const JOIN = new RegExp(`(?<=[${NOSPACE}]) +(?=[${NOSPACE}])`, 'g');
export const tidy = (t: string) => t.replace(JOIN, '').trim();
const isPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);

let worker: { langs: string; w: Promise<TessWorker> } | null = null;
let onLog: (m: { status: string; progress: number }) => void = () => {};

async function getWorker(langs: string): Promise<TessWorker> {
  if (worker?.langs === langs) return worker.w;
  const old = worker;
  worker = {
    langs,
    w: import('tesseract.js').then(({ createWorker }) => createWorker(langs.split('+'), 1, { logger: (m) => onLog(m) })),
  };
  old?.w.then((w) => w.terminate()).catch(() => {});
  worker.w.catch(() => { worker = null; });
  return worker.w;
}

export default function OcrTool({ params }: EngineProps) {
  const allowPdf = params.mode !== 'image';
  const [files, setFiles] = useState<File[]>([]);
  const [lang, setLang] = useState(String(params.lang ?? 'eng'));
  const [lang2, setLang2] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [pct, setPct] = useState(0);
  const [pages, setPages] = useState<Page[]>([]);
  const [err, setErr] = useState('');
  const previews = useRef<string[]>([]);

  // Paste a screenshot straight from the clipboard.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const imgs = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith('image/'));
      if (imgs.length) { e.preventDefault(); setFiles((old) => [...old, ...imgs.map((f, i) => new File([f], f.name === 'image.png' ? `pasted-${Date.now()}-${i}.png` : f.name, { type: f.type }))]); setPages([]); }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);
  useEffect(() => {
    previews.current.forEach(URL.revokeObjectURL);
    previews.current = files.map((f) => (isPdf(f) ? '' : URL.createObjectURL(f)));
  }, [files]);

  async function go() {
    setErr(''); setBusy(true); setPages([]);
    const langs = [lang, lang2].filter(Boolean).filter((l, i, a) => a.indexOf(l) === i).join('+');
    try {
      let label = '';
      onLog = (m) => {
        if (m.status.includes('loading language') || m.status.includes('loading tesseract')) setStatus(`Downloading the ${langs.split('+').map(langName).join(' + ')} reader (first time only)…`);
        else if (m.status === 'recognizing text') { setStatus(label); setPct(Math.round(m.progress * 100)); }
      };
      setStatus('Starting the text reader…'); setPct(0);
      const w = await getWorker(langs);
      const out: Page[] = [];
      let count = 0;
      for (const f of files) {
        if (isPdf(f)) {
          const { openPdf, renderPage, pageText } = await import('../pdf/render');
          const doc = await openPdf(new Uint8Array(await f.arrayBuffer()));
          const n = Math.min(doc.numPages, MAX_PAGES - count);
          for (let i = 0; i < n; i++) {
            const layer = (await pageText(doc, i)).trim();
            if (layer.length > 40) { out.push({ name: `${f.name}, page ${i + 1}`, text: layer, fromLayer: true }); continue; }
            label = `Reading ${f.name}, page ${i + 1} of ${doc.numPages}…`; setStatus(label); setPct(0);
            const canvas = await renderPage(doc, i, 3);
            const { data } = await w.recognize(canvas);
            out.push({ name: `${f.name}, page ${i + 1}`, text: tidy(data.text) });
            setPages([...out]);
          }
          count += n;
          if (doc.numPages > n) setErr(`Only the first ${MAX_PAGES} pages are read at a time. Split the PDF to read the rest.`);
        } else {
          label = `Reading ${f.name}…`; setStatus(label); setPct(0);
          const { data } = await w.recognize(f);
          out.push({ name: f.name, text: tidy(data.text) });
          count++;
        }
        setPages([...out]);
        if (count >= MAX_PAGES) break;
      }
      if (out.every((p) => !p.text)) setErr('No text was found. Check the language, and use a sharper, straighter image with larger text.');
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e);
      setErr(/fetch|network|load/i.test(m) ? 'The text reader could not be downloaded. Check your connection and try again.' : m);
    } finally { setBusy(false); setStatus(''); }
  }

  const all = pages.map((p) => (pages.length > 1 ? `--- ${p.name} ---\n${p.text}` : p.text)).join('\n\n');
  const dir = RTL.has(lang) ? 'rtl' : 'auto';

  return (
    <div class="grid gap-4">
      <FilePicker accept={allowPdf ? 'image/*,application/pdf,.pdf' : 'image/*'} multiple onFiles={(f) => { setFiles((old) => [...old, ...f]); setPages([]); }}
        label={allowPdf ? 'Drop images or a PDF here, click to choose, or paste a screenshot (Ctrl+V)' : 'Drop images here, click to choose, or paste a screenshot (Ctrl+V)'} />

      {files.length > 0 && (
        <ul class="flex flex-wrap gap-2">
          {files.map((f, i) => (
            <li key={f.name + i} class="flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 p-1.5 pr-2 text-sm">
              {previews.current[i] ? <img src={previews.current[i]} alt="" class="h-10 w-10 rounded object-cover" /> : <span class="grid h-10 w-10 place-items-center rounded bg-zinc-100 dark:bg-zinc-800 text-xs">PDF</span>}
              <span class="max-w-[22ch] truncate">{f.name}</span>
              <button type="button" class={btn} aria-label={`Remove ${f.name}`} onClick={() => setFiles((l) => l.filter((_, k) => k !== i))}>✕</button>
            </li>
          ))}
        </ul>
      )}

      <div class="flex flex-wrap items-end gap-3">
        <label class="grid gap-1"><Label>Language of the text</Label>
          <select class={input} value={lang} onChange={(e) => setLang((e.target as HTMLSelectElement).value)}>
            {OCR_LANGS.map((l) => <option key={l.code} value={l.code}>{l.name} ({l.native})</option>)}
          </select></label>
        <label class="grid gap-1"><Label>Second language (optional)</Label>
          <select class={input} value={lang2} onChange={(e) => setLang2((e.target as HTMLSelectElement).value)}>
            <option value="">None</option>
            {OCR_LANGS.filter((l) => l.code !== lang).map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
          </select></label>
        <button type="button" class={btnPrimary} disabled={busy || !files.length} onClick={go}>{busy ? 'Reading…' : String(params.action ?? 'Extract text')}</button>
        {files.length > 0 && !busy && <button type="button" class={btn} onClick={() => { setFiles([]); setPages([]); setErr(''); }}>Clear</button>}
      </div>

      {busy && (
        <div class="grid gap-1" aria-live="polite">
          <p class="text-sm text-zinc-600 dark:text-zinc-400">{status}</p>
          <div class="h-2 rounded bg-zinc-200 dark:bg-zinc-800 overflow-hidden"><div class="h-full bg-kiwi-500 transition-all" style={{ width: `${pct}%` }} /></div>
        </div>
      )}
      {err && <ErrorNote>{err}</ErrorNote>}

      {pages.length > 0 && (
        <section class="grid gap-3 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
          <div class="flex flex-wrap items-center gap-2">
            <p class="font-semibold mr-auto">Done: text from {pages.length} {pages.length === 1 ? 'image' : 'pages'}</p>
            <CopyButton text={all} />
            <button type="button" class={btnPrimary} onClick={() => download(all, `${files[0]?.name.replace(/\.[^.]+$/, '') || 'text'}.txt`)}>Download .txt</button>
          </div>
          {pages.map((p) => (
            <div key={p.name} class="grid gap-1">
              {pages.length > 1 && <Label>{p.name}{p.fromLayer ? ' (text layer, no OCR needed)' : ''}</Label>}
              <textarea dir={dir} class="w-full min-h-40 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 text-[15px] leading-relaxed" value={p.text}
                onInput={(e) => { p.text = (e.target as HTMLTextAreaElement).value; setPages([...pages]); }} />
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
