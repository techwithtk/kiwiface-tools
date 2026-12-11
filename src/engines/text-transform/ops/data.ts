import YAML from 'yaml';
import { XMLParser, XMLBuilder } from 'fast-xml-parser';
import type { TextOp } from './types';

export function parseCsv(text: string, delim = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  let start = true; // a quote is special only at the start of a field (RFC 4180), so 5" screen stays literal
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"' && start) { quoted = true; start = false; }
    else if (c === delim) { row.push(field); field = ''; start = true; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = ''; start = true;
    } else { field += c; start = false; }
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function csvCell(v: unknown): string {
  const t = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

export const dataOps: Record<string, TextOp> = {
  'json-format': (s, o) => JSON.stringify(JSON.parse(s), null, Number(o.indent ?? 2)),
  'json-minify': (s) => JSON.stringify(JSON.parse(s)),
  'json-validate': (s) => { JSON.parse(s); return 'Valid JSON'; },
  'json-to-yaml': (s) => YAML.stringify(JSON.parse(s)),
  'yaml-to-json': (s) => JSON.stringify(YAML.parse(s), null, 2),
  'csv-to-json': (s) => {
    const [head, ...rows] = parseCsv(s.trim());
    if (!head) throw new Error('CSV is empty');
    return JSON.stringify(rows.map((r) => Object.fromEntries(head.map((k, i) => [k, r[i] ?? '']))), null, 2);
  },
  'json-to-csv': (s) => {
    const arr = JSON.parse(s);
    if (!Array.isArray(arr)) throw new Error('JSON must be an array of objects');
    const keys = [...new Set(arr.flatMap((o) => Object.keys(o ?? {})))];
    return [keys.join(','), ...arr.map((o) => keys.map((k) => csvCell(o?.[k])).join(','))].join('\n');
  },
  'json-to-xml': (s) => {
    const v = JSON.parse(s);
    const single = v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 1;
    return new XMLBuilder({ format: true, ignoreAttributes: false }).build(single ? v : { root: v });
  },
  'xml-to-json': (s) => JSON.stringify(new XMLParser({ ignoreAttributes: false }).parse(s), null, 2),
};
