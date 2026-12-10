import { describe, it, expect } from 'vitest';
import { addRecent, getRecents, toggleFavorite, getFavorites, type KV } from './storage';

const mem = (): KV => { const m = new Map<string, string>(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) }; };

describe('storage', () => {
  it('keeps 12 deduped recents, newest first', () => {
    const kv = mem();
    for (let i = 0; i < 15; i++) addRecent(`t${i}`, kv);
    addRecent('t5', kv);
    const r = getRecents(kv);
    expect(r).toHaveLength(12);
    expect(r[0]).toBe('t5');
    expect(r.filter((s) => s === 't5')).toHaveLength(1);
  });
  it('toggles favorites', () => {
    const kv = mem();
    expect(toggleFavorite('a', kv)).toBe(true);
    expect(getFavorites(kv)).toEqual(['a']);
    expect(toggleFavorite('a', kv)).toBe(false);
    expect(getFavorites(kv)).toEqual([]);
  });
  it('survives broken storage values', () => {
    const kv = mem();
    kv.setItem('kf:recents', '{bad');
    expect(getRecents(kv)).toEqual([]);
  });
});
