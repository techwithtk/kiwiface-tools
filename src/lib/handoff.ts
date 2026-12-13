// Tool chaining. When a tool saves a file, keep a copy in this browser's
// IndexedDB so the next tool can open it without asking again. The file never
// leaves the device; only the last one is kept.
import { fileExt } from './detect';

export interface Handoff { name: string; type: string; blob: Blob; from: string; at: number }

const DB = 'kf-handoff', STORE = 'files', KEY = 'last';
const MAX_BYTES = 500 * 1024 * 1024;

function db(): Promise<IDBDatabase> {
  return new Promise((ok, fail) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}

export async function saveHandoff(h: Handoff): Promise<void> {
  if (h.blob.size > MAX_BYTES) return;
  try {
    const d = await db();
    await new Promise<void>((ok, fail) => {
      const tx = d.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(h, KEY);
      tx.oncomplete = () => ok();
      tx.onerror = () => fail(tx.error);
    });
  } catch { /* private mode or storage blocked: chaining is optional */ }
}

export async function loadHandoff(): Promise<Handoff | null> {
  try {
    const d = await db();
    return await new Promise((ok) => {
      const r = d.transaction(STORE).objectStore(STORE).get(KEY);
      r.onsuccess = () => ok((r.result as Handoff) ?? null);
      r.onerror = () => ok(null);
    });
  } catch { return null; }
}

/** Does a file match an <input accept> string such as "image/*,.pdf"? */
export function matchesAccept(accept: string | undefined, file: { name: string; type: string }): boolean {
  if (!accept) return true;
  const ext = fileExt(file.name), mime = file.type.toLowerCase();
  return accept.split(',').map((a) => a.trim().toLowerCase()).filter(Boolean).some((a) =>
    a.startsWith('.') ? a === ext : a.endsWith('/*') ? mime.startsWith(a.slice(0, -1)) : a.endsWith('/') ? mime.startsWith(a) : a === mime);
}

// ---------- Running totals shown to the user ----------

export interface Stats { files: number; bytes: number }
const STATS = 'kf:stats';

export function getStats(): Stats {
  try { const s = JSON.parse(localStorage.getItem(STATS) ?? ''); return { files: +s.files || 0, bytes: +s.bytes || 0 }; } catch { return { files: 0, bytes: 0 }; }
}
function addStats(bytes: number): Stats {
  const s = getStats(); s.files++; s.bytes += bytes;
  try { localStorage.setItem(STATS, JSON.stringify(s)); } catch { /* blocked */ }
  return s;
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  const u = ['KB', 'MB', 'GB'];
  let i = -1;
  do { n /= 1024; i++; } while (n >= 1024 && i < u.length - 1);
  return `${n < 10 ? n.toFixed(1) : Math.round(n)} ${u[i]}`;
}

// ---------- Download watcher ----------

export interface SavedEvent { name: string; type: string; size: number; stats: Stats }
let installed = false;

/**
 * Notices every file a tool saves, whether by a script clicking a hidden link
 * or by the user clicking a download link, and fires "kiwi:saved".
 */
export function watchDownloads(slug: string): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const seen = new Set<string>();
  const capture = (a: HTMLAnchorElement) => {
    const name = a.getAttribute('download');
    if (!name || !/^(blob|data):/.test(a.href) || seen.has(a.href)) return;
    seen.add(a.href);
    setTimeout(() => seen.delete(a.href), 3000);
    fetch(a.href).then((r) => r.blob()).then(async (blob) => {
      const type = blob.type || '';
      await saveHandoff({ name, type, blob, from: slug, at: Date.now() });
      const detail: SavedEvent = { name, type, size: blob.size, stats: addStats(blob.size) };
      dispatchEvent(new CustomEvent('kiwi:saved', { detail }));
    }).catch(() => { /* URL already revoked */ });
  };
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) { capture(this); return click.call(this); };
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a[download]');
    if (a) capture(a as HTMLAnchorElement);
  }, true);
}
