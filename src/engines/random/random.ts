/** Random generators. Every function takes an RNG `r(n)` returning an unbiased integer in [0, n), so tests can inject one. */
export type Rng = (n: number) => number;

/** Unbiased integer in [0, n) from crypto.getRandomValues, using rejection sampling. n up to 2^32. */
export const cryptoRng: Rng = (n) => {
  if (!Number.isInteger(n) || n < 1 || n > 2 ** 32) throw new Error('Range too large.');
  const limit = Math.floor(2 ** 32 / n) * n;
  const buf = new Uint32Array(1);
  for (;;) { crypto.getRandomValues(buf); if (buf[0] < limit) return buf[0] % n; }
};

const int = (s: unknown, what: string, lo = -1e15, hi = 1e15) => {
  const n = Number(s);
  if (!Number.isInteger(n)) throw new Error(`${what} must be a whole number.`);
  if (n < lo || n > hi) throw new Error(`${what} must be between ${lo.toLocaleString('en-US')} and ${hi.toLocaleString('en-US')}.`);
  return n;
};
/** Uniform integer in [lo, hi], supporting spans larger than 2^32 by combining two draws. */
function between(r: Rng, lo: number, hi: number): number {
  const span = hi - lo + 1;
  if (span <= 2 ** 32) return lo + r(span);
  for (;;) { const x = r(2 ** 21) * 2 ** 32 + r(2 ** 32); if (x < Math.floor(2 ** 53 / span) * span) return lo + (x % span); }
}
export function shuffle<T>(a: T[], r: Rng): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = r(i + 1); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
/** k distinct integers from [lo, hi], sorted. Uses a set for sparse picks and a shuffle for dense ones. */
export function uniqueInts(r: Rng, lo: number, hi: number, k: number): number[] {
  const span = hi - lo + 1;
  if (k > span) throw new Error(`Cannot pick ${k} different numbers from a range of only ${span}.`);
  if (k > span / 2 && span <= 1e6) return shuffle(Array.from({ length: span }, (_, i) => lo + i), r).slice(0, k).sort((a, b) => a - b);
  const s = new Set<number>();
  while (s.size < k) s.add(between(r, lo, hi));
  return [...s].sort((a, b) => a - b);
}

export function numbers(r: Rng, o: { min: unknown; max: unknown; count: unknown; unique?: boolean; sort?: boolean }): number[] {
  const lo = int(o.min, 'Minimum'), hi = int(o.max, 'Maximum'), k = int(o.count, 'How many', 1, 10000);
  if (lo > hi) throw new Error('The minimum must not be larger than the maximum.');
  if (o.unique) return uniqueInts(r, lo, hi, k);
  const out = Array.from({ length: k }, () => between(r, lo, hi));
  return o.sort ? out.sort((a, b) => a - b) : out;
}

export function dice(r: Rng, count: unknown, sides: unknown): number[] {
  const n = int(count, 'Number of dice', 1, 100), s = int(sides, 'Sides', 2, 1000);
  return Array.from({ length: n }, () => 1 + r(s));
}

export const coins = (r: Rng, count: unknown) => Array.from({ length: int(count, 'Number of flips', 1, 10000) }, () => (r(2) ? 'Heads' : 'Tails'));

export const items = (text: string) => text.split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean);
export function pick(r: Rng, text: string, count: unknown): string[] {
  const list = items(text);
  if (!list.length) throw new Error('Enter at least one name or item, one per line.');
  const k = int(count, 'How many to pick', 1, list.length);
  return shuffle(list, r).slice(0, k);
}
export function teams(r: Rng, text: string, n: unknown): string[][] {
  const list = items(text);
  const t = int(n, 'Number of teams', 2, Math.max(2, list.length));
  if (list.length < t) throw new Error(`You need at least ${t} names for ${t} teams.`);
  const out: string[][] = Array.from({ length: t }, () => []);
  shuffle(list, r).forEach((x, i) => out[i % t].push(x));
  return out;
}

