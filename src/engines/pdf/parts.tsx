import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { btn, btnPrimary } from '../../components/ui';
import { saveBlob } from '../image/render';
import { formatBytes } from '../image/plan';
import { zip, type OutFile } from './files';
import { renderPage } from './render';

const THUMB_LIMIT = 300;

/** Lazily rendered page thumbnails. `order` lists zero-based page indices to show. */
export function Thumbs({ doc, order, selected, onPick, rotation, footer, drag }: {
  doc: PDFDocumentProxy | null;
  order: number[];
  selected?: Set<number>;
  onPick?: (page: number) => void;
  rotation?: (page: number) => number;
  footer?: (page: number, pos: number) => ComponentChildren;
  /** Drag-to-reorder props for the thumbnail at a position. */
  drag?: (pos: number) => { class: string } & Record<string, unknown>;
}) {
  const [urls, setUrls] = useState<Record<number, string>>({});
  useEffect(() => {
    if (!doc) return;
    let stop = false;
    setUrls({});
    (async () => {
      for (let i = 0; i < Math.min(doc.numPages, THUMB_LIMIT) && !stop; i++) {
        const page = await doc.getPage(i + 1);
        const scale = 120 / page.getViewport({ scale: 1 }).width;
        const c = await renderPage(doc, i, scale);
        if (stop) return;
        const url = c.toDataURL('image/jpeg', 0.7);
        setUrls((u) => ({ ...u, [i]: url }));
      }
    })().catch(() => { /* thumbnails are optional */ });
    return () => { stop = true; };
  }, [doc]);
  if (!doc) return null;
  return (
    <div class="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-3">
      {order.map((p, pos) => {
        const on = selected?.has(p);
        const d = drag?.(pos);
        return (
          <figure key={`${p}-${pos}`} {...d} class={`${d?.class ?? ''} rounded-lg border-2 p-1.5 text-center ${on ? 'border-kiwi-600 bg-kiwi-50 dark:bg-kiwi-900' : 'border-zinc-200 dark:border-zinc-800'}`}>
            <button type="button" class="block w-full cursor-pointer disabled:cursor-default" disabled={!onPick} onClick={() => onPick?.(p)} aria-pressed={onPick ? !!on : undefined} aria-label={`Page ${p + 1}`}>
              <div class="grid h-32 place-items-center overflow-hidden">
                {urls[p]
                  ? <img src={urls[p]} alt="" class="max-h-32 max-w-full shadow transition-transform" style={{ transform: `rotate(${rotation?.(p) ?? 0}deg)` }} />
                  : <span class="text-xs text-zinc-400">{p < THUMB_LIMIT ? '…' : 'No preview'}</span>}
              </div>
            </button>
            <figcaption class="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{footer ? footer(p, pos) : `Page ${p + 1}`}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}

export function Results({ files, before, zipName }: { files: OutFile[]; before?: number; zipName?: string }) {
  if (!files.length) return null;
  const total = files.reduce((n, f) => n + f.bytes.length, 0);
  const save = (f: OutFile) => saveBlob(new Blob([f.bytes], { type: f.type }), f.name);
  return (
    <section class="grid gap-2 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="font-medium">
          Done: {files.length === 1 ? files[0].name : `${files.length} files`} · {formatBytes(total)}
          {before ? <span class="text-sm text-zinc-600 dark:text-zinc-400"> (was {formatBytes(before)}, {total < before ? `${Math.round((1 - total / before) * 100)}% smaller` : 'no smaller'})</span> : null}
        </p>
        {files.length === 1
          ? <button type="button" class={btnPrimary} onClick={() => save(files[0])}>Download</button>
          : <button type="button" class={btnPrimary} onClick={() => saveBlob(new Blob([zip(files)], { type: 'application/zip' }), zipName ?? 'kiwiface.zip')}>Download all (.zip)</button>}
      </div>
      {files.length > 1 && (
        <ul class="grid max-h-60 gap-1 overflow-auto text-sm">
          {files.map((f) => (
            <li key={f.name} class="flex items-center justify-between gap-2">
              <span class="truncate">{f.name} · {formatBytes(f.bytes.length)}</span>
              <button type="button" class={btn} onClick={() => save(f)}>Download</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function Field({ label, children }: { label: string; children: ComponentChildren }) {
  return <label class="grid gap-1 text-sm"><span class="font-medium text-zinc-600 dark:text-zinc-400">{label}</span>{children}</label>;
}
