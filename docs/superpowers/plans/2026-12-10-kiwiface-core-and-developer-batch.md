# KiwiFace Core + Developer Batch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A working static KiwiFace site (home, category, tool pages, ⌘K search, drop zone, recents/favorites, offline) with ~54 developer tools, all running in the browser.

**Architecture:** Astro builds one static HTML page per registry entry. Each page mounts a Preact `ToolRunner` island that lazy-loads its engine UI. Engines are pure `process` functions (unit-tested) plus a small UI. Tools are config entries in `src/tools/*.ts`.

**Tech Stack:** Astro (latest), Preact, Tailwind CSS v4 (`@tailwindcss/vite`), TypeScript, Vitest, `yaml`, `fast-xml-parser`, `spark-md5`.

## Global Constraints

- Project root: `/Users/taufiquekhan/kiwiface`
- License: AGPL-3.0-only. "KiwiFace" name/logo excluded (see `TRADEMARK.md`).
- Site URL: `https://kiwiface.com`
- No network processing: tool code never sends user input anywhere.
- SEO bar: tool is indexable only if `body` ≥ 100 words AND `faq.length` ≥ 2; otherwise page gets `<meta name="robots" content="noindex">` and is left out of the sitemap.
- Slugs: lowercase kebab-case, unique.
- Banner text exactly: "The only official KiwiFace is kiwiface.com"
- Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`

---

### Task 1: Scaffold project

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `src/styles/global.css`, `src/pages/index.astro` (placeholder), `LICENSE`, `TRADEMARK.md`, `README.md`

**Interfaces:**
- Produces: `npm run build`, `npm test`, `npm run test:smoke` scripts; `src/styles/global.css` with `kiwi-*` colors.

- [ ] **Step 1: package.json**

```json
{
  "name": "kiwiface",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "license": "AGPL-3.0-only",
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "test": "vitest run",
    "test:smoke": "node scripts/smoke.mjs"
  }
}
```

- [ ] **Step 2: Install deps**

Run: `npm i astro @astrojs/preact preact tailwindcss @tailwindcss/vite yaml fast-xml-parser spark-md5 && npm i -D vitest typescript @types/spark-md5`

- [ ] **Step 3: Config files**

`astro.config.mjs`:
```js
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://kiwiface.com',
  integrations: [preact()],
  vite: { plugins: [tailwindcss()] },
});
```

`tsconfig.json`:
```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"],
  "compilerOptions": { "jsx": "react-jsx", "jsxImportSource": "preact" }
}
```

`vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['src/**/*.test.ts'] } });
```

`.gitignore`:
```
node_modules/
dist/
.astro/
.DS_Store
```

`src/styles/global.css`:
```css
@import "tailwindcss";

@theme {
  --color-kiwi-50: #f3f9ec;
  --color-kiwi-100: #e2f1d0;
  --color-kiwi-500: #7cb342;
  --color-kiwi-600: #689f38;
  --color-kiwi-700: #558b2f;
  --color-kiwi-900: #2f4f17;
}

html { color-scheme: light dark; }
```

`src/pages/index.astro` (placeholder, replaced in Task 9):
```astro
---
import '../styles/global.css';
---
<html lang="en"><body class="p-8"><h1 class="text-kiwi-600 text-3xl">KiwiFace</h1></body></html>
```

- [ ] **Step 4: Legal files**

Run: `curl -fsSL https://www.gnu.org/licenses/agpl-3.0.txt -o LICENSE`

`TRADEMARK.md`:
```md
# Trademark

The code in this repository is licensed under AGPL-3.0. The license does not grant any right to use the name "KiwiFace", the KiwiFace logo, or the kiwiface.com domain.

You may fork and host this code, but you must use a different name and logo, and must not present your site as the official KiwiFace. The only official KiwiFace is kiwiface.com.
```

`README.md`:
```md
# KiwiFace

Free, open-source tools that run entirely in your browser. Nothing is uploaded.

- Live: https://kiwiface.com
- License: AGPL-3.0 (code). Name and logo: see TRADEMARK.md.

## Develop

    npm install
    npm run dev
    npm test

## Add a tool

1. Pick an engine in `src/engines/`.
2. Add a `ToolDef` to the right file in `src/tools/`.
3. Write a unique `body` (100+ words) and 2+ FAQ entries.
```

- [ ] **Step 5: Verify build**

Run: `npm run build`
Expected: completes, `dist/index.html` exists.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "chore: scaffold Astro + Preact + Tailwind project"
```

---

### Task 2: Registry types and validation

**Files:**
- Create: `src/engines/ids.ts`, `src/engines/types.ts`, `src/tools/types.ts`, `src/tools/categories.ts`, `src/tools/validate.ts`
- Test: `src/tools/validate.test.ts`

**Interfaces:**
- Produces:
  - `ENGINE_IDS`, `type EngineId` (`'text-transform' | 'generator' | 'regex' | 'diff'`)
  - `interface EngineProps { params: Record<string, unknown>; accepts?: string[] }`
  - `type CategoryId = 'pdf' | 'image' | 'developer'`, `CATEGORIES: { id, name, description }[]`
  - `interface ToolDef { slug; title; category: CategoryId; engine: EngineId; params: Record<string, unknown>; summary; body; faq: {q;a}[]; keywords: string[]; accepts?: string[] }`
  - `validateRegistry(list: ToolDef[]): void` (throws), `isIndexable(t: ToolDef): boolean`, `wordCount(s: string): number`

- [ ] **Step 1: Write failing test** `src/tools/validate.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import { validateRegistry, isIndexable, wordCount } from './validate';
import type { ToolDef } from './types';

const base: ToolDef = {
  slug: 'json-formatter', title: 'JSON Formatter', category: 'developer',
  engine: 'text-transform', params: { op: 'json-format' }, summary: 's',
  body: 'word '.repeat(100), faq: [{ q: 'a', a: 'b' }, { q: 'c', a: 'd' }], keywords: [],
};

describe('validateRegistry', () => {
  it('accepts a valid list', () => {
    expect(() => validateRegistry([base])).not.toThrow();
  });
  it('rejects duplicate slugs', () => {
    expect(() => validateRegistry([base, base])).toThrow(/Duplicate tool slug: json-formatter/);
  });
  it('rejects unknown engines', () => {
    expect(() => validateRegistry([{ ...base, engine: 'nope' as never }])).toThrow(/Unknown engine/);
  });
  it('rejects bad slugs', () => {
    expect(() => validateRegistry([{ ...base, slug: 'Bad Slug' }])).toThrow(/Bad slug/);
  });
});

describe('isIndexable', () => {
  it('needs 100 words and 2 faq', () => {
    expect(isIndexable(base)).toBe(true);
    expect(isIndexable({ ...base, body: 'too short' })).toBe(false);
    expect(isIndexable({ ...base, faq: [] })).toBe(false);
  });
  it('counts words', () => {
    expect(wordCount('  a b\n c ')).toBe(3);
  });
});
```

- [ ] **Step 2: Run** `npx vitest run src/tools/validate.test.ts` → FAIL (module not found)

- [ ] **Step 3: Implement**

`src/engines/ids.ts`:
```ts
export const ENGINE_IDS = ['text-transform', 'generator', 'regex', 'diff'] as const;
export type EngineId = (typeof ENGINE_IDS)[number];
```

`src/engines/types.ts`:
```ts
export interface EngineProps {
  params: Record<string, unknown>;
  accepts?: string[];
}
```

`src/tools/types.ts`:
```ts
import type { EngineId } from '../engines/ids';

export type CategoryId = 'pdf' | 'image' | 'developer';

export interface FaqItem { q: string; a: string }

export interface ToolDef {
  slug: string;
  title: string;
  category: CategoryId;
  engine: EngineId;
  params: Record<string, unknown>;
  summary: string;
  body: string;
  faq: FaqItem[];
  keywords: string[];
  accepts?: string[];
}
```

`src/tools/categories.ts`:
```ts
import type { CategoryId } from './types';

export interface Category { id: CategoryId; name: string; description: string; icon: string }

export const CATEGORIES: Category[] = [
  { id: 'pdf', name: 'PDF', description: 'Merge, split, compress and edit PDFs.', icon: '📄' },
  { id: 'image', name: 'Images', description: 'Convert, compress, resize and edit images.', icon: '🖼️' },
  { id: 'developer', name: 'Developer', description: 'Format, convert, encode and hash data.', icon: '🛠️' },
];
```

`src/tools/validate.ts`:
```ts
import { ENGINE_IDS } from '../engines/ids';
import type { ToolDef } from './types';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function wordCount(s: string): number {
  return s.split(/\s+/).filter(Boolean).length;
}

