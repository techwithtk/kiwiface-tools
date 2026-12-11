/** Plan 6 developer utilities: code generation from JSON, table conversion, encodings, networking and validators. */
import type { TextOp } from './types';
import { parseCsv } from './data';

const json = (s: string) => {
  try { return JSON.parse(s); } catch (e) { throw new Error(`Invalid JSON: ${(e as Error).message}`); }
};
const pascal = (s: string) => (s.replace(/[^A-Za-z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : '')).replace(/^./, (c) => c.toUpperCase()) || 'Item').replace(/^(\d)/, '_$1');
const singular = (s: string) => (/ies$/i.test(s) ? s.slice(0, -3) + 'y' : /ses$/i.test(s) ? s.slice(0, -2) : /s$/i.test(s) && s.length > 1 ? s.slice(0, -1) : `${s}Item`);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Merge several objects' shapes: key -> list of sample values, plus how many objects had the key. */
function mergeShapes(objs: Record<string, unknown>[]) {
  const keys = new Map<string, { vals: unknown[]; n: number }>();
  for (const o of objs) for (const [k, v] of Object.entries(o)) { const e = keys.get(k) ?? { vals: [], n: 0 }; e.vals.push(v); e.n++; keys.set(k, e); }
  return { keys, total: objs.length };
}

// ---------- JSON -> TypeScript ----------
export function jsonToTs(input: string, root = 'Root'): string {
  const data = json(input);
  const out: string[] = [];
  const used = new Set<string>();
  const name = (hint: string) => { let n = pascal(hint), i = 2; while (used.has(n)) n = `${pascal(hint)}${i++}`; used.add(n); return n; };
  const ident = (k: string) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k));
  const typeOfAll = (vals: unknown[], hint: string): string => {
    const objs = vals.filter(isObj), arrs = vals.filter(Array.isArray);
    const t = new Set<string>();
    for (const v of vals) {
      if (v === null) t.add('null');
      else if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') t.add(typeof v);
    }
    if (objs.length) t.add(iface(objs, hint));
    if (arrs.length) { const el = typeOfAll(arrs.flat(), singular(hint)); t.add(el.includes('|') ? `(${el})[]` : `${el || 'unknown'}[]`); }
    return [...t].join(' | ') || 'unknown';
  };
  const iface = (objs: Record<string, unknown>[], hint: string): string => {
    const n = name(hint);
    const { keys, total } = mergeShapes(objs);
    const lines = [...keys].map(([k, e]) => `  ${ident(k)}${e.n < total ? '?' : ''}: ${typeOfAll(e.vals, k)};`);
    out.push(`export interface ${n} {\n${lines.join('\n')}\n}`);
    return n;
  };
  const top = typeOfAll([data], root);
  if (!isObj(data)) out.push(`export type ${pascal(root)} = ${top};`);
  return out.reverse().join('\n\n');
}

