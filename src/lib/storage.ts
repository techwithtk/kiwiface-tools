export interface KV { getItem(k: string): string | null; setItem(k: string, v: string): void }

const RECENTS = 'kf:recents';
const FAVS = 'kf:favorites';
const MAX_RECENTS = 12;

function defaultKV(): KV | null {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

function read(key: string, kv: KV | null): string[] {
  if (!kv) return [];
  try {
    const v = JSON.parse(kv.getItem(key) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch { return []; }
}

function write(key: string, list: string[], kv: KV | null): void {
  try { kv?.setItem(key, JSON.stringify(list)); } catch { /* storage full or blocked */ }
}

export const getRecents = (kv: KV | null = defaultKV()) => read(RECENTS, kv);

export function addRecent(slug: string, kv: KV | null = defaultKV()): void {
  write(RECENTS, [slug, ...read(RECENTS, kv).filter((s) => s !== slug)].slice(0, MAX_RECENTS), kv);
}

export const getFavorites = (kv: KV | null = defaultKV()) => read(FAVS, kv);

export function toggleFavorite(slug: string, kv: KV | null = defaultKV()): boolean {
  const favs = read(FAVS, kv);
  const on = !favs.includes(slug);
  write(FAVS, on ? [slug, ...favs] : favs.filter((s) => s !== slug), kv);
  return on;
}