export function isIndexable(t: ToolDef): boolean {
  return wordCount(t.body) >= 100 && t.faq.length >= 2;
}

export function validateRegistry(list: ToolDef[]): void {
  const seen = new Set<string>();
  for (const t of list) {
    if (!SLUG.test(t.slug)) throw new Error(`Bad slug: ${t.slug}`);
    if (seen.has(t.slug)) throw new Error(`Duplicate tool slug: ${t.slug}`);
    seen.add(t.slug);
    if (!(ENGINE_IDS as readonly string[]).includes(t.engine)) {
      throw new Error(`Unknown engine "${t.engine}" in ${t.slug}`);
    }
  }
}
```

- [ ] **Step 4: Run** `npx vitest run src/tools/validate.test.ts` → PASS
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: tool registry types and validation"`

---

### Task 3: Text ops — JSON, YAML, CSV, XML

**Files:**
- Create: `src/engines/text-transform/ops/data.ts`
- Test: `src/engines/text-transform/ops/data.test.ts`

**Interfaces:**
- Produces: `type TextOp = (input: string, opts: Record<string, unknown>) => string | Promise<string>` (in `src/engines/text-transform/ops/types.ts`); `dataOps: Record<string, TextOp>` with keys `json-format, json-minify, json-validate, json-to-yaml, yaml-to-json, json-to-csv, csv-to-json, json-to-xml, xml-to-json`; `parseCsv(text: string, delim?: string): string[][]`

- [ ] **Step 1: Failing test**

```ts
import { describe, it, expect } from 'vitest';
import { dataOps, parseCsv } from './data';

describe('data ops', () => {
  it('formats and minifies JSON', () => {
    expect(dataOps['json-format']('{"a":1}', { indent: 2 })).toBe('{\n  "a": 1\n}');
    expect(dataOps['json-minify']('{ "a" : 1 }', {})).toBe('{"a":1}');
  });
  it('validates JSON', () => {
    expect(dataOps['json-validate']('[1]', {})).toBe('Valid JSON');
    expect(() => dataOps['json-validate']('{', {})).toThrow();
  });
  it('round-trips YAML', () => {
    expect(dataOps['json-to-yaml']('{"a":[1,2]}', {})).toBe('a:\n  - 1\n  - 2\n');
    expect(dataOps['yaml-to-json']('a: 1', {})).toBe('{\n  "a": 1\n}');
  });
  it('parses CSV with quotes', () => {
    expect(parseCsv('a,b\n"x, y","say ""hi"""')).toEqual([['a', 'b'], ['x, y', 'say "hi"']]);
  });
  it('converts CSV <-> JSON', () => {
    expect(JSON.parse(dataOps['csv-to-json']('name,age\nAna,30', {}) as string)).toEqual([{ name: 'Ana', age: '30' }]);
    expect(dataOps['json-to-csv']('[{"a":1,"b":"x,y"}]', {})).toBe('a,b\n1,"x,y"');
    expect(() => dataOps['json-to-csv']('{"a":1}', {})).toThrow(/array/);
  });
  it('converts XML <-> JSON', () => {
    expect(dataOps['json-to-xml']('{"note":{"to":"Ana"}}', {})).toContain('<to>Ana</to>');
    expect(JSON.parse(dataOps['xml-to-json']('<a><b>1</b></a>', {}) as string)).toEqual({ a: { b: 1 } });
  });
});
```

- [ ] **Step 2: Run** `npx vitest run src/engines/text-transform/ops/data.test.ts` → FAIL

- [ ] **Step 3: Implement**

`src/engines/text-transform/ops/types.ts`:
```ts
export type TextOp = (input: string, opts: Record<string, unknown>) => string | Promise<string>;
```

`src/engines/text-transform/ops/data.ts`:
```ts
import YAML from 'yaml';
import { XMLParser, XMLBuilder } from 'fast-xml-parser';
import type { TextOp } from './types';

export function parseCsv(text: string, delim = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === delim) { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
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
```

- [ ] **Step 4: Run** → PASS
- [ ] **Step 5: Commit** `git commit -am "feat: JSON/YAML/CSV/XML text ops"` (use `git add -A` first)

---

### Task 4: Text ops — encoding and hashing

**Files:**
- Create: `src/engines/text-transform/ops/encode.ts`
- Test: `src/engines/text-transform/ops/encode.test.ts`

**Interfaces:**
- Produces: `encodeOps: Record<string, TextOp>` with keys `base64-encode, base64-decode, url-encode, url-decode, html-encode, html-decode, md5, sha1, sha256, sha384, sha512`

- [ ] **Step 1: Failing test**

```ts
import { describe, it, expect } from 'vitest';
import { encodeOps as e } from './encode';

describe('encode ops', () => {
  it('base64 handles UTF-8', () => {
    expect(e['base64-encode']('héllo ✓', {})).toBe('aMOpbGxvIOKckw==');
    expect(e['base64-decode']('aMOpbGxvIOKckw==', {})).toBe('héllo ✓');
  });
  it('url encodes', () => {
    expect(e['url-encode']('a b&c', {})).toBe('a%20b%26c');
    expect(e['url-decode']('a+b%26c', {})).toBe('a b&c');
  });
  it('html entities', () => {
    expect(e['html-encode']('<a href="x">&</a>', {})).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
    expect(e['html-decode']('&lt;b&gt; &#65;&#x42; &amp;', {})).toBe('<b> AB &');
  });
  it('hashes', async () => {
    expect(await e.md5('abc', {})).toBe('900150983cd24fb0d6963f7d28e17f72');
    expect(await e.sha1('abc', {})).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
    expect(await e.sha256('abc', {})).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});
```

- [ ] **Step 2: Run** → FAIL

- [ ] **Step 3: Implement** `src/engines/text-transform/ops/encode.ts`

```ts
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
```

- [ ] **Step 4: Run** → PASS
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: encoding and hashing text ops"`

---

### Task 5: Text ops — case and misc, plus ops index

**Files:**
- Create: `src/engines/text-transform/ops/case.ts`, `src/engines/text-transform/ops/misc.ts`, `src/engines/text-transform/ops/index.ts`
- Test: `src/engines/text-transform/ops/case.test.ts`, `src/engines/text-transform/ops/misc.test.ts`

**Interfaces:**
- Produces: `caseOps` (keys `upper, lower, title, sentence, camel, pascal, snake, kebab, constant, dot`), `miscOps` (keys `jwt-decode, timestamp-to-date, date-to-timestamp, base-convert, slugify, json-escape, json-unescape`), and `ops: Record<string, TextOp>` merging data/encode/case/misc.
- `base-convert` opts: `{ from: 2|8|10|16, to: 2|8|10|16 }`

- [ ] **Step 1: Failing tests**

`case.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { caseOps as c } from './case';

describe('case ops', () => {
  const s = 'helloWorld foo_bar';
  it('converts', () => {
    expect(c.camel(s, {})).toBe('helloWorldFooBar');
    expect(c.pascal(s, {})).toBe('HelloWorldFooBar');
    expect(c.snake(s, {})).toBe('hello_world_foo_bar');
    expect(c.kebab(s, {})).toBe('hello-world-foo-bar');
    expect(c.constant(s, {})).toBe('HELLO_WORLD_FOO_BAR');
    expect(c.dot(s, {})).toBe('hello.world.foo.bar');
    expect(c.title('the quick fox', {})).toBe('The Quick Fox');
    expect(c.sentence('HELLO there. how ARE you', {})).toBe('Hello there. How are you');
  });
  it('works per line', () => {
    expect(c.snake('a b\nc d', {})).toBe('a_b\nc_d');
  });
});
```

