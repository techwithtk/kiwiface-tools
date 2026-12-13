import type { AiEvent, AiRequest } from './types';

// One AI worker per page, shared by every tool that needs a model.
export type Status = { phase: 'download' | 'prepare' | 'run'; loaded?: number; total?: number } | null;

let worker: Worker | null = null;
const getWorker = () => (worker ??= new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }));

export function runTask(req: AiRequest, onStatus: (s: Status) => void): Promise<{ blobs: Blob[]; text?: string }> {
  const w = getWorker();
  return new Promise((resolve, reject) => {
    w.onmessage = (e: MessageEvent<AiEvent>) => {
      const m = e.data;
      if (m.type === 'progress') onStatus(m);
      else if (m.type === 'done') resolve({ blobs: m.blobs, text: m.text });
      else reject(new Error(m.message));
    };
    w.onerror = (e) => reject(new Error(e.message || 'The AI worker stopped. Reload the page and try again.'));
    w.postMessage(req);
  });
}


const mb = (n: number) => `${Math.round(n / 1e6).toLocaleString()} MB`;

export function StatusBar({ status }: { status: Status }) {
  const frac = status?.total ? Math.min(1, (status.loaded ?? 0) / status.total) : null;
  const text = !status ? 'Starting…'
    : status.phase === 'download' ? `Downloading the model: ${mb(status.loaded ?? 0)} of ${mb(status.total ?? 0)}. This happens once.`
    : status.phase === 'prepare' ? 'Loading the model into your graphics card…'
    : status.total ? `Generating ${status.loaded} of ${status.total}…` : 'Working on your device…';
  return (
    <div class="grid gap-1" aria-live="polite">
      <div class="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
        {frac === null ? <div class="h-full w-1/3 bg-kiwi-500 animate-pulse" /> : <div class="h-full bg-kiwi-500 transition-[width]" style={{ width: `${Math.round(frac * 100)}%` }} />}
      </div>
      <p class="text-sm text-zinc-500">{text}</p>
    </div>
  );
}
