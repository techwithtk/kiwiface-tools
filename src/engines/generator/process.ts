const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
const fmt = (h: string) => `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;

export const uuidv4 = (): string => crypto.randomUUID();

export function uuidv7(now: number = Date.now()): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  let ts = BigInt(now);
  for (let i = 5; i >= 0; i--) { b[i] = Number(ts & 0xffn); ts >>= 8n; }
  b[6] = (b[6] & 0x0f) | 0x70;
  b[8] = (b[8] & 0x3f) | 0x80;
  return fmt(hex(b));
}

const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?/~',
};

function randomIndex(max: number): number {
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % max;
}

export function password(length: number, sets: Record<keyof typeof SETS, boolean>): string {
  const pool = (Object.keys(SETS) as (keyof typeof SETS)[]).filter((k) => sets[k]).map((k) => SETS[k]).join('');
  if (!pool) throw new Error('Pick at least one character set');
  return Array.from({ length }, () => pool[randomIndex(pool.length)]).join('');
}

const WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');

function sentence(): string {
  const n = 8 + randomIndex(10);
  const w = Array.from({ length: n }, () => WORDS[randomIndex(WORDS.length)]);
  return w.join(' ').replace(/^./, (c) => c.toUpperCase()) + '.';
}

export function lorem(paragraphs: number): string {
  return Array.from({ length: paragraphs }, () => Array.from({ length: 4 + randomIndex(3) }, sentence).join(' ')).join('\n\n');
}

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/** ULID: 48-bit millisecond timestamp + 80 random bits, Crockford Base32, 26 characters, sortable by time. */
export function ulid(now: number = Date.now()): string {
  if (!Number.isInteger(now) || now < 0 || now > 2 ** 48 - 1) throw new Error('ULID time must be a whole number of milliseconds between 0 and 2^48-1');
  let t = now, time = '';
  for (let i = 0; i < 10; i++) { time = CROCKFORD[t % 32] + time; t = Math.floor(t / 32); }
  return time + Array.from({ length: 16 }, () => CROCKFORD[randomIndex(32)]).join('');
}

/** Decode the timestamp part of a ULID. */
export function ulidTime(id: string): number {
  return [...id.slice(0, 10).toUpperCase()].reduce((a, c) => a * 32 + CROCKFORD.indexOf(c), 0);
}

const NANO = 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict';

/** NanoID: URL-safe random ID, 21 characters by default (about 126 bits of randomness). */
export function nanoid(size = 21, alphabet = NANO): string {
  if (!alphabet.length) throw new Error('Alphabet cannot be empty');
  const n = Math.max(1, Math.min(Math.floor(size), 256));
  return Array.from({ length: n }, () => alphabet[randomIndex(alphabet.length)]).join('');
}

export type GeneratorKind = 'uuid-v4' | 'uuid-v7' | 'password' | 'lorem' | 'ulid' | 'nanoid';

export function generate(kind: GeneratorKind, opts: Record<string, unknown>, count: number): string[] {
  const one = (): string => {
    switch (kind) {
      case 'uuid-v4': return uuidv4();
      case 'uuid-v7': return uuidv7();
      case 'password':
        return password(Number(opts.length ?? 16), {
          lower: opts.lower !== false, upper: opts.upper !== false,
          digits: opts.digits !== false, symbols: opts.symbols !== false,
        });
      case 'lorem': return lorem(Number(opts.paragraphs ?? 3));
      case 'ulid': return ulid();
      case 'nanoid': return nanoid(Number(opts.size ?? 21), String(opts.alphabet ?? NANO));
    }
  };
  return Array.from({ length: Math.max(1, Math.min(count, 1000)) }, one);
}