`misc.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { miscOps as m } from './misc';

describe('misc ops', () => {
  it('decodes JWT', () => {
    const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMiLCJleHAiOjE3MDAwMDAwMDB9.sig';
    const out = m['jwt-decode'](jwt, {}) as string;
    expect(out).toContain('"alg": "HS256"');
    expect(out).toContain('"sub": "123"');
    expect(out).toContain('Expires (UTC): 2023-11-14T22:13:20.000Z');
    expect(() => m['jwt-decode']('nope', {})).toThrow(/JWT/);
  });
  it('converts timestamps', () => {
    expect(m['timestamp-to-date']('0', {})).toContain('UTC: 1970-01-01T00:00:00.000Z');
    expect(m['timestamp-to-date']('1700000000000', {})).toContain('2023-11-14T22:13:20.000Z');
    expect(m['date-to-timestamp']('1970-01-01T00:00:10Z', {})).toBe('Seconds: 10\nMilliseconds: 10000');
  });
  it('converts bases including big numbers', () => {
    expect(m['base-convert']('255', { from: 10, to: 16 })).toBe('ff');
    expect(m['base-convert']('0b1010', { from: 2, to: 10 })).toBe('10');
    expect(m['base-convert']('ffffffffffffffffff', { from: 16, to: 10 })).toBe('4722366482869645213695');
    expect(() => m['base-convert']('12', { from: 2, to: 10 })).toThrow(/Not a valid base-2/);
  });
  it('slugifies and escapes', () => {
    expect(m.slugify('Héllo, Wörld!', {})).toBe('hello-world');
    expect(m['json-escape']('a "b"\n', {})).toBe('a \\"b\\"\\n');
    expect(m['json-unescape']('a \\"b\\"\\n', {})).toBe('a "b"\n');
  });
});
```

- [ ] **Step 2: Run** `npx vitest run src/engines/text-transform/ops` → FAIL

- [ ] **Step 3: Implement**

`case.ts`:
```ts
import type { TextOp } from './types';

export function words(s: string): string[] {
  return s
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
}

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
const perLine = (fn: (line: string) => string): TextOp => (s) => s.split('\n').map(fn).join('\n');

export const caseOps: Record<string, TextOp> = {
  upper: (s) => s.toUpperCase(),
  lower: (s) => s.toLowerCase(),
  title: (s) => s.toLowerCase().replace(/(^|\s)(\S)/g, (_m, a: string, b: string) => a + b.toUpperCase()),
  sentence: (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase()),
  camel: perLine((l) => words(l).map((w, i) => (i ? cap(w) : w.toLowerCase())).join('')),
  pascal: perLine((l) => words(l).map(cap).join('')),
  snake: perLine((l) => words(l).map((w) => w.toLowerCase()).join('_')),
  kebab: perLine((l) => words(l).map((w) => w.toLowerCase()).join('-')),
  constant: perLine((l) => words(l).map((w) => w.toUpperCase()).join('_')),
  dot: perLine((l) => words(l).map((w) => w.toLowerCase()).join('.')),
};
```

`misc.ts`:
```ts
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
```

`index.ts`:
```ts
import { dataOps } from './data';
import { encodeOps } from './encode';
import { caseOps } from './case';
import { miscOps } from './misc';
import type { TextOp } from './types';

export type { TextOp };
export const ops: Record<string, TextOp> = { ...dataOps, ...encodeOps, ...caseOps, ...miscOps };
```

- [ ] **Step 4: Run** `npx vitest run` → PASS
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: case and misc text ops"`

---

### Task 6: Generator, regex and diff processing

**Files:**
- Create: `src/engines/generator/process.ts`, `src/engines/regex/process.ts`, `src/engines/diff/process.ts`
- Test: `src/engines/generator/process.test.ts`, `src/engines/regex/process.test.ts`, `src/engines/diff/process.test.ts`

**Interfaces:**
- Produces:
  - `uuidv4(): string`, `uuidv7(now?: number): string`, `password(length: number, sets: { lower: boolean; upper: boolean; digits: boolean; symbols: boolean }): string`, `lorem(paragraphs: number): string`, `generate(kind: 'uuid-v4'|'uuid-v7'|'password'|'lorem', opts: Record<string, unknown>, count: number): string[]`
  - `runRegex(pattern: string, flags: string, text: string): { matches: { match: string; index: number; groups: string[] }[]; error?: string }`
  - `diffLines(a: string, b: string): { type: 'same'|'add'|'del'; line: string }[]`

- [ ] **Step 1: Failing tests**

`generator/process.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { uuidv4, uuidv7, password, lorem, generate } from './process';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('generator', () => {
  it('makes v4 and v7 UUIDs', () => {
    expect(uuidv4()).toMatch(UUID);
    const v7 = uuidv7(0x0190_0000_0000);
    expect(v7).toMatch(UUID);
    expect(v7[14]).toBe('7');
    expect(v7.startsWith('01900000-0000')).toBe(true);
  });
  it('makes passwords from chosen sets', () => {
    const p = password(32, { lower: false, upper: false, digits: true, symbols: false });
    expect(p).toMatch(/^\d{32}$/);
    expect(() => password(8, { lower: false, upper: false, digits: false, symbols: false })).toThrow(/at least one/);
  });
  it('makes lorem paragraphs and batches', () => {
    expect(lorem(3).split('\n\n')).toHaveLength(3);
    expect(generate('uuid-v4', {}, 5)).toHaveLength(5);
  });
});
```

`regex/process.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { runRegex } from './process';

describe('runRegex', () => {
  it('finds all matches with groups', () => {
    const r = runRegex('(\\w)(\\d)', 'g', 'a1 b2');
    expect(r.matches).toEqual([
      { match: 'a1', index: 0, groups: ['a', '1'] },
      { match: 'b2', index: 3, groups: ['b', '2'] },
    ]);
  });
  it('reports bad patterns', () => {
    expect(runRegex('(', 'g', 'x').error).toBeTruthy();
  });
  it('does not loop on empty matches', () => {
    expect(runRegex('', 'g', 'ab').matches).toHaveLength(3);
  });
});
```

`diff/process.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { diffLines } from './process';

describe('diffLines', () => {
  it('marks added and removed lines', () => {
    expect(diffLines('a\nb\nc', 'a\nc\nd')).toEqual([
      { type: 'same', line: 'a' },
      { type: 'del', line: 'b' },
      { type: 'same', line: 'c' },
      { type: 'add', line: 'd' },
    ]);
  });
});
```

- [ ] **Step 2: Run** → FAIL

- [ ] **Step 3: Implement**

`generator/process.ts`:
```ts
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

export type GeneratorKind = 'uuid-v4' | 'uuid-v7' | 'password' | 'lorem';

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
    }
  };
  return Array.from({ length: Math.max(1, Math.min(count, 1000)) }, one);
}
```

`regex/process.ts`:
```ts
export interface RegexMatch { match: string; index: number; groups: string[] }

export function runRegex(pattern: string, flags: string, text: string): { matches: RegexMatch[]; error?: string } {
  let re: RegExp;
  try {
    re = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g');
  } catch (e) {
    return { matches: [], error: (e as Error).message };
  }
  const matches: RegexMatch[] = [];
  for (const m of text.matchAll(re)) {
    matches.push({ match: m[0], index: m.index ?? 0, groups: m.slice(1).map((g) => g ?? '') });
    if (matches.length >= 5000) break;
  }
  return { matches };
}
```

`diff/process.ts`:
```ts
export interface DiffLine { type: 'same' | 'add' | 'del'; line: string }

export const MAX_DIFF_LINES = 5000;

export function diffLines(a: string, b: string): DiffLine[] {
  const x = a.split('\n'), y = b.split('\n');
  if (x.length > MAX_DIFF_LINES || y.length > MAX_DIFF_LINES) {
    throw new Error(`Each text can have at most ${MAX_DIFF_LINES} lines`);
  }
  const n = x.length, m = y.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: DiffLine[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (x[i] === y[j]) { out.push({ type: 'same', line: x[i] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ type: 'del', line: x[i++] });
    else out.push({ type: 'add', line: y[j++] });
  }
  while (i < n) out.push({ type: 'del', line: x[i++] });
  while (j < m) out.push({ type: 'add', line: y[j++] });
  return out;
}
```

- [ ] **Step 4: Run** → PASS
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: generator, regex and diff processing"`

---

### Task 7: Client libraries — storage, search, file detection

**Files:**
- Create: `src/lib/storage.ts`, `src/lib/search.ts`, `src/lib/detect.ts`
- Test: `src/lib/storage.test.ts`, `src/lib/search.test.ts`, `src/lib/detect.test.ts`

**Interfaces:**
- Produces:
  - `interface KV { getItem(k: string): string | null; setItem(k: string, v: string): void }`
  - `getRecents(kv?: KV): string[]`, `addRecent(slug: string, kv?: KV): void` (max 12, newest first, deduped), `getFavorites(kv?: KV): string[]`, `toggleFavorite(slug: string, kv?: KV): boolean` (returns new state)
  - `interface SearchEntry { slug: string; title: string; category: string; summary: string; keywords: string[]; accepts?: string[] }`
  - `searchTools(entries: SearchEntry[], query: string, limit?: number): SearchEntry[]`
  - `fileExt(name: string): string` (e.g. `.json`), `toolsForFile(entries: SearchEntry[], file: { name: string; type: string }): SearchEntry[]`

