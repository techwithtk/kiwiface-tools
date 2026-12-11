import type { TextOp } from './types';

const lines = (s: string) => s.split(/\r?\n/);
const graphemes = (s: string): string[] => {
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: object) => { segment(s: string): Iterable<{ segment: string }> } }).Segmenter;
  return Seg ? [...new Seg(undefined, { granularity: 'grapheme' }).segment(s)].map((x) => x.segment) : Array.from(s);
};
const words = (s: string) => s.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) ?? [];
const n = (x: number) => x.toLocaleString('en-US');
const mins = (count: number, wpm: number) => {
  const m = count / wpm;
  return m < 1 ? `${Math.max(1, Math.round(m * 60))} sec` : `${Math.round(m * 10) / 10} min`;
};

// ---------- statistics ----------
export function textStats(s: string) {
  const w = words(s).length;
  const chars = graphemes(s).length;
  return {
    words: w,
    chars,
    charsNoSpaces: graphemes(s.replace(/\s/g, '')).length,
    sentences: (s.match(/[^.!?…]+[.!?…]+(\s|$)/g) ?? []).length || (s.trim() ? 1 : 0),
    paragraphs: s.split(/\n\s*\n/).filter((p) => p.trim()).length,
    lines: s ? lines(s).length : 0,
    bytes: new TextEncoder().encode(s).length,
  };
}

// ---------- unicode fonts ----------
type Style = 'bold' | 'italic' | 'bold-italic' | 'script' | 'bold-script' | 'fraktur' | 'double-struck' | 'sans' | 'sans-bold' | 'sans-italic' | 'monospace'
  | 'small-caps' | 'circled' | 'squared' | 'fullwidth' | 'strikethrough' | 'underline';

const MATH: Partial<Record<Style, [number, number, number | null, Record<string, number>]>> = {
  // [A, a, 0 (or null if no digits), exceptions]
  bold: [0x1d400, 0x1d41a, 0x1d7ce, {}],
  italic: [0x1d434, 0x1d44e, null, { h: 0x210e }],
  'bold-italic': [0x1d468, 0x1d482, null, {}],
  script: [0x1d49c, 0x1d4b6, null, { B: 0x212c, E: 0x2130, F: 0x2131, H: 0x210b, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211b, e: 0x212f, g: 0x210a, o: 0x2134 }],
  'bold-script': [0x1d4d0, 0x1d4ea, null, {}],
  fraktur: [0x1d504, 0x1d51e, null, { C: 0x212d, H: 0x210c, I: 0x2111, R: 0x211c, Z: 0x2128 }],
  'double-struck': [0x1d538, 0x1d552, 0x1d7d8, { C: 0x2102, H: 0x210d, N: 0x2115, P: 0x2119, Q: 0x211a, R: 0x211d, Z: 0x2124 }],
  sans: [0x1d5a0, 0x1d5ba, 0x1d7e2, {}],
  'sans-bold': [0x1d5d4, 0x1d5ee, 0x1d7ec, {}],
  'sans-italic': [0x1d608, 0x1d622, null, {}],
  monospace: [0x1d670, 0x1d68a, 0x1d7f6, {}],
};
const SMALL_CAPS = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ';

