import SparkMD5 from 'spark-md5';
import type { TextOp } from './types';

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };

function toBase64(s: string): string {
  let bin = '';
  for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b);
  return btoa(bin);
}

function fromBase64(s: string): string {
  const bin = atob(s.trim().replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const sha = (algo: string): TextOp => async (s) => hex(await crypto.subtle.digest(algo, new TextEncoder().encode(s)));

export const encodeOps: Record<string, TextOp> = {
  'base64-encode': (s) => toBase64(s),
  'base64-decode': (s) => fromBase64(s),
  'url-encode': (s) => encodeURIComponent(s),
  'url-decode': (s) => decodeURIComponent(s.replace(/\+/g, ' ')),
  'html-encode': (s) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'),
  'html-decode': (s) =>
    s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
      if (code[0] === '#') {
        const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return Number.isFinite(n) ? String.fromCodePoint(n) : m;
      }
      return NAMED[code.toLowerCase()] ?? m;
    }),
  md5: (s) => SparkMD5.hash(s),
  sha1: sha('SHA-1'),
  sha256: sha('SHA-256'),
  sha384: sha('SHA-384'),
  sha512: sha('SHA-512'),
};