- [ ] **Step 1: Failing tests**

`storage.test.ts`:
```ts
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
```

`search.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { searchTools, type SearchEntry } from './search';

const e = (slug: string, title: string, keywords: string[] = []): SearchEntry => ({ slug, title, category: 'developer', summary: '', keywords });
const list = [e('json-formatter', 'JSON Formatter', ['pretty']), e('json-to-yaml', 'JSON to YAML'), e('sha256-hash-generator', 'SHA-256 Hash Generator', ['checksum'])];

describe('searchTools', () => {
  it('ranks title prefix first', () => {
    expect(searchTools(list, 'json')[0].slug).toBe('json-formatter');
  });
  it('matches keywords and requires every token', () => {
    expect(searchTools(list, 'checksum').map((x) => x.slug)).toEqual(['sha256-hash-generator']);
    expect(searchTools(list, 'json yaml').map((x) => x.slug)).toEqual(['json-to-yaml']);
  });
  it('returns nothing for empty query', () => {
    expect(searchTools(list, '  ')).toEqual([]);
  });
});
```

`detect.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { fileExt, toolsForFile } from './detect';
import type { SearchEntry } from './search';

const t = (slug: string, accepts?: string[]): SearchEntry => ({ slug, title: slug, category: 'x', summary: '', keywords: [], accepts });

describe('detect', () => {
  it('reads extensions', () => {
    expect(fileExt('Data.JSON')).toBe('.json');
    expect(fileExt('noext')).toBe('');
  });
  it('matches by extension or mime prefix', () => {
    const list = [t('a', ['.json']), t('b', ['image/']), t('c')];
    expect(toolsForFile(list, { name: 'x.json', type: 'application/json' }).map((x) => x.slug)).toEqual(['a']);
    expect(toolsForFile(list, { name: 'p.png', type: 'image/png' }).map((x) => x.slug)).toEqual(['b']);
  });
});
```

- [ ] **Step 2: Run** → FAIL

- [ ] **Step 3: Implement**

`storage.ts`:
```ts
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
```

`search.ts`:
```ts
export interface SearchEntry {
  slug: string; title: string; category: string; summary: string; keywords: string[]; accepts?: string[];
}

export function searchTools(entries: SearchEntry[], query: string, limit = 20): SearchEntry[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  const tokens = q.split(/\s+/);
  const scored: { e: SearchEntry; s: number }[] = [];
  for (const e of entries) {
    const title = e.title.toLowerCase();
    const kw = e.keywords.join(' ').toLowerCase();
    const sum = e.summary.toLowerCase();
    let s = 0;
    let all = true;
    for (const t of tokens) {
      const inTitle = title.includes(t), inKw = kw.includes(t), inSum = sum.includes(t) || e.slug.includes(t);
      if (!inTitle && !inKw && !inSum) { all = false; break; }
      s += (inTitle ? 20 : 0) + (inKw ? 10 : 0) + (inSum ? 3 : 0);
    }
    if (!all) continue;
    if (title.startsWith(q)) s += 100;
    else if (title.includes(q)) s += 50;
    scored.push({ e, s });
  }
  return scored.sort((a, b) => b.s - a.s || a.e.title.length - b.e.title.length).slice(0, limit).map((x) => x.e);
}
```

`detect.ts`:
```ts
import type { SearchEntry } from './search';

export function fileExt(name: string): string {
  const i = name.lastIndexOf('.');
  return i > 0 ? name.slice(i).toLowerCase() : '';
}

export function toolsForFile(entries: SearchEntry[], file: { name: string; type: string }): SearchEntry[] {
  const ext = fileExt(file.name);
  const mime = file.type.toLowerCase();
  return entries.filter((e) =>
    e.accepts?.some((a) => (a.startsWith('.') ? a === ext : a.endsWith('/') ? mime.startsWith(a) : a === mime)),
  );
}
```

- [ ] **Step 4: Run** → PASS
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: storage, search and file detection libs"`

---

### Task 8: Engine UIs and ToolRunner

**Files:**
- Create: `src/components/ui.tsx`, `src/engines/text-transform/Ui.tsx`, `src/engines/generator/Ui.tsx`, `src/engines/regex/Ui.tsx`, `src/engines/diff/Ui.tsx`, `src/components/ToolRunner.tsx`

**Interfaces:**
- Consumes: `ops` (Task 5), `generate` (Task 6), `runRegex`, `diffLines`, `addRecent` (Task 7), `EngineProps`, `EngineId`.
- Produces: `ToolRunner` default export with props `{ engine: EngineId; params: Record<string, unknown>; slug: string; accepts?: string[] }`. Renders a root `<div data-tool-root>`.
- text-transform params: `{ op: string; opts?: Record<string, unknown>; placeholder?: string; outputExt?: string }`
- generator params: `{ kind: GeneratorKind; opts?: Record<string, unknown> }`

- [ ] **Step 1: Shared UI helpers** `src/components/ui.tsx`

```tsx
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';

export const btn = 'inline-flex items-center gap-1 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-kiwi-500 disabled:opacity-50';
export const btnPrimary = 'inline-flex items-center gap-1 rounded-lg bg-kiwi-600 text-white px-3 py-1.5 text-sm hover:bg-kiwi-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-kiwi-500';
export const area = 'w-full min-h-48 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 font-mono text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-kiwi-500';
export const input = 'rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-kiwi-500';

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" class={btn} disabled={!text} onClick={async () => {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1200);
    }}>{done ? 'Copied ✓' : 'Copy'}</button>
  );
}

export function download(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ErrorNote({ children }: { children: ComponentChildren }) {
  return <p role="alert" class="rounded-lg bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 px-3 py-2 text-sm">{children}</p>;
}

export function Label({ children }: { children: ComponentChildren }) {
  return <span class="text-sm font-medium text-zinc-600 dark:text-zinc-400">{children}</span>;
}
```

- [ ] **Step 2: text-transform UI** `src/engines/text-transform/Ui.tsx`