export function fontChar(ch: string, style: Style): string {
  const c = ch.codePointAt(0)!;
  const up = c >= 65 && c <= 90, low = c >= 97 && c <= 122, dig = c >= 48 && c <= 57;
  const m = MATH[style];
  if (m) {
    const [A, a, zero, ex] = m;
    if (ex[ch]) return String.fromCodePoint(ex[ch]);
    if (up) return String.fromCodePoint(A + c - 65);
    if (low) return String.fromCodePoint(a + c - 97);
    if (dig && zero !== null) return String.fromCodePoint(zero + c - 48);
    return ch;
  }
  switch (style) {
    case 'small-caps': return low ? [...SMALL_CAPS][c - 97] : ch;
    case 'circled':
      if (up) return String.fromCodePoint(0x24b6 + c - 65);
      if (low) return String.fromCodePoint(0x24d0 + c - 97);
      if (dig) return c === 48 ? '⓪' : String.fromCodePoint(0x2460 + c - 49);
      return ch;
    case 'squared': return up || low ? String.fromCodePoint(0x1f130 + (up ? c - 65 : c - 97)) : ch;
    case 'fullwidth': return c === 32 ? '　' : c >= 0x21 && c <= 0x7e ? String.fromCodePoint(c + 0xfee0) : ch;
    case 'strikethrough': return /\s/.test(ch) ? ch : ch + '̶';
    case 'underline': return /\s/.test(ch) ? ch : ch + '̲';
    default: return ch;
  }
}
export const toFont = (s: string, style: Style) => Array.from(s).map((ch) => fontChar(ch, style)).join('');

export const FONT_STYLES: [Style, string][] = [
  ['bold', 'Bold'], ['italic', 'Italic'], ['bold-italic', 'Bold italic'], ['script', 'Script'], ['bold-script', 'Bold script'], ['fraktur', 'Gothic (Fraktur)'],
  ['double-struck', 'Double-struck'], ['sans', 'Sans-serif'], ['sans-bold', 'Sans-serif bold'], ['sans-italic', 'Sans-serif italic'], ['monospace', 'Monospace'],
  ['small-caps', 'Small caps'], ['circled', 'Bubble'], ['squared', 'Squared'], ['fullwidth', 'Wide (fullwidth)'], ['strikethrough', 'Strikethrough'], ['underline', 'Underline'],
];

// ---------- ciphers and codes ----------
const MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.',
  S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...',
  8: '---..', 9: '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...',
  ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', _: '..--.-', '"': '.-..-.', $: '...-..-', '@': '.--.-.',
};
const MORSE_BACK = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
const NATO = ['Alfa', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'India', 'Juliett', 'Kilo', 'Lima', 'Mike', 'November', 'Oscar', 'Papa', 'Quebec', 'Romeo', 'Sierra', 'Tango', 'Uniform', 'Victor', 'Whiskey', 'X-ray', 'Yankee', 'Zulu'];
const NATO_DIGITS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

function shift(s: string, k: number): string {
  const m = ((k % 26) + 26) % 26;
  return s.replace(/[a-z]/gi, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + m) % 26) + base);
  });
}

const FLIP: Record<string, string> = {
  a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ',
  w: 'ʍ', x: 'x', y: 'ʎ', z: 'z', A: '∀', B: 'ꓭ', C: 'Ɔ', D: 'ꓷ', E: 'Ǝ', F: 'Ⅎ', G: '⅁', H: 'H', I: 'I', J: 'ſ', K: 'ꓘ', L: '˥', M: 'W', N: 'N', O: 'O', P: 'Ԁ', Q: 'Ό', R: 'ꓤ',
  S: 'S', T: '⊥', U: '∩', V: 'Λ', W: 'M', X: 'X', Y: '⅄', Z: 'Z', 1: 'Ɩ', 2: 'ᄅ', 3: 'Ɛ', 4: 'ㄣ', 5: 'ϛ', 6: '9', 7: 'ㄥ', 8: '8', 9: '6', 0: '0', '.': '˙', ',': "'", "'": ',',
  '"': '„', '?': '¿', '!': '¡', '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', _: '‾', '&': '⅋',
};

const hexBytes = (s: string): Uint8Array => {
  const clean = s.replace(/0x/gi, '').replace(/[^0-9a-f]/gi, '');
  if (clean.length % 2) throw new Error('Hex needs an even number of digits (two per byte).');
  return Uint8Array.from(clean.match(/../g) ?? [], (h) => parseInt(h, 16));
};
const utf8 = (b: Uint8Array) => new TextDecoder('utf-8', { fatal: false }).decode(b);

