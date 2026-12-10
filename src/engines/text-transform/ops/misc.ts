import type { TextOp } from './types';

function b64url(part: string): string {
  const b = part.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b + '='.repeat((4 - (b.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

const PREFIX: Record<number, RegExp> = { 2: /^0b/i, 8: /^0o/i, 16: /^0x/i, 10: /^$/ };
const DIGITS: Record<number, RegExp> = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/i };
const BIGINT_PREFIX: Record<number, string> = { 2: '0b', 8: '0o', 10: '', 16: '0x' };

function convertOne(raw: string, from: number, to: number): string {
  let s = raw.trim().replace(/[_\s]/g, '');
  if (!s) return '';
  const neg = s.startsWith('-');
  if (neg) s = s.slice(1);
  s = s.replace(PREFIX[from], '');
  if (!DIGITS[from]?.test(s)) throw new Error(`Not a valid base-${from} number: ${raw.trim()}`);
  const n = BigInt(BIGINT_PREFIX[from] + s);
  return (neg ? '-' : '') + n.toString(to);
}

export const miscOps: Record<string, TextOp> = {
  'jwt-decode': (s) => {
    const parts = s.trim().split('.');
    if (parts.length < 2) throw new Error('Not a JWT: expected header.payload.signature');
    const header = JSON.parse(b64url(parts[0]));
    const payload = JSON.parse(b64url(parts[1]));
    const lines = ['// Header', JSON.stringify(header, null, 2), '', '// Payload', JSON.stringify(payload, null, 2)];
    for (const [k, label] of [['iat', 'Issued at'], ['nbf', 'Not before'], ['exp', 'Expires']] as const) {
      if (typeof payload[k] === 'number') lines.push(`${label} (UTC): ${new Date(payload[k] * 1000).toISOString()}`);
    }
    lines.push('', 'Note: the signature is not verified.');
    return lines.join('\n');
  },
  'timestamp-to-date': (s) => {
    const n = Number(s.trim());
    if (!Number.isFinite(n)) throw new Error('Enter a number of seconds or milliseconds');
    const d = new Date(Math.abs(n) >= 1e12 ? n : n * 1000);
    return `UTC: ${d.toISOString()}\nLocal: ${d.toString()}`;
  },
  'date-to-timestamp': (s) => {
    const ms = Date.parse(s.trim());
    if (Number.isNaN(ms)) throw new Error('Could not read that date. Try 2026-12-10T09:30:00Z');
    return `Seconds: ${Math.floor(ms / 1000)}\nMilliseconds: ${ms}`;
  },
  'base-convert': (s, o) => {
    const from = Number(o.from), to = Number(o.to);
    return s.split('\n').map((l) => convertOne(l, from, to)).join('\n');
  },
  slugify: (s) =>
    s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
  'json-escape': (s) => JSON.stringify(s).slice(1, -1),
  'json-unescape': (s) => JSON.parse(`"${s}"`),
};