```tsx
import { useEffect, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { ops } from './ops';
import { area, btn, CopyButton, download, ErrorNote, Label } from '../../components/ui';

export default function TextTransform({ params, accepts }: EngineProps) {
  const op = ops[String(params.op)];
  const opts = (params.opts as Record<string, unknown>) ?? {};
  const [text, setText] = useState('');
  const [out, setOut] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!text) { setOut(''); setErr(''); return; }
    let live = true;
    const id = setTimeout(async () => {
      try {
        const r = await op(text, opts);
        if (live) { setOut(r); setErr(''); }
      } catch (e) {
        if (live) { setOut(''); setErr((e as Error).message || 'Could not process this input'); }
      }
    }, 150);
    return () => { live = false; clearTimeout(id); };
  }, [text]);

  async function openFile(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    if (f.size > 50 * 1024 * 1024) { setErr('This file is over 50 MB. Text tools work best with smaller files.'); return; }
    setText(await f.text());
  }

  const fileAccept = accepts?.filter((a) => a.startsWith('.')).join(',');
  return (
    <div class="grid gap-4 md:grid-cols-2">
      <label class="grid gap-2">
        <Label>Input</Label>
        <textarea class={area} value={text} spellcheck={false}
          placeholder={String(params.placeholder ?? 'Paste or type here…')}
          onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} />
        <div class="flex gap-2">
          <label class={btn}>Open file<input type="file" class="sr-only" accept={fileAccept || undefined} onChange={openFile} /></label>
          <button type="button" class={btn} onClick={() => setText('')}>Clear</button>
        </div>
      </label>
      <div class="grid gap-2 content-start">
        <Label>Output</Label>
        {err ? <ErrorNote>{err}</ErrorNote> : <textarea class={area} value={out} readOnly spellcheck={false} aria-label="Output" />}
        <div class="flex gap-2">
          <CopyButton text={out} />
          <button type="button" class={btn} disabled={!out}
            onClick={() => download(out, `kiwiface-output${String(params.outputExt ?? '.txt')}`)}>Download</button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: generator UI** `src/engines/generator/Ui.tsx`

```tsx
import { useEffect, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { generate, type GeneratorKind } from './process';
import { area, btnPrimary, CopyButton, ErrorNote, input, Label } from '../../components/ui';

export default function Generator({ params }: EngineProps) {
  const kind = params.kind as GeneratorKind;
  const [count, setCount] = useState(kind === 'lorem' || kind === 'password' ? 1 : 5);
  const [opts, setOpts] = useState<Record<string, unknown>>({ length: 16, paragraphs: 3, lower: true, upper: true, digits: true, symbols: true, ...(params.opts as object) });
  const [out, setOut] = useState('');
  const [err, setErr] = useState('');

  const run = () => {
    try { setOut(generate(kind, opts, count).join(kind === 'lorem' ? '\n\n' : '\n')); setErr(''); }
    catch (e) { setErr((e as Error).message); }
  };
  useEffect(run, []);

  const set = (k: string, v: unknown) => setOpts({ ...opts, [k]: v });
  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap items-end gap-4">
        {kind !== 'lorem' && (
          <label class="grid gap-1"><Label>How many</Label>
            <input type="number" min={1} max={1000} class={input} value={count} onInput={(e) => setCount(Number((e.target as HTMLInputElement).value))} /></label>
        )}
        {kind === 'password' && (<>
          <label class="grid gap-1"><Label>Length</Label>
            <input type="number" min={4} max={256} class={input} value={Number(opts.length)} onInput={(e) => set('length', Number((e.target as HTMLInputElement).value))} /></label>
          {(['lower', 'upper', 'digits', 'symbols'] as const).map((k) => (
            <label class="flex items-center gap-1 text-sm"><input type="checkbox" checked={opts[k] !== false} onChange={(e) => set(k, (e.target as HTMLInputElement).checked)} />{k}</label>
          ))}
        </>)}
        {kind === 'lorem' && (
          <label class="grid gap-1"><Label>Paragraphs</Label>
            <input type="number" min={1} max={50} class={input} value={Number(opts.paragraphs)} onInput={(e) => set('paragraphs', Number((e.target as HTMLInputElement).value))} /></label>
        )}
        <button type="button" class={btnPrimary} onClick={run}>Generate</button>
      </div>
      {err ? <ErrorNote>{err}</ErrorNote> : <textarea class={area} value={out} readOnly aria-label="Output" />}
      <div><CopyButton text={out} /></div>
    </div>
  );
}
```

- [ ] **Step 4: regex UI** `src/engines/regex/Ui.tsx`

```tsx
import { useMemo, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { runRegex } from './process';
import { area, ErrorNote, input, Label } from '../../components/ui';

export default function RegexTester(_: EngineProps) {
  const [pattern, setPattern] = useState('\\b\\w+@\\w+\\.\\w+\\b');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('Contact ana@example.com or bo@test.org');
  const res = useMemo(() => runRegex(pattern, flags, text), [pattern, flags, text]);

  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap gap-2 items-end">
        <label class="grid gap-1 grow"><Label>Pattern</Label>
          <input class={`${input} font-mono`} value={pattern} onInput={(e) => setPattern((e.target as HTMLInputElement).value)} /></label>
        <label class="grid gap-1 w-24"><Label>Flags</Label>
          <input class={`${input} font-mono`} value={flags} onInput={(e) => setFlags((e.target as HTMLInputElement).value.replace(/[^dgimsuvy]/g, ''))} /></label>
      </div>
      <label class="grid gap-1"><Label>Test text</Label>
        <textarea class={area} value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} /></label>
      {res.error ? <ErrorNote>{res.error}</ErrorNote> : (
        <div class="grid gap-2">
          <Label>{res.matches.length} match{res.matches.length === 1 ? '' : 'es'}</Label>
          <ol class="grid gap-1 font-mono text-sm">
            {res.matches.slice(0, 500).map((m) => (
              <li class="rounded bg-kiwi-50 dark:bg-kiwi-900 px-2 py-1">
                <span class="font-semibold">{m.match || '(empty)'}</span> <span class="text-zinc-500">@{m.index}</span>
                {m.groups.length > 0 && <span class="text-zinc-500"> groups: {m.groups.map((g) => JSON.stringify(g)).join(', ')}</span>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 5: diff UI** `src/engines/diff/Ui.tsx`

```tsx
import { useMemo, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { diffLines } from './process';
import { area, ErrorNote, Label } from '../../components/ui';

export default function TextDiff(_: EngineProps) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const res = useMemo(() => {
    try { return { lines: diffLines(a, b) }; } catch (e) { return { error: (e as Error).message }; }
  }, [a, b]);
  const style = { same: '', add: 'bg-green-100 dark:bg-green-950', del: 'bg-red-100 dark:bg-red-950 line-through' };
  const sign = { same: ' ', add: '+', del: '−' };

  return (
    <div class="grid gap-4">
      <div class="grid gap-4 md:grid-cols-2">
        <label class="grid gap-1"><Label>Original</Label><textarea class={area} value={a} onInput={(e) => setA((e.target as HTMLTextAreaElement).value)} /></label>
        <label class="grid gap-1"><Label>Changed</Label><textarea class={area} value={b} onInput={(e) => setB((e.target as HTMLTextAreaElement).value)} /></label>
      </div>
      {'error' in res ? <ErrorNote>{res.error}</ErrorNote> : (a || b) && (
        <pre class="overflow-auto rounded-lg border border-zinc-300 dark:border-zinc-700 p-2 text-sm">
          {res.lines!.map((l) => <div class={style[l.type]}>{sign[l.type]} {l.line}</div>)}
        </pre>
      )}
    </div>
  );
}
```

- [ ] **Step 6: ToolRunner** `src/components/ToolRunner.tsx`

```tsx
import type { ComponentType } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { EngineId } from '../engines/ids';
import type { EngineProps } from '../engines/types';
import { addRecent } from '../lib/storage';
import { ErrorNote } from './ui';

type Loader = () => Promise<{ default: ComponentType<EngineProps> }>;

const loaders: Record<EngineId, Loader> = {
  'text-transform': () => import('../engines/text-transform/Ui'),
  generator: () => import('../engines/generator/Ui'),
  regex: () => import('../engines/regex/Ui'),
  diff: () => import('../engines/diff/Ui'),
};

interface Props { engine: EngineId; params: Record<string, unknown>; slug: string; accepts?: string[] }

export default function ToolRunner({ engine, params, slug, accepts }: Props) {
  const [Comp, setComp] = useState<ComponentType<EngineProps> | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    addRecent(slug);
    loaders[engine]()
      .then((m) => setComp(() => m.default))
      .catch(() => setErr('This tool failed to load. Check your connection and reload the page.'));
  }, [engine, slug]);

  return (
    <div data-tool-root={slug}>
      {err ? <ErrorNote>{err}</ErrorNote> : Comp ? <Comp params={params} accepts={accepts} /> : <p class="text-sm text-zinc-500">Loading tool…</p>}
    </div>
  );
}
```

- [ ] **Step 7: Typecheck** `npx tsc --noEmit -p .` → no errors in `src/` (fix any).
- [ ] **Step 8: Commit** `git add -A && git commit -m "feat: engine UIs and ToolRunner"`

---

### Task 9: Layout, pages and islands

**Files:**
- Create: `src/layouts/Base.astro`, `src/components/CommandPalette.tsx`, `src/components/DropZone.tsx`, `src/components/FavoriteButton.tsx`, `src/components/RecentList.tsx`, `src/components/ToolCard.astro`, `src/pages/index.astro` (replace), `src/pages/[category].astro`, `src/pages/tools/[slug].astro`, `src/pages/recent.astro`, `src/pages/about.astro`, `src/pages/privacy.astro`, `src/pages/404.astro`, `src/pages/search-index.json.ts`, `src/tools/index.ts`, `src/tools/developer.ts` (2 seed tools; filled in Task 10)

**Interfaces:**
- Consumes: everything above.
- Produces: `tools: ToolDef[]`, `toolBySlug(slug): ToolDef | undefined`, `toolsIn(cat): ToolDef[]`, `searchEntries(): SearchEntry[]` from `src/tools/index.ts`. `/search-index.json` endpoint.

- [ ] **Step 1: Registry index** `src/tools/index.ts`

```ts
import { developerTools } from './developer';
import { validateRegistry } from './validate';
import type { CategoryId, ToolDef } from './types';
import type { SearchEntry } from '../lib/search';

export const tools: ToolDef[] = [...developerTools];
validateRegistry(tools);

const bySlug = new Map(tools.map((t) => [t.slug, t]));
export const toolBySlug = (slug: string) => bySlug.get(slug);
export const toolsIn = (cat: CategoryId) => tools.filter((t) => t.category === cat);

export const searchEntries = (): SearchEntry[] =>
  tools.map(({ slug, title, category, summary, keywords, accepts }) => ({ slug, title, category, summary, keywords, accepts }));
```

Seed `src/tools/developer.ts` with `json-formatter` and `uuid-v4-generator` entries in the format shown in Task 10.

- [ ] **Step 2: Search index endpoint** `src/pages/search-index.json.ts`

```ts
import type { APIRoute } from 'astro';
import { searchEntries } from '../tools';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(searchEntries()), { headers: { 'Content-Type': 'application/json' } });
```

- [ ] **Step 3: Base layout** `src/layouts/Base.astro`

```astro
---
import '../styles/global.css';
import CommandPalette from '../components/CommandPalette';

interface Props { title: string; description: string; noindex?: boolean; jsonLd?: object }
const { title, description, noindex = false, jsonLd } = Astro.props;
const canonical = new URL(Astro.url.pathname, Astro.site);
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonical} />
    {noindex && <meta name="robots" content="noindex" />}
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={canonical} />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <meta name="theme-color" content="#689f38" />
    {jsonLd && <script type="application/ld+json" set:html={JSON.stringify(jsonLd)} />}
  </head>
  <body class="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
    <div class="bg-kiwi-600 text-white text-center text-xs py-1">The only official KiwiFace is kiwiface.com</div>
    <header class="border-b border-zinc-200 dark:border-zinc-800">
      <nav class="mx-auto max-w-6xl flex items-center gap-4 px-4 py-3">
        <a href="/" class="font-bold text-lg flex items-center gap-2"><img src="/favicon.svg" alt="" width="24" height="24" />KiwiFace</a>
        <a href="/developer/" class="text-sm hover:underline">Developer</a>
        <a href="/recent/" class="text-sm hover:underline">Recent</a>
        <a href="/about/" class="text-sm hover:underline">About</a>
        <div class="ml-auto"><CommandPalette client:idle /></div>
      </nav>
    </header>
    <main class="mx-auto max-w-6xl px-4 py-8"><slot /></main>
    <footer class="border-t border-zinc-200 dark:border-zinc-800 mt-16">
      <div class="mx-auto max-w-6xl px-4 py-8 text-sm text-zinc-500 grid gap-4">
        <section aria-label="Sponsors" class="grid gap-2">
          <p class="font-medium">Sponsors</p>
          <p>KiwiFace is free and open source. <a class="underline" href="/about/#sponsor">Become a sponsor</a>.</p>
        </section>
        <p>Your files never leave your device. · <a class="underline" href="/privacy/">Privacy</a> · <a class="underline" href="https://github.com/kiwiface/kiwiface">Source (AGPL-3.0)</a></p>
      </div>
    </footer>
    <script is:inline>
      if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
    </script>
  </body>
</html>
```

- [ ] **Step 4: CommandPalette** `src/components/CommandPalette.tsx`

```tsx
import { useEffect, useRef, useState } from 'preact/hooks';
import { searchTools, type SearchEntry } from '../lib/search';

let cache: Promise<SearchEntry[]> | null = null;
export const loadIndex = () => (cache ??= fetch('/search-index.json').then((r) => r.json()));

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [list, setList] = useState<SearchEntry[]>([]);
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(true); }
      if (e.key === 'Escape') setOpen(false);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    loadIndex().then((idx) => setList(q ? searchTools(idx, q, 12) : idx.slice(0, 12)));
    setSel(0);
  }, [open, q]);

  const go = (e?: SearchEntry) => { if (e) location.href = `/tools/${e.slug}/`; };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        class="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">
        Search tools <kbd class="ml-2 text-xs">⌘K</kbd>
      </button>
      {open && (
        <div class="fixed inset-0 z-50 bg-black/40 flex items-start justify-center pt-24 px-4" onClick={() => setOpen(false)}>
          <div role="dialog" aria-label="Search tools" class="w-full max-w-xl rounded-xl bg-white dark:bg-zinc-900 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <input ref={inputRef} value={q} placeholder="Search 50+ tools…" aria-label="Search"
              class="w-full rounded-t-xl bg-transparent px-4 py-3 outline-none border-b border-zinc-200 dark:border-zinc-800"
              onInput={(e) => setQ((e.target as HTMLInputElement).value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, list.length - 1)); }
                if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                if (e.key === 'Enter') go(list[sel]);
              }} />
            <ul class="max-h-96 overflow-auto py-2">
              {list.length === 0 && <li class="px-4 py-2 text-sm text-zinc-500">No tools found</li>}
              {list.map((e, i) => (
                <li><a href={`/tools/${e.slug}/`} class={`block px-4 py-2 ${i === sel ? 'bg-kiwi-50 dark:bg-kiwi-900' : ''}`}>
                  <span class="font-medium">{e.title}</span> <span class="text-sm text-zinc-500">{e.summary}</span>
                </a></li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
```

- [ ] **Step 5: DropZone** `src/components/DropZone.tsx`

```tsx
import { useState } from 'preact/hooks';
import { toolsForFile } from '../lib/detect';
import type { SearchEntry } from '../lib/search';
import { loadIndex } from './CommandPalette';

export default function DropZone() {
  const [over, setOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [matches, setMatches] = useState<SearchEntry[]>([]);

  async function take(f?: File | null) {
    if (!f) return;
    setFile(f);
    setMatches(toolsForFile(await loadIndex(), f));
  }

  return (
    <div class="grid gap-3">
      <label
        class={`grid place-items-center rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition ${over ? 'border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900' : 'border-zinc-300 dark:border-zinc-700'}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer?.files[0]); }}>
        <span class="text-lg font-medium">Drop any file</span>
        <span class="text-sm text-zinc-500">We'll suggest tools for it. Nothing leaves your device.</span>
        <input type="file" class="sr-only" onChange={(e) => take((e.target as HTMLInputElement).files?.[0])} />
      </label>
      {file && (
        <div class="text-sm">
          {matches.length ? (
            <ul class="flex flex-wrap gap-2">
              {matches.map((m) => <li><a class="rounded-full bg-kiwi-100 dark:bg-kiwi-900 px-3 py-1 hover:underline" href={`/tools/${m.slug}/`}>{m.title}</a></li>)}
            </ul>
          ) : <p class="text-zinc-500">No tools for <strong>{file.name}</strong> yet. More file types are coming.</p>}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 6: FavoriteButton and RecentList**

`src/components/FavoriteButton.tsx`:
```tsx
import { useEffect, useState } from 'preact/hooks';
import { getFavorites, toggleFavorite } from '../lib/storage';

export default function FavoriteButton({ slug }: { slug: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(getFavorites().includes(slug)), [slug]);
  return (
    <button type="button" aria-pressed={on} onClick={() => setOn(toggleFavorite(slug))}
      class="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">
      {on ? '★ Favorited' : '☆ Favorite'}
    </button>
  );
}
```

`src/components/RecentList.tsx`:
```tsx
import { useEffect, useState } from 'preact/hooks';
import { getFavorites, getRecents } from '../lib/storage';
import type { SearchEntry } from '../lib/search';
import { loadIndex } from './CommandPalette';

function Section({ title, items }: { title: string; items: SearchEntry[] }) {
  return (
    <section class="grid gap-3">
      <h2 class="text-xl font-semibold">{title}</h2>
      {items.length ? (
        <ul class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => <li><a class="block rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 hover:border-kiwi-500" href={`/tools/${t.slug}/`}><span class="font-medium">{t.title}</span><br /><span class="text-sm text-zinc-500">{t.summary}</span></a></li>)}
        </ul>
      ) : <p class="text-sm text-zinc-500">Nothing yet.</p>}
    </section>
  );
}

export default function RecentList() {
  const [data, setData] = useState<{ recents: SearchEntry[]; favs: SearchEntry[] } | null>(null);
  useEffect(() => {
    loadIndex().then((idx) => {
      const by = new Map(idx.map((t) => [t.slug, t]));
      const pick = (slugs: string[]) => slugs.map((s) => by.get(s)).filter(Boolean) as SearchEntry[];
      setData({ recents: pick(getRecents()), favs: pick(getFavorites()) });
    });
  }, []);
  if (!data) return <p class="text-sm text-zinc-500">Loading…</p>;
  return <div class="grid gap-10"><Section title="Favorites" items={data.favs} /><Section title="Recently used" items={data.recents} /></div>;
}
```

- [ ] **Step 7: ToolCard** `src/components/ToolCard.astro`

```astro
---
interface Props { slug: string; title: string; summary: string }
const { slug, title, summary } = Astro.props;
---
<a href={`/tools/${slug}/`} class="block rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 hover:border-kiwi-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-kiwi-500">
  <span class="font-medium">{title}</span>
  <p class="text-sm text-zinc-500 mt-1">{summary}</p>
</a>
```

- [ ] **Step 8: Pages**

`src/pages/index.astro`:
```astro
---
import Base from '../layouts/Base.astro';
import DropZone from '../components/DropZone';
import ToolCard from '../components/ToolCard.astro';
import { CATEGORIES } from '../tools/categories';
import { tools, toolsIn } from '../tools';

const cats = CATEGORIES.map((c) => ({ ...c, count: toolsIn(c.id).length })).filter((c) => c.count > 0);
const popular = tools.slice(0, 12);
---
<Base title="KiwiFace: free tools that run in your browser" description={`${tools.length} free tools for developers, images and PDFs. No upload, no sign-up. Everything runs on your device.`}>
  <section class="text-center grid gap-4 py-8">
    <h1 class="text-4xl md:text-5xl font-bold">Free tools. <span class="text-kiwi-600">Right in your browser.</span></h1>
    <p class="text-lg text-zinc-600 dark:text-zinc-400">{tools.length} tools. No upload, no sign-up, no watermark. Open source.</p>
  </section>
  <DropZone client:visible />
  <section class="mt-12 grid gap-4">
    <h2 class="text-2xl font-semibold">Categories</h2>
    <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {cats.map((c) => (
        <li><a href={`/${c.id}/`} class="block rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 hover:border-kiwi-500">
          <span class="text-2xl">{c.icon}</span>
          <p class="font-semibold mt-2">{c.name} <span class="text-sm text-zinc-500">({c.count})</span></p>
          <p class="text-sm text-zinc-500">{c.description}</p>
        </a></li>
      ))}
    </ul>
  </section>
  <section class="mt-12 grid gap-4">
    <h2 class="text-2xl font-semibold">Popular tools</h2>
    <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {popular.map((t) => <li><ToolCard slug={t.slug} title={t.title} summary={t.summary} /></li>)}
    </ul>
  </section>
</Base>
```

`src/pages/[category].astro`:
```astro
---
import Base from '../layouts/Base.astro';
import ToolCard from '../components/ToolCard.astro';
import { CATEGORIES } from '../tools/categories';
import { toolsIn } from '../tools';

export function getStaticPaths() {
  return CATEGORIES.filter((c) => toolsIn(c.id).length > 0).map((c) => ({ params: { category: c.id }, props: { cat: c } }));
}
const { cat } = Astro.props;
const list = toolsIn(cat.id);
---
<Base title={`${list.length} free ${cat.name} tools: KiwiFace`} description={`${cat.description} ${list.length} free tools that run in your browser.`}>
  <h1 class="text-3xl font-bold">{cat.icon} {cat.name} tools</h1>
  <p class="text-zinc-500 mt-2">{cat.description}</p>
  <ul class="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {list.map((t) => <li><ToolCard slug={t.slug} title={t.title} summary={t.summary} /></li>)}
  </ul>
</Base>
```

`src/pages/tools/[slug].astro`:
```astro
---
import Base from '../../layouts/Base.astro';
import ToolRunner from '../../components/ToolRunner';
import FavoriteButton from '../../components/FavoriteButton';
import ToolCard from '../../components/ToolCard.astro';
import { tools, toolsIn } from '../../tools';
import { CATEGORIES } from '../../tools/categories';
import { isIndexable } from '../../tools/validate';
import type { ToolDef } from '../../tools/types';

export function getStaticPaths() {
  return tools.map((t) => ({ params: { slug: t.slug }, props: { tool: t } }));
}
const { tool } = Astro.props as { tool: ToolDef };
const cat = CATEGORIES.find((c) => c.id === tool.category)!;
const related = toolsIn(tool.category).filter((t) => t.slug !== tool.slug).slice(0, 6);
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebApplication', name: tool.title, description: tool.summary, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any (browser)', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    { '@type': 'FAQPage', mainEntity: tool.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ],
};
---
<Base title={`${tool.title}: free, private, in your browser | KiwiFace`} description={tool.summary} noindex={!isIndexable(tool)} jsonLd={jsonLd}>
  <nav class="text-sm text-zinc-500"><a href="/" class="hover:underline">Home</a> / <a href={`/${cat.id}/`} class="hover:underline">{cat.name}</a></nav>
  <div class="flex flex-wrap items-start justify-between gap-4 mt-2">
    <div>
      <h1 class="text-3xl font-bold">{tool.title}</h1>
      <p class="text-zinc-600 dark:text-zinc-400 mt-1">{tool.summary}</p>
    </div>
    <FavoriteButton client:idle slug={tool.slug} />
  </div>
  <section class="mt-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 md:p-6">
    <ToolRunner client:load engine={tool.engine} params={tool.params} slug={tool.slug} accepts={tool.accepts} />
  </section>
  <p class="mt-3 text-xs text-zinc-500">🔒 Runs on your device. Nothing you enter is uploaded.</p>
  <article class="mt-10 max-w-3xl grid gap-4 leading-relaxed">
    {tool.body.split('\n\n').map((p) => <p>{p}</p>)}
  </article>
  {tool.faq.length > 0 && (
    <section class="mt-10 max-w-3xl grid gap-3">
      <h2 class="text-2xl font-semibold">FAQ</h2>
      {tool.faq.map((f) => <details class="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3"><summary class="font-medium cursor-pointer">{f.q}</summary><p class="mt-2 text-zinc-600 dark:text-zinc-400">{f.a}</p></details>)}
    </section>
  )}
  <section class="mt-10 grid gap-3">
    <h2 class="text-2xl font-semibold">Related tools</h2>
    <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{related.map((t) => <li><ToolCard slug={t.slug} title={t.title} summary={t.summary} /></li>)}</ul>
  </section>
</Base>
```

`src/pages/recent.astro`:
```astro
---
import Base from '../layouts/Base.astro';
import RecentList from '../components/RecentList';
---
<Base title="Recent and favorite tools: KiwiFace" description="Your recently used and favorite KiwiFace tools, stored only in this browser." noindex>
  <h1 class="text-3xl font-bold mb-8">Your tools</h1>
  <RecentList client:load />
  <p class="mt-8 text-sm text-zinc-500">This list is saved only in this browser.</p>
</Base>
```

`src/pages/about.astro`:
```astro
---
import Base from '../layouts/Base.astro';
import { tools } from '../tools';
---
<Base title="About KiwiFace" description="KiwiFace is a free, open-source set of tools that run entirely in your browser.">
  <article class="max-w-3xl grid gap-4 leading-relaxed">
    <h1 class="text-3xl font-bold">About KiwiFace</h1>
    <p>KiwiFace is {tools.length} free tools for everyday file and data jobs. Every tool runs in your browser, so your files and text never leave your device.</p>
    <p>No account, no watermark, no daily limit. The code is open source under AGPL-3.0, so anyone can check that nothing is uploaded.</p>
    <h2 id="sponsor" class="text-2xl font-semibold mt-6">Sponsor KiwiFace</h2>
    <p>KiwiFace is funded by sponsors. Sponsors get a logo and link in the site footer. Get in touch through the project's GitHub page.</p>
  </article>
</Base>
```

`src/pages/privacy.astro`:
```astro
---
import Base from '../layouts/Base.astro';
---
<Base title="Privacy: KiwiFace" description="How KiwiFace handles your data: tools run on your device and nothing is uploaded.">
  <article class="max-w-3xl grid gap-4 leading-relaxed">
    <h1 class="text-3xl font-bold">Privacy</h1>
    <p><strong>Your files stay on your device.</strong> Every tool processes data inside your browser. Nothing you open, paste or drop is sent to a server.</p>
    <p><strong>No accounts, no cookies for tracking.</strong> Recent tools and favorites are stored in your browser's local storage. Clear your browser data to remove them.</p>
    <p><strong>Offline cache.</strong> The site saves its own pages and code in your browser so tools keep working without a connection.</p>
    <p><strong>Hosting.</strong> The hosting provider may keep standard access logs (IP address, page requested) for security.</p>
  </article>
</Base>
```

`src/pages/404.astro`:
```astro
---
import Base from '../layouts/Base.astro';
---
<Base title="Page not found: KiwiFace" description="This page does not exist." noindex>
  <h1 class="text-3xl font-bold">Page not found</h1>
  <p class="mt-2">Press <kbd>⌘K</kbd> to search all tools, or go <a class="underline" href="/">home</a>.</p>
</Base>
```

- [ ] **Step 9: Build and look** `npm run build && npm run preview` → open http://localhost:4321, check home, /developer/, /tools/json-formatter/, ⌘K, drop a .json file.
- [ ] **Step 10: Commit** `git add -A && git commit -m "feat: layout, pages, search palette, drop zone, favorites"`

---

### Task 10: Developer tool registry (~54 tools)

**Files:**
- Modify: `src/tools/developer.ts`
- Test: `src/tools/registry.test.ts`

**Interfaces:**
- Consumes: `ToolDef`, `ops` keys (Task 5), generator kinds (Task 6).
- Produces: `developerTools: ToolDef[]`.

- [ ] **Step 1: Failing test** `src/tools/registry.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import { tools } from './index';
import { ops } from '../engines/text-transform/ops';
import { isIndexable } from './validate';

describe('registry', () => {
  it('has at least 50 developer tools', () => {
    expect(tools.filter((t) => t.category === 'developer').length).toBeGreaterThanOrEqual(50);
  });
  it('every text-transform tool points to a real op', () => {
    for (const t of tools.filter((t) => t.engine === 'text-transform')) {
      expect(ops[String(t.params.op)], t.slug).toBeTypeOf('function');
    }
  });
  it('every tool meets the SEO bar', () => {
    const failing = tools.filter((t) => !isIndexable(t)).map((t) => t.slug);
    expect(failing).toEqual([]);
  });
  it('summaries are short', () => {
    for (const t of tools) expect(t.summary.length, t.slug).toBeLessThanOrEqual(160);
  });
});
```

- [ ] **Step 2: Run** → FAIL (only 2 tools)

- [ ] **Step 3: Write entries.** Format (one example; every entry follows it):

```ts
{
  slug: 'json-formatter',
  title: 'JSON Formatter',
  category: 'developer',
  engine: 'text-transform',
  params: { op: 'json-format', opts: { indent: 2 }, placeholder: '{"name":"Ana","tags":["a","b"]}', outputExt: '.json' },
  summary: 'Format and pretty-print JSON with clean indentation. Runs in your browser.',
  keywords: ['json', 'pretty print', 'beautify', 'indent'],
  accepts: ['.json', 'application/json'],
  body: `<100–200 words written for this tool: what it does, when you need it, a short example, one tip>`,
  faq: [
    { q: '<question people search>', a: '<direct answer>' },
    { q: '<second question>', a: '<direct answer>' },
  ],
},
```

Content rules: each `body` is written for that tool (no shared template sentences beyond the privacy line), 100–200 words, paragraphs split by a blank line. Each FAQ answers a real search question in 1–3 sentences.

Tool list (slug → engine / params):

| slug | params |
|---|---|
| json-formatter | op json-format, indent 2 |
| json-minifier | op json-minify |
| json-validator | op json-validate |
| json-to-yaml | op json-to-yaml, outputExt .yaml |
| yaml-to-json | op yaml-to-json; accepts .yaml .yml |
| json-to-csv | op json-to-csv, outputExt .csv |
| csv-to-json | op csv-to-json; accepts .csv text/csv |
| json-to-xml | op json-to-xml, outputExt .xml |
| xml-to-json | op xml-to-json; accepts .xml |
| base64-encode | op base64-encode |
| base64-decode | op base64-decode |
| url-encode | op url-encode |
| url-decode | op url-decode |
| html-entity-encode | op html-encode |
| html-entity-decode | op html-decode |
| md5-hash-generator | op md5 |
| sha1-hash-generator | op sha1 |
| sha256-hash-generator | op sha256 |
| sha384-hash-generator | op sha384 |
| sha512-hash-generator | op sha512 |
| uppercase-converter | op upper |
| lowercase-converter | op lower |
| title-case-converter | op title |
| sentence-case-converter | op sentence |
| camel-case-converter | op camel |
| pascal-case-converter | op pascal |
| snake-case-converter | op snake |
| kebab-case-converter | op kebab |
| constant-case-converter | op constant |
| dot-case-converter | op dot |
| jwt-decoder | op jwt-decode |
| timestamp-to-date | op timestamp-to-date |
| date-to-timestamp | op date-to-timestamp |
| binary-to-decimal / decimal-to-binary / hex-to-decimal / decimal-to-hex / binary-to-hex / hex-to-binary / octal-to-decimal / decimal-to-octal / binary-to-octal / octal-to-binary / hex-to-octal / octal-to-hex | op base-convert, opts { from, to } |
| slugify | op slugify |
| json-escape | op json-escape |
| json-unescape | op json-unescape |
| uuid-v4-generator | engine generator, kind uuid-v4 |
| uuid-v7-generator | engine generator, kind uuid-v7 |
| password-generator | engine generator, kind password |
| lorem-ipsum-generator | engine generator, kind lorem |
| regex-tester | engine regex |
| text-diff | engine diff |

Text tools that read plain text files get `accepts: ['.txt', 'text/plain']`.

- [ ] **Step 4: Run** `npx vitest run` → PASS
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: 54 developer tools"`

---

### Task 11: Sitemap, robots, offline, smoke test

**Files:**
- Create: `src/pages/sitemap.xml.ts`, `public/robots.txt`, `public/sw.js`, `public/manifest.webmanifest`, `public/favicon.svg`, `scripts/smoke.mjs`

**Interfaces:**
- Consumes: `tools`, `isIndexable`, `CATEGORIES`, `toolsIn`.

- [ ] **Step 1: Sitemap** `src/pages/sitemap.xml.ts`

```ts
import type { APIRoute } from 'astro';
import { tools, toolsIn } from '../tools';
import { CATEGORIES } from '../tools/categories';
import { isIndexable } from '../tools/validate';

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', '/about/', '/privacy/',
    ...CATEGORIES.filter((c) => toolsIn(c.id).length).map((c) => `/${c.id}/`),
    ...tools.filter(isIndexable).map((t) => `/tools/${t.slug}/`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
```

- [ ] **Step 2: Static files**

`public/robots.txt`:
```
User-agent: *
Allow: /
Sitemap: https://kiwiface.com/sitemap.xml
```

`public/manifest.webmanifest`:
```json
{
  "name": "KiwiFace",
  "short_name": "KiwiFace",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#fafafa",
  "theme_color": "#689f38",
  "icons": [{ "src": "/favicon.svg", "sizes": "any", "type": "image/svg+xml" }]
}
```

`public/favicon.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="30" fill="#795548"/>
  <circle cx="32" cy="32" r="25" fill="#8bc34a"/>
  <circle cx="32" cy="32" r="9" fill="#f1f8e9"/>
  <g fill="#3e2723">
    <circle cx="32" cy="17" r="1.8"/><circle cx="43" cy="21" r="1.8"/><circle cx="47" cy="32" r="1.8"/>
    <circle cx="43" cy="43" r="1.8"/><circle cx="32" cy="47" r="1.8"/><circle cx="21" cy="43" r="1.8"/>
    <circle cx="17" cy="32" r="1.8"/><circle cx="21" cy="21" r="1.8"/>
  </g>
</svg>
```

`public/sw.js`:
```js
const CACHE = 'kf-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate';
  e.respondWith(
    isPage
      ? fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
          .catch(() => caches.match(req).then((r) => r || caches.match('/')))
      : caches.match(req).then((hit) => hit || fetch(req).then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
          return res;
        })),
  );
});
```

- [ ] **Step 3: Smoke test** `scripts/smoke.mjs`

```js
import { readFileSync, existsSync } from 'node:fs';

const index = JSON.parse(readFileSync('dist/search-index.json', 'utf8'));
const problems = [];
for (const t of index) {
  const file = `dist/tools/${t.slug}/index.html`;
  if (!existsSync(file)) { problems.push(`missing ${file}`); continue; }
  if (!readFileSync(file, 'utf8').includes(`data-tool-root="${t.slug}"`)) problems.push(`no tool root in ${file}`);
}
for (const f of ['dist/index.html', 'dist/sitemap.xml', 'dist/robots.txt', 'dist/sw.js', 'dist/404.html']) {
  if (!existsSync(f)) problems.push(`missing ${f}`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Smoke OK: ${index.length} tool pages`);
```

Note: `data-tool-root` is present in the static HTML because Astro server-renders the `client:load` island.

- [ ] **Step 4: Run all** `npm test && npm run build && npm run test:smoke` → all pass, prints `Smoke OK: 54 tool pages`
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: sitemap, robots, offline cache, smoke test"`