// ---------- JSON -> Go ----------
const INITIALISMS = new Set(['id', 'url', 'uri', 'api', 'http', 'https', 'json', 'xml', 'html', 'css', 'uuid', 'ip', 'sql', 'tcp', 'udp', 'ui', 'os', 'cpu', 'ttl', 'utc', 'ssh', 'tls', 'dns', 'eof', 'acl', 'sku']);
/** Exported Go identifier: PascalCase words, common initialisms upper-cased (UserID, APIURL), never starting with a digit. */
export const goIdent = (s: string) => {
  const words = s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(/[^A-Za-z0-9]+/).filter(Boolean);
  const id = words.map((w) => (INITIALISMS.has(w.toLowerCase()) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join('');
  return !id ? 'Field' : /^\d/.test(id) ? `Num${id}` : id;
};
/** gofmt-style alignment of struct field columns. */
const alignGo = (rows: [string, string, string][]) => {
  const a = Math.max(...rows.map((r) => r[0].length)), b = Math.max(...rows.map((r) => r[1].length));
  return rows.map(([n, t, tag]) => `\t${n.padEnd(a)} ${t.padEnd(b)} ${tag}`).join('\n');
};
export function jsonToGo(input: string, root = 'Root'): string {
  const data = json(input);
  const out: string[] = [];
  const used = new Set<string>();
  const name = (hint: string) => { let n = goIdent(hint), i = 2; while (used.has(n)) n = `${goIdent(hint)}${i++}`; used.add(n); return n; };
  const goType = (vals: unknown[], hint: string): string => {
    const nn = vals.filter((v) => v !== null);
    if (!nn.length) return 'interface{}';
    if (nn.every(isObj)) return `*${struct(nn as Record<string, unknown>[], hint)}`.replace(/^\*/, '');
    if (nn.every(Array.isArray)) return `[]${goType((nn as unknown[][]).flat(), singular(hint))}`;
    if (nn.every((v) => typeof v === 'string')) return 'string';
    if (nn.every((v) => typeof v === 'boolean')) return 'bool';
    if (nn.every((v) => typeof v === 'number')) return nn.every((v) => Number.isInteger(v)) ? 'int64' : 'float64';
    return 'interface{}';
  };
  const struct = (objs: Record<string, unknown>[], hint: string): string => {
    const n = name(hint);
    const { keys, total } = mergeShapes(objs);
    const taken = new Set<string>();
    const fields = [...keys].map(([k, e]): [string, string, string] => {
      const t = goType(e.vals, k);
      const optional = e.n < total || e.vals.some((v) => v === null);
      let f = goIdent(k), i = 2; while (taken.has(f)) f = `${goIdent(k)}${i++}`; taken.add(f);
      return [f, `${optional && !t.startsWith('[]') && t !== 'interface{}' ? '*' : ''}${t}`, `\`json:"${k}${optional ? ',omitempty' : ''}"\``];
    });
    out.push(fields.length ? `type ${n} struct {\n${alignGo(fields)}\n}` : `type ${n} struct{}`);
    return n;
  };
  const t = goType([data], root);
  if (!isObj(data)) out.push(`type ${goIdent(root)} ${t}`);
  return out.reverse().join('\n\n');
}

// ---------- JSON -> JSON Schema ----------
export function jsonToSchema(input: string): string {
  const data = json(input);
  const schemaOf = (vals: unknown[]): Record<string, unknown> => {
    const types = new Set<string>();
    for (const v of vals) types.add(v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'number' ? (Number.isInteger(v) ? 'integer' : 'number') : typeof v === 'object' ? 'object' : typeof v);
    if (types.has('integer') && types.has('number')) types.delete('integer');
    const s: Record<string, unknown> = { type: types.size === 1 ? [...types][0] : [...types] };
    const objs = vals.filter(isObj);
    if (objs.length) {
      const { keys, total } = mergeShapes(objs);
      s.properties = Object.fromEntries([...keys].map(([k, e]) => [k, schemaOf(e.vals)]));
      const req = [...keys].filter(([, e]) => e.n === total).map(([k]) => k);
      if (req.length) s.required = req;
    }
    const arrs = vals.filter(Array.isArray) as unknown[][];
    if (arrs.length && arrs.flat().length) s.items = schemaOf(arrs.flat());
    return s;
  };
  return JSON.stringify({ $schema: 'https://json-schema.org/draft/2020-12/schema', ...schemaOf([data]) }, null, 2);
}

// ---------- tables ----------
const rows = (s: string, delim = ',') => { const r = parseCsv(s.trim(), delim); if (!r.length || !r[0].length) throw new Error('Paste some CSV data with a header row.'); return r; };
const mdCell = (s: string) => s.replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
export function csvToMarkdown(s: string): string {
  const r = rows(s), w = Math.max(...r.map((x) => x.length));
  const pad = (x: string[]) => [...x, ...Array(w - x.length).fill('')];
  const line = (x: string[]) => `| ${pad(x).map(mdCell).join(' | ')} |`;
  return [line(r[0]), `|${' --- |'.repeat(w)}`, ...r.slice(1).map(line)].join('\n');
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function csvToHtml(s: string): string {
  const r = rows(s);
  return `<table>\n  <thead>\n    <tr>${r[0].map((c) => `<th>${esc(c)}</th>`).join('')}</tr>\n  </thead>\n  <tbody>\n${r.slice(1).map((x) => `    <tr>${x.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('\n')}\n  </tbody>\n</table>`;
}
const csvField = (s: string, d: string) => (s.includes(d) || /["\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
export const csvToTsv = (s: string) => rows(s).map((r) => r.map((c) => c.replace(/\t/g, ' ').replace(/\r?\n/g, ' ')).join('\t')).join('\n');
export const tsvToCsv = (s: string) => rows(s, '\t').map((r) => r.map((c) => csvField(c, ',')).join(',')).join('\n');
export function jsonToMarkdownTable(s: string): string {
  const d = json(s);
  const arr = Array.isArray(d) ? d : [d];
  if (!arr.every(isObj)) throw new Error('Paste a JSON array of objects, like [{"name":"Ann","age":31}].');
  const keys = [...new Set(arr.flatMap((o) => Object.keys(o)))];
  const cell = (v: unknown) => mdCell(v === undefined || v === null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v));
  return [`| ${keys.map(mdCell).join(' | ')} |`, `|${' --- |'.repeat(keys.length)}`, ...arr.map((o) => `| ${keys.map((k) => cell(o[k])).join(' | ')} |`)].join('\n');
}

// ---------- URLs ----------
export function queryToJson(s: string): string {
  const q = s.trim().replace(/^[^?]*\?/, '').replace(/#.*$/, '');
  const out: Record<string, string | string[]> = {};
  for (const [k, v] of new URLSearchParams(q)) { const cur = out[k]; out[k] = cur === undefined ? v : Array.isArray(cur) ? [...cur, v] : [cur, v]; }
  return JSON.stringify(out, null, 2);
}
export function jsonToQuery(s: string): string {
  const d = json(s);
  if (!isObj(d)) throw new Error('Paste a JSON object, like {"q":"kiwi","page":2}.');
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(d)) for (const x of Array.isArray(v) ? v : [v]) if (x !== null && x !== undefined) p.append(k, typeof x === 'object' ? JSON.stringify(x) : String(x));
  return p.toString();
}
export function parseUrl(s: string): string {
  let u: URL;
  try { u = new URL(s.trim()); } catch { throw new Error('Enter a full URL including the scheme, like https://example.com/path?x=1.'); }
  const params: Record<string, string | string[]> = JSON.parse(queryToJson(u.search));
  return JSON.stringify({ href: u.href, protocol: u.protocol, username: u.username || undefined, password: u.password ? '••••' : undefined, hostname: u.hostname, port: u.port || '(default)', origin: u.origin, pathname: u.pathname, pathSegments: u.pathname.split('/').filter(Boolean).map(decodeURIComponent), search: u.search, params, hash: u.hash }, null, 2);
}

// ---------- cron & chmod ----------
const CRON_FIELDS = ['Minute', 'Hour', 'Day of month', 'Month', 'Day of week'];
async function cron(s: string): Promise<string> {
  const { default: cronstrue } = await import('cronstrue');
  const expr = s.trim().split('\n')[0].trim();
  let text: string;
  try { text = cronstrue.toString(expr, { use24HourTimeFormat: true, verbose: true }); } catch (e) { throw new Error(String(e).replace(/^Error:\s*/, '')); }
  const parts = expr.split(/\s+/);
  const names = parts.length === 6 ? ['Second', ...CRON_FIELDS] : parts.length === 7 ? ['Second', ...CRON_FIELDS, 'Year'] : CRON_FIELDS;
  return `${text}\n\n${parts.map((p, i) => `${(names[i] ?? '').padEnd(13)} ${p}`).join('\n')}`;
}
export function chmod(s: string): string {
  const t = s.trim().replace(/^-/, '');
  const sym = (d: number) => `${d & 4 ? 'r' : '-'}${d & 2 ? 'w' : '-'}${d & 1 ? 'x' : '-'}`;
  const words = (d: number) => [d & 4 && 'read', d & 2 && 'write', d & 1 && 'execute'].filter(Boolean).join(', ') || 'no access';
  let oct: number[];
  if (/^[0-7]{3,4}$/.test(t)) oct = [...t.slice(-3)].map(Number);
  else if (/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(t)) oct = [0, 3, 6].map((i) => (t[i] === 'r' ? 4 : 0) + (t[i + 1] === 'w' ? 2 : 0) + (/[xst]/.test(t[i + 2]) ? 1 : 0));
  else throw new Error('Enter an octal mode like 755 or a symbolic mode like rwxr-xr-x.');
  const who = ['Owner', 'Group', 'Others'];
  return [`Octal:    ${oct.join('')}`, `Symbolic: ${oct.map(sym).join('')}`, `Command:  chmod ${oct.join('')} filename`, '', ...oct.map((d, i) => `${who[i].padEnd(7)} ${sym(d)}  ${words(d)}`)].join('\n');
}

// ---------- line endings, escapes ----------
export const toUnicodeEscape = (s: string) => [...s].map((c) => { const cp = c.codePointAt(0)!; return cp < 128 && cp >= 32 ? c : cp > 0xffff ? `\\u{${cp.toString(16)}}` : `\\u${cp.toString(16).padStart(4, '0')}`; }).join('');
export const fromUnicodeEscape = (s: string) => s.replace(/\\u\{([0-9a-fA-F]{1,6})\}|\\u([0-9a-fA-F]{4})|\\x([0-9a-fA-F]{2})/g, (_, a, b, c) => String.fromCodePoint(parseInt(a ?? b ?? c, 16)));
export const sqlEscape = (s: string) => `'${s.replace(/'/g, "''")}'`;
export const regexEscape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

// ---------- punycode (RFC 3492) ----------
const B = 36, TMIN = 1, TMAX = 26, SKEW = 38, DAMP = 700;
const adapt = (delta: number, n: number, first: boolean) => { delta = first ? Math.floor(delta / DAMP) : delta >> 1; delta += Math.floor(delta / n); let k = 0; while (delta > 455) { delta = Math.floor(delta / 35); k += B; } return k + Math.floor((36 * delta) / (delta + SKEW)); };
const digit = (d: number) => String.fromCharCode(d + 22 + 75 * (d < 26 ? 1 : 0));
export function punyEncodeLabel(input: string): string {
  const cps = [...input].map((c) => c.codePointAt(0)!);
  let out = cps.filter((c) => c < 128).map((c) => String.fromCharCode(c)).join('');
  const b = out.length; let h = b; if (b) out += '-';
  let n = 128, delta = 0, bias = 72;
  while (h < cps.length) {
    const m = Math.min(...cps.filter((c) => c >= n));
    delta += (m - n) * (h + 1); n = m;
    for (const c of cps) {
      if (c < n) delta++;
      if (c === n) {
        let q = delta;
        for (let k = B; ; k += B) { const t = k <= bias ? TMIN : k >= bias + TMAX ? TMAX : k - bias; if (q < t) break; out += digit(t + ((q - t) % (B - t))); q = Math.floor((q - t) / (B - t)); }
        out += digit(q); bias = adapt(delta, h + 1, h === b); delta = 0; h++;
      }
    }
    delta++; n++;
  }
  return out;
}
export function punyDecodeLabel(input: string): string {
  const out: number[] = [];
  const b = input.lastIndexOf('-');
  for (let j = 0; j < Math.max(0, b); j++) out.push(input.charCodeAt(j));
  let n = 128, bias = 72, i = 0;
  for (let p = b > 0 ? b + 1 : 0; p < input.length;) {
    const old = i;
    for (let w = 1, k = B; ; k += B) {
      if (p >= input.length) throw new Error('Invalid punycode.');
      const c = input.charCodeAt(p++);
      const d = c - 48 < 10 ? c - 22 : c - 65 < 26 ? c - 65 : c - 97 < 26 ? c - 97 : B;
      if (d >= B) throw new Error('Invalid punycode.');
      i += d * w;
      const t = k <= bias ? TMIN : k >= bias + TMAX ? TMAX : k - bias;
      if (d < t) break;
      w *= B - t;
    }
    bias = adapt(i - old, out.length + 1, old === 0);
    n += Math.floor(i / (out.length + 1)); i %= out.length + 1;
    out.splice(i++, 0, n);
  }
  return String.fromCodePoint(...out);
}
const perLine = (s: string, f: (line: string) => string) => s.split(/\r?\n/).map((l) => l.trim()).map((l) => (l ? f(l) : l)).join('\n').trim();
const DOTS = /[.\u3002\uff0e\uff61]/;
export const toPunycode = (s: string) => perLine(s, (d) => d.normalize('NFC').toLowerCase().replace(/[\u00ad\u200b\ufe00-\ufe0f]/g, '').split(DOTS).map((l) => (/^[\x00-\x7f]*$/.test(l) ? l : `xn--${punyEncodeLabel(l)}`)).join('.'));
export const fromPunycode = (s: string) => perLine(s, (d) => d.split('.').map((l) => (/^xn--/i.test(l) ? punyDecodeLabel(l.slice(4).toLowerCase()) : l)).join('.'));

// ---------- IP ----------
export function ipToInt(s: string): number {
  const p = s.trim().split('.');
  if (p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || +x > 255)) throw new Error(`"${s.trim()}" is not a valid IPv4 address.`);
  return p.reduce((a, x) => a * 256 + Number(x), 0);
}
export const intToIp = (n: number) => [24, 16, 8, 0].map((sh) => Math.floor(n / 2 ** sh) % 256).join('.');
export function subnet(s: string): string {
  const m = /^\s*([\d.]+)\s*(?:\/\s*(\d{1,2})|\s+([\d.]+))?\s*$/.exec(s);
  if (!m) throw new Error('Enter an address with a prefix, like 192.168.1.10/24, or an address and a mask.');
  const ip = ipToInt(m[1]);
  let bits: number;
  if (m[2] !== undefined) { bits = +m[2]; if (bits > 32) throw new Error('The prefix length must be 0 to 32.'); }
  else if (m[3]) { const mk = ipToInt(m[3]); bits = mk.toString(2).padStart(32, '0').indexOf('0'); if (bits < 0) bits = 32; if ((mk.toString(2).padStart(32, '0').slice(bits)).includes('1')) throw new Error('That subnet mask is not contiguous.'); }
  else bits = 24;
  const size = 2 ** (32 - bits), net = Math.floor(ip / size) * size, bc = net + size - 1;
  const mask = 2 ** 32 - size;
  const hosts = bits >= 31 ? size : size - 2;
  const first = bits >= 31 ? net : net + 1, last = bits >= 31 ? bc : bc - 1;
  const a = Math.floor(ip / 2 ** 24);
  const cls = ipToInt(m[1]) >= 0 && (a === 10 || (a === 172 && Math.floor(ip / 2 ** 16) % 256 >= 16 && Math.floor(ip / 2 ** 16) % 256 <= 31) || (a === 192 && Math.floor(ip / 2 ** 16) % 256 === 168)) ? 'Private (RFC 1918)' : a === 127 ? 'Loopback' : a >= 224 ? 'Multicast or reserved' : 'Public';
  const bin = (n: number) => n.toString(2).padStart(32, '0').replace(/(.{8})(?!$)/g, '$1.');
  return [
    ['Address', intToIp(ip)], ['CIDR', `${intToIp(net)}/${bits}`], ['Subnet mask', intToIp(mask)], ['Wildcard mask', intToIp(2 ** 32 - 1 - mask)],
    ['Network address', intToIp(net)], ['Broadcast address', bits >= 31 ? '(none)' : intToIp(bc)], ['First usable host', intToIp(first)], ['Last usable host', intToIp(last)],
    ['Usable hosts', hosts.toLocaleString('en-US')], ['Total addresses', size.toLocaleString('en-US')], ['Address type', cls], ['Mask in binary', bin(mask)],
  ].map(([k, v]) => `${k.padEnd(18)} ${v}`).join('\n');
}

// ---------- checksums & encodings ----------
let CRC: Uint32Array | null = null;
export function crc32(s: string): string {
  if (!CRC) { CRC = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } }
  let c = 0xffffffff;
  for (const b of new TextEncoder().encode(s)) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return ((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function base32Encode(s: string): string {
  let bits = 0, val = 0, out = '';
  for (const b of new TextEncoder().encode(s)) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits) out += B32[(val << (5 - bits)) & 31];
  return out + '='.repeat((8 - (out.length % 8)) % 8);
}
export function base32Decode(s: string): string {
  const t = s.replace(/[\s=]/g, '').toUpperCase();
  let bits = 0, val = 0; const out: number[] = [];
  for (const c of t) { const i = B32.indexOf(c); if (i < 0) throw new Error(`"${c}" is not a Base32 character (A–Z, 2–7).`); val = (val << 5) | i; bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
  return new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(out));
}
const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export function base58Encode(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let n = 0n; for (const b of bytes) n = n * 256n + BigInt(b);
  let out = ''; while (n > 0n) { out = B58[Number(n % 58n)] + out; n /= 58n; }
  for (const b of bytes) { if (b) break; out = `1${out}`; }
  return out;
}
export function base58Decode(s: string): string {
  const t = s.trim();
  let n = 0n;
  for (const c of t) { const i = B58.indexOf(c); if (i < 0) throw new Error(`"${c}" is not a Base58 character.`); n = n * 58n + BigInt(i); }
  const out: number[] = []; while (n > 0n) { out.unshift(Number(n % 256n)); n /= 256n; }
  for (const c of t) { if (c !== '1') break; out.unshift(0); }
  return new TextDecoder().decode(new Uint8Array(out));
}

// ---------- JSON shape ----------
const sortDeep = (v: unknown): unknown => (Array.isArray(v) ? v.map(sortDeep) : isObj(v) ? Object.fromEntries(Object.keys(v).sort((a, b) => a.localeCompare(b)).map((k) => [k, sortDeep(v[k])])) : v);
export function flatten(v: unknown, prefix = '', out: Record<string, unknown> = {}): Record<string, unknown> {
  if (isObj(v) || Array.isArray(v)) {
    const entries = Object.entries(v);
    if (!entries.length && prefix) out[prefix] = v;
    for (const [k, x] of entries) flatten(x, prefix ? `${prefix}.${k}` : k, out);
  } else out[prefix] = v;
  return out;
}
export function unflatten(o: Record<string, unknown>): unknown {
  const root: Record<string, unknown> = {};
  for (const [path, v] of Object.entries(o)) {
    const keys = path.split('.');
    let cur: Record<string, unknown> = root;
    keys.forEach((k, i) => { if (i === keys.length - 1) cur[k] = v; else cur = (cur[k] ??= /^\d+$/.test(keys[i + 1]) ? [] : {}) as Record<string, unknown>; });
  }
  return root;
}
export function envToJson(s: string): string {
  const out: Record<string, string> = {};
  for (const raw of s.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_.-]*)\s*=\s*(.*)$/.exec(line);
    if (!m) throw new Error(`Cannot read this line: ${line}`);
    let v = m[2];
    if (/^"/.test(v)) v = JSON.parse(v.replace(/^("(?:[^"\\]|\\.)*").*$/, '$1'));
    else if (/^'/.test(v)) v = v.replace(/^'([^']*)'.*$/, '$1');
    else v = v.replace(/\s+#.*$/, '').trim();
    out[m[1]] = v;
  }
  return JSON.stringify(out, null, 2);
}
export function jsonToEnv(s: string): string {
  const d = json(s);
  if (!isObj(d)) throw new Error('Paste a JSON object of keys and values.');
  return Object.entries(flatten(d)).map(([k, v]) => {
    const key = k.replace(/[^A-Za-z0-9]+/g, '_').toUpperCase();
    const val = v === null || v === undefined ? '' : String(v);
    return `${key}=${/^[\w./:@-]*$/.test(val) ? val : JSON.stringify(val)}`;
  }).join('\n');
}

// ---------- HTML -> JSX ----------
const ATTR: Record<string, string> = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength', colspan: 'colSpan', rowspan: 'rowSpan', autocomplete: 'autoComplete', autofocus: 'autoFocus', enctype: 'encType', contenteditable: 'contentEditable', crossorigin: 'crossOrigin', srcset: 'srcSet', 'accept-charset': 'acceptCharset', 'http-equiv': 'httpEquiv', frameborder: 'frameBorder', allowfullscreen: 'allowFullScreen', novalidate: 'noValidate', spellcheck: 'spellCheck', 'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin', 'fill-rule': 'fillRule', 'clip-rule': 'clipRule', 'xlink:href': 'xlinkHref', 'viewbox': 'viewBox' };
const VOID = /<(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)(\b[^>]*?)\s*\/?>/gi;
const camel = (s: string) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
export function htmlToJsx(s: string): string {
  let t = s.replace(/<!--([\s\S]*?)-->/g, '{/*$1*/}');
  t = t.replace(/<([a-zA-Z][\w-]*)(\s[^<>]*?)?(\/?)>/g, (_, tag: string, attrs = '', slash: string) => {
    const a = attrs.replace(/([\w:-]+)(\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+))?/g, (m: string, name: string, _eq: string, val: string | undefined) => {
      const low = name.toLowerCase();
      if (low.startsWith('on') && val) return `${name.slice(0, 2)}${name[2].toUpperCase()}${name.slice(3)}={() => {/* ${val.slice(1, -1).replace(/\*\//g, '* /')} */}}`;
      if (low === 'style' && val) {
        const body = val.slice(1, -1).split(';').map((d) => d.trim()).filter(Boolean).map((d) => { const i = d.indexOf(':'); const k = d.slice(0, i).trim(), v = d.slice(i + 1).trim(); return `${k.startsWith('--') ? `'${k}'` : camel(k)}: ${/^-?\d+(\.\d+)?$/.test(v) ? v : `'${v.replace(/'/g, "\\'")}'`}`; }).join(', ');
        return `style={{ ${body} }}`;
      }
      const nm = ATTR[low] ?? (low.startsWith('data-') || low.startsWith('aria-') ? low : name);
      if (!val) return `${nm}`;
      return `${nm}=${val.startsWith('"') || val.startsWith("'") ? val : `"${val}"`}`;
    });
    return `<${tag}${a}${slash}>`;
  });
  t = t.replace(VOID, (_, tag: string, attrs: string) => `<${tag}${attrs.replace(/\s*\/$/, '')} />`);
  return t;
}

// ---------- number to words ----------
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const SCALE = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion'];
const under1000 = (n: number) => {
  const h = Math.floor(n / 100), r = n % 100;
  const rest = r < 20 ? (r ? ONES[r] : '') : `${TENS[Math.floor(r / 10)]}${r % 10 ? `-${ONES[r % 10]}` : ''}`;
  return [h ? `${ONES[h]} hundred` : '', rest].filter(Boolean).join(' ');
};
export function numberToWords(s: string): string {
  const t = s.trim().replace(/[,_\s]/g, '');
  const m = /^(-)?(\d+)(?:\.(\d+))?$/.exec(t);
  if (!m) throw new Error('Enter a number, like 1234 or 98.65.');
  const int = m[2].replace(/^0+(?=\d)/, '');
  if (int.length > 36) throw new Error('Numbers up to 36 digits are supported.');
  const groups: number[] = [];
  for (let i = int.length; i > 0; i -= 3) groups.unshift(Number(int.slice(Math.max(0, i - 3), i)));
  const words = int === '0' ? 'zero' : groups.map((g, i) => (g ? `${under1000(g)}${SCALE[groups.length - 1 - i] ? ` ${SCALE[groups.length - 1 - i]}` : ''}` : '')).filter(Boolean).join(' ');
  const dec = m[3] ? ` point ${[...m[3]].map((d) => ONES[+d]).join(' ')}` : '';
  const cheque = `\n\nCheque style: ${m[1] ? 'minus ' : ''}${words} and ${(m[3] ?? '00').padEnd(2, '0').slice(0, 2)}/100`;
  return `${m[1] ? 'minus ' : ''}${words}${dec}${cheque}`;
}

// ---------- validators ----------
export function luhn(s: string): string {
  const d = s.replace(/[\s-]/g, '');
  if (!/^\d{8,19}$/.test(d)) throw new Error('Enter 8 to 19 digits. Spaces and dashes are ignored.');
  let sum = 0;
  for (let i = 0; i < d.length; i++) { let x = +d[d.length - 1 - i]; if (i % 2) { x *= 2; if (x > 9) x -= 9; } sum += x; }
  const ok = sum % 10 === 0;
  const brand = /^4/.test(d) ? 'Visa' : /^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(d) ? 'Mastercard' : /^3[47]/.test(d) ? 'American Express' : /^6(011|5|4[4-9])/.test(d) ? 'Discover' : /^35(2[89]|[3-8]\d)/.test(d) ? 'JCB' : /^3(0[0-5]|[68])/.test(d) ? 'Diners Club' : /^(62|81)/.test(d) ? 'UnionPay' : 'Unknown';
  const check = (() => { let s2 = 0; const body = d.slice(0, -1); for (let i = 0; i < body.length; i++) { let x = +body[body.length - 1 - i]; if (i % 2 === 0) { x *= 2; if (x > 9) x -= 9; } s2 += x; } return (10 - (s2 % 10)) % 10; })();
  return [`Luhn check:   ${ok ? 'PASS ✓ (the number is well-formed)' : 'FAIL ✗ (typo or invalid number)'}`, `Length:       ${d.length} digits`, `Card network: ${brand} (from the first digits)`, ok ? '' : `Expected last digit: ${check}`, '', 'A pass only means the digits are consistent. It does not mean the card exists or is active.'].filter((x, i) => x || i > 3).join('\n');
}
export function iban(s: string): string {
  const t = s.replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(t)) throw new Error('An IBAN starts with a 2-letter country code and 2 check digits, followed by up to 30 letters and digits.');
  const LEN: Record<string, number> = { AD: 24, AE: 23, AL: 28, AT: 20, AZ: 28, BA: 20, BE: 16, BG: 22, BH: 22, BR: 29, CH: 21, CR: 22, CY: 28, CZ: 24, DE: 22, DK: 18, DO: 28, EE: 20, EG: 29, ES: 24, FI: 18, FO: 18, FR: 27, GB: 22, GE: 22, GI: 23, GL: 18, GR: 27, GT: 28, HR: 21, HU: 28, IE: 22, IL: 23, IQ: 23, IS: 26, IT: 27, JO: 30, KW: 30, KZ: 20, LB: 28, LI: 21, LT: 20, LU: 20, LV: 21, MC: 27, MD: 24, ME: 22, MK: 19, MR: 27, MT: 31, MU: 30, NL: 18, NO: 15, PK: 24, PL: 28, PS: 29, PT: 25, QA: 29, RO: 24, RS: 22, SA: 24, SE: 24, SI: 19, SK: 24, SM: 27, TN: 24, TR: 26, UA: 29, VG: 24, XK: 20 };
  const cc = t.slice(0, 2);
  const digits = (t.slice(4) + t.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rem = 0; for (const ch of digits) rem = (rem * 10 + +ch) % 97;
  const lenOk = LEN[cc] ? t.length === LEN[cc] : null;
  const ok = rem === 1 && lenOk !== false;
  return [`IBAN:        ${t.replace(/(.{4})/g, '$1 ').trim()}`, `Valid:       ${ok ? 'YES ✓' : 'NO ✗'}`, `Checksum:    ${rem === 1 ? 'correct (mod 97 = 1)' : 'wrong: check for a typo'}`, `Country:     ${cc}${LEN[cc] ? ` (expects ${LEN[cc]} characters, got ${t.length})` : ' (length not checked)'}`, `Bank code and account: ${t.slice(4)}`].join('\n');
}
export function isbn(s: string): string {
  const t = s.replace(/[\s-]/g, '').toUpperCase();
  const c10 = (d: string) => { const s2 = [...d.slice(0, 9)].reduce((a, x, i) => a + (10 - i) * +x, 0); const c = (11 - (s2 % 11)) % 11; return c === 10 ? 'X' : String(c); };
  const c13 = (d: string) => String((10 - ([...d.slice(0, 12)].reduce((a, x, i) => a + +x * (i % 2 ? 3 : 1), 0) % 10)) % 10);
  if (/^\d{9}[\dX]$/.test(t)) {
    const ok = c10(t) === t[9];
    const i13 = `978${t.slice(0, 9)}`;
    return [`ISBN-10:  ${t}  ${ok ? 'valid ✓' : `invalid ✗ (check digit should be ${c10(t)})`}`, `ISBN-13:  ${i13}${c13(i13)}`].join('\n');
  }
  if (/^\d{13}$/.test(t)) {
    const ok = c13(t) === t[12];
    const out = [`ISBN-13:  ${t}  ${ok ? 'valid ✓' : `invalid ✗ (check digit should be ${c13(t)})`}`];
    if (!/^97[89]/.test(t)) out.push('Note: ISBN-13 numbers start with 978 or 979.');
    if (t.startsWith('978')) out.push(`ISBN-10:  ${t.slice(3, 12)}${c10(t.slice(3, 12))}`);
    else out.push('ISBN-10:  none (979 ISBNs have no ISBN-10 form)');
    return out.join('\n');
  }
  throw new Error('Enter a 10-digit or 13-digit ISBN. Dashes and spaces are ignored.');
}

export const devtoolOps: Record<string, TextOp> = {
  'json-to-typescript': (s) => jsonToTs(s),
  'json-to-go': (s) => jsonToGo(s),
  'json-to-schema': (s) => jsonToSchema(s),
  'csv-to-markdown': (s) => csvToMarkdown(s),
  'csv-to-html': (s) => csvToHtml(s),
  'csv-to-tsv': (s) => csvToTsv(s),
  'tsv-to-csv': (s) => tsvToCsv(s),
  'json-to-markdown-table': (s) => jsonToMarkdownTable(s),
  'query-to-json': (s) => queryToJson(s),
  'json-to-query': (s) => jsonToQuery(s),
  'url-parse': (s) => parseUrl(s),
  cron,
  chmod: (s) => chmod(s),
  'crlf-to-lf': (s) => s.replace(/\r\n?/g, '\n'),
  'lf-to-crlf': (s) => s.replace(/\r?\n/g, '\r\n'),
  'unicode-escape': (s) => toUnicodeEscape(s),
  'unicode-unescape': (s) => fromUnicodeEscape(s),
  'to-punycode': (s) => toPunycode(s),
  'from-punycode': (s) => fromPunycode(s),
  'sql-escape': (s) => sqlEscape(s),
  'regex-escape': (s) => regexEscape(s),
  'html-to-jsx': (s) => htmlToJsx(s),
  subnet: (s) => subnet(s),
  'ip-to-decimal': (s) => s.trim().split(/\s+/).map((x) => `${x} → ${ipToInt(x)}`).join('\n'),
  'decimal-to-ip': (s) => s.trim().split(/\s+/).map((x) => { const n = Number(x); if (!Number.isInteger(n) || n < 0 || n > 4294967295) throw new Error(`"${x}" must be a whole number from 0 to 4294967295.`); return `${x} → ${intToIp(n)}`; }).join('\n'),
  crc32: (s) => crc32(s),
  'base32-encode': (s) => base32Encode(s),
  'base32-decode': (s) => base32Decode(s),
  'base58-encode': (s) => base58Encode(s),
  'base58-decode': (s) => base58Decode(s),
  'json-sort-keys': (s) => JSON.stringify(sortDeep(json(s)), null, 2),
  'json-flatten': (s) => JSON.stringify(flatten(json(s)), null, 2),
  'json-unflatten': (s) => { const d = json(s); if (!isObj(d)) throw new Error('Paste a flat JSON object with dotted keys, like {"a.b": 1}.'); return JSON.stringify(unflatten(d), null, 2); },
  'json-to-toml': async (s) => { const { stringify } = await import('smol-toml'); const d = json(s); if (!isObj(d)) throw new Error('TOML needs a JSON object at the top level.'); return stringify(d); },
  'toml-to-json': async (s) => { const { parse } = await import('smol-toml'); try { return JSON.stringify(parse(s, { integersAsBigInt: 'asNeeded' }), (_, v) => (typeof v === 'bigint' ? `__BIG__${v}__` : v), 2).replace(/"__BIG__(-?\d+)__"/g, '$1'); } catch (e) { throw new Error(String((e as Error).message).split('\n')[0]); } },
  'env-to-json': (s) => envToJson(s),
  'json-to-env': (s) => jsonToEnv(s),
  'number-to-words': (s) => numberToWords(s),
  luhn: (s) => luhn(s),
  iban: (s) => iban(s),
  isbn: (s) => isbn(s),
};
