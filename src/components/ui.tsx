import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';

export const btn = 'inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-seed bg-white dark:bg-zinc-800 px-3.5 py-1.5 text-sm font-semibold hover:bg-core dark:hover:bg-zinc-700 focus:outline-none focus-visible:ring-3 focus-visible:ring-kiwi-500 disabled:opacity-50 cursor-pointer';
export const btnPrimary = 'inline-flex items-center justify-center gap-1.5 rounded-full bg-kiwi-600 text-white px-4 py-2 text-sm font-semibold press hover:bg-kiwi-700 focus:outline-none focus-visible:ring-3 focus-visible:ring-kiwi-500 disabled:opacity-60 cursor-pointer';
export const area = 'w-full min-h-48 rounded-xl border-2 border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 font-mono text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-kiwi-500';
export const input = 'rounded-xl border-2 border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-kiwi-500';

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" class={btn} disabled={!text} onClick={async () => {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1200);
    }}>{done ? 'Copied ✓' : 'Copy'}</button>
  );
}

export function download(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ErrorNote({ children }: { children: ComponentChildren }) {
  return <p role="alert" class="rounded-lg bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 px-3 py-2 text-sm">{children}</p>;
}

export function Label({ children }: { children: ComponentChildren }) {
  return <span class="text-sm font-medium text-zinc-600 dark:text-zinc-400">{children}</span>;
}