function sortLines(s: string, order: string): string {
  const ls = lines(s);
  const coll = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  const numOf = (l: string) => { const m = /-?\d+(?:\.\d+)?/.exec(l.replace(/,/g, '')); return m ? Number(m[0]) : Number.POSITIVE_INFINITY; };
  switch (order) {
    case 'za': return ls.sort((a, b) => coll.compare(b, a)).join('\n');
    case 'num': return ls.sort((a, b) => numOf(a) - numOf(b)).join('\n');
    case 'num-desc': return ls.sort((a, b) => numOf(b) - numOf(a)).join('\n');
    case 'length': return ls.sort((a, b) => a.length - b.length || coll.compare(a, b)).join('\n');
    case 'reverse': return ls.reverse().join('\n');
    case 'shuffle': {
      for (let i = ls.length - 1; i > 0; i--) {
        const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
        [ls[i], ls[j]] = [ls[j], ls[i]];
      }
      return ls.join('\n');
    }
    default: return ls.sort(coll.compare).join('\n');
  }
}

export const textOps: Record<string, TextOp> = {
  'word-count': (s) => {
    const t = textStats(s);
    return [`Words: ${n(t.words)}`, `Characters: ${n(t.chars)}`, `Characters without spaces: ${n(t.charsNoSpaces)}`, `Sentences: ${n(t.sentences)}`,
      `Paragraphs: ${n(t.paragraphs)}`, `Lines: ${n(t.lines)}`, `Reading time: ${mins(t.words, 238)}`, `Speaking time: ${mins(t.words, 140)}`].join('\n');
  },
  'char-count': (s) => {
    const t = textStats(s);
    const g = graphemes(s);
    const count = (re: RegExp) => g.filter((c) => re.test(c)).length;
    const left = (limit: number, name: string) => `${name} (${limit}): ${t.chars <= limit ? `${n(limit - t.chars)} left` : `${n(t.chars - limit)} over`}`;
    return [`Characters: ${n(t.chars)}`, `Without spaces: ${n(t.charsNoSpaces)}`, `Letters: ${n(count(/\p{L}/u))}`, `Digits: ${n(count(/\p{N}/u))}`,
      `Spaces: ${n(count(/\s/))}`, `Punctuation and symbols: ${n(count(/[\p{P}\p{S}]/u))}`, `Bytes (UTF-8): ${n(t.bytes)}`, '',
      left(280, 'X post'), left(160, 'Meta description'), left(60, 'Page title'), left(160, 'SMS')].join('\n');
  },
  'word-frequency': (s) => {
    const counts = new Map<string, number>();
    const all = words(s.toLowerCase());
    all.forEach((w) => counts.set(w, (counts.get(w) ?? 0) + 1));
    const rows = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 200);
    return [`${n(all.length)} words, ${n(counts.size)} unique`, '', ...rows.map(([w, c]) => `${w}\t${c}\t${((c / all.length) * 100).toFixed(1)}%`)].join('\n');
  },
  'dedupe-lines': (s, o) => {
    const seen = new Set<string>();
    return lines(s).filter((l) => { const k = o.ignoreCase ? l.toLowerCase().trim() : l; if (seen.has(k)) return false; seen.add(k); return true; }).join('\n');
  },
  'sort-lines': (s, o) => sortLines(s, String(o.order ?? 'az')),
  'remove-empty-lines': (s) => lines(s).filter((l) => l.trim()).join('\n'),
  'trim-lines': (s) => lines(s).map((l) => l.trim()).join('\n'),
  'collapse-spaces': (s) => lines(s).map((l) => l.replace(/[ \t ]+/g, ' ').trim()).join('\n'),
  'remove-line-breaks': (s, o) => (o.keepParagraphs
    ? s.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean).join('\n\n')
    : s.replace(/\s*\r?\n\s*/g, ' ').trim()),
  'add-line-numbers': (s) => { const ls = lines(s); const w = String(ls.length).length; return ls.map((l, i) => `${String(i + 1).padStart(w, ' ')}. ${l}`).join('\n'); },
  'reverse-text': (s) => graphemes(s).reverse().join(''),
  'reverse-words': (s) => lines(s).map((l) => l.split(/(\s+)/).reverse().join('')).join('\n'),
  'upside-down': (s) => Array.from(s).map((c) => FLIP[c] ?? c).reverse().join(''),
  'text-to-binary': (s) => [...new TextEncoder().encode(s)].map((b) => b.toString(2).padStart(8, '0')).join(' '),
  'binary-to-text': (s) => {
    const bits = s.replace(/[^01]/g, '');
    if (bits.length % 8) throw new Error('Binary text needs groups of 8 bits (one byte per character).');
    return utf8(Uint8Array.from(bits.match(/.{8}/g) ?? [], (b) => parseInt(b, 2)));
  },
  'text-to-hex': (s) => [...new TextEncoder().encode(s)].map((b) => b.toString(16).padStart(2, '0')).join(' '),
  'hex-to-text': (s) => utf8(hexBytes(s)),
  'text-to-ascii': (s) => Array.from(s).map((c) => c.codePointAt(0)).join(' '),
  'ascii-to-text': (s) => {
    const parts = s.split(/[\s,;]+/).filter(Boolean);
    const bad = parts.find((p) => !/^\d+$/.test(p) || +p > 0x10ffff);
    if (bad) throw new Error(`"${bad}" is not a character code. Use decimal numbers such as 72 105.`);
    return parts.map((p) => String.fromCodePoint(+p)).join('');
  },
  'morse-encode': (s) => s.toUpperCase().split(/\s+/).filter(Boolean).map((w) => Array.from(w).map((c) => MORSE[c] ?? '').filter(Boolean).join(' ')).join(' / '),
  'morse-decode': (s) => s.trim().split(/\s*[/|]\s*|\s{3,}/).map((w) => w.split(/\s+/).filter(Boolean).map((c) => MORSE_BACK[c.replace(/[·•]/g, '.').replace(/[–—_]/g, '-')] ?? '�').join('')).join(' '),
  rot13: (s) => shift(s, 13),
  caesar: (s, o) => shift(s, Number(o.shift ?? 3)),
  nato: (s) => Array.from(s.toUpperCase()).map((c) => (c >= 'A' && c <= 'Z' ? NATO[c.charCodeAt(0) - 65] : c >= '0' && c <= '9' ? NATO_DIGITS[+c] : c === ' ' ? '/' : c)).filter((x) => x.trim()).join(' '),
  'remove-punctuation': (s) => s.replace(/[\p{P}]/gu, ''),
  'remove-accents': (s) => s.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC'),
  'strip-html': (s) => s
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n').trim(),
  'extract-emails': (s) => [...new Set(s.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? [])].join('\n'),
  'extract-urls': (s) => [...new Set((s.match(/\bhttps?:\/\/[^\s<>"'()]+/gi) ?? []).map((u) => u.replace(/[.,;:!?]+$/, '')))].join('\n'),
  'extract-numbers': (s) => (s.match(/-?\d+(?:[.,]\d+)*/g) ?? []).join('\n'),
  'remove-non-ascii': (s) => s.replace(/[^\x00-\x7F]/g, ''),
  'remove-emoji': (s) => s.replace(/\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*/gu, '').replace(/[️‍]/g, ''),
  'alternating-case': (s) => { let i = 0; return Array.from(s).map((c) => (/\p{L}/u.test(c) ? (i++ % 2 ? c.toUpperCase() : c.toLowerCase()) : c)).join(''); },
  'inverse-case': (s) => Array.from(s).map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join(''),
  font: (s, o) => toFont(s, String(o.style) as Style),
  'fancy-all': (s) => FONT_STYLES.map(([st, label]) => `${label}:\n${toFont(s, st)}`).join('\n\n'),
};