export function letters(r: Rng, count: unknown, mode: string): string[] {
  const set = mode === 'vowels' ? 'AEIOU' : mode === 'consonants' ? 'BCDFGHJKLMNPQRSTVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return Array.from({ length: int(count, 'How many', 1, 1000) }, () => set[r(set.length)]);
}

export function dates(r: Rng, from: string, to: string, count: unknown): string[] {
  const a = Date.parse(`${from}T00:00:00Z`), b = Date.parse(`${to}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) throw new Error('Enter both dates.');
  if (a > b) throw new Error('The start date must be before the end date.');
  const days = (b - a) / 86400000;
  return Array.from({ length: int(count, 'How many', 1, 1000) }, () => new Date(a + between(r, 0, days) * 86400000).toISOString().slice(0, 10));
}

export const SUITS = ['♠', '♥', '♦', '♣'];
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export function cards(r: Rng, count: unknown, jokers = false): string[] {
  const deck = SUITS.flatMap((s) => RANKS.map((k) => `${k}${s}`)).concat(jokers ? ['🃏', '🃏'] : []);
  return shuffle(deck, r).slice(0, int(count, 'Cards to draw', 1, deck.length));
}

export interface Lotto { label: string; main: [number, number]; bonus?: [number, number, string] }
export const LOTTOS: Record<string, Lotto> = {
  '6-49': { label: '6 from 49', main: [6, 49] },
  '5-69+26': { label: '5 from 69 + 1 from 26', main: [5, 69], bonus: [1, 26, 'Bonus ball'] },
  '5-70+25': { label: '5 from 70 + 1 from 25', main: [5, 70], bonus: [1, 25, 'Bonus ball'] },
  '5-50+12': { label: '5 from 50 + 2 from 12', main: [5, 50], bonus: [2, 12, 'Stars'] },
  '6-59': { label: '6 from 59', main: [6, 59] },
  '7-35': { label: '7 from 35', main: [7, 35] },
  '6-45': { label: '6 from 45', main: [6, 45] },
};
export function lotto(r: Rng, key: string): { main: number[]; bonus?: number[]; bonusLabel?: string } {
  const g = LOTTOS[key] ?? LOTTOS['6-49'];
  return { main: uniqueInts(r, 1, g.main[1], g.main[0]), ...(g.bonus ? { bonus: uniqueInts(r, 1, g.bonus[1], g.bonus[0]), bonusLabel: g.bonus[2] } : {}) };
}

const ALPHA: Record<string, string> = {
  alnum: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
  lower: 'abcdefghijklmnopqrstuvwxyz0123456789',
  letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  hex: '0123456789abcdef',
  digits: '0123456789',
};
export function strings(r: Rng, count: unknown, length: unknown, set: string): string[] {
  const a = ALPHA[set] ?? ALPHA.alnum, len = int(length, 'Length', 1, 1024);
  return Array.from({ length: int(count, 'How many', 1, 1000) }, () => Array.from({ length: len }, () => a[r(a.length)]).join(''));
}

/** PINs avoid all-same digits and straight runs like 1234, which are the most guessed. */
export function pins(r: Rng, count: unknown, length: unknown): string[] {
  const len = int(length, 'PIN length', 3, 12);
  const weak = (p: string) => /^(\d)\1+$/.test(p) || '01234567890'.includes(p) || '09876543210'.includes(p);
  return Array.from({ length: int(count, 'How many', 1, 1000) }, () => { for (;;) { const p = strings(r, 1, len, 'digits')[0]; if (!weak(p)) return p; } });
}

export function ips(r: Rng, count: unknown, v: string): string[] {
  const n = int(count, 'How many', 1, 1000);
  if (v === 'v6') return Array.from({ length: n }, () => ['2001:db8', ...Array.from({ length: 6 }, () => r(65536).toString(16))].join(':'));
  // Public-looking IPv4 that skips 0/8, 10/8, 127/8, 169.254/16, 172.16/12, 192.168/16, 100.64/10 and 224+ (multicast/reserved).
  const ok = (a: number, b: number) => !(a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127));
  return Array.from({ length: n }, () => { for (;;) { const a = 1 + r(223), b = r(256); if (ok(a, b)) return `${a}.${b}.${r(256)}.${1 + r(254)}`; } });
}
