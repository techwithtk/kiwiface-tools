/** Extra text utilities: readability and counting, extraction, layout, quotes, case styles and fun converters. */
import type { TextOp } from './types';

const lines = (s: string) => s.split(/\r?\n/);
const words = (s: string) => s.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) ?? [];
const n = (x: number) => x.toLocaleString('en-US');
const pct = (a: number, b: number) => (b ? ((a / b) * 100).toFixed(1) : '0.0');
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** "3 min 20 sec" style duration from seconds. */
export function duration(sec: number): string {
  const s = Math.round(sec);
  if (s < 60) return `${s} sec`;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return [h ? `${h} hr` : '', m ? `${m} min` : '', r ? `${r} sec` : ''].filter(Boolean).join(' ');
}

// ---------- sentences and syllables ----------
export function sentences(s: string): string[] {
  const out: string[] = [];
  for (const para of s.split(/\n\s*\n/)) {
    const flat = para.replace(/\s+/g, ' ').trim();
    if (!flat) continue;
    const parts = flat.match(/[^.!?…]+(?:[.!?…]+["'”’)\]]*|$)/g) ?? [];
    for (const p of parts) if (/[\p{L}\p{N}]/u.test(p)) out.push(p.trim());
  }
  return out;
}

/** English syllable estimate: vowel groups, minus a silent final e, plus a few common fixes. Always at least 1. */
export function syllables(word: string): number {
  let w = fold(word).replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = w.match(/[aeiouy]+/g)?.length ?? 0;
  return Math.max(1, groups);
}

export function readability(s: string) {
  const ws = words(s).filter((w) => /\p{L}/u.test(w));
  const sc = Math.max(1, sentences(s).length);
  const syl = ws.reduce((a, w) => a + syllables(w), 0);
  const wc = ws.length;
  if (!wc) return { words: 0, sentences: 0, syllables: 0, ease: 0, grade: 0 };
  const wps = wc / sc, spw = syl / wc;
  return { words: wc, sentences: sc, syllables: syl, ease: 206.835 - 1.015 * wps - 84.6 * spw, grade: 0.39 * wps + 11.8 * spw - 15.59 };
}

const EASE_BANDS: [number, string][] = [[90, 'Very easy (5th grade)'], [80, 'Easy (6th grade)'], [70, 'Fairly easy (7th grade)'], [60, 'Plain English (8th–9th grade)'],
  [50, 'Fairly difficult (10th–12th grade)'], [30, 'Difficult (college)'], [-Infinity, 'Very difficult (college graduate)']];

// ---------- keyword density ----------
const STOP = new Set('a about above after again against all am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself yourselves s t don isn aren wasn weren won doesn didn can\'t it\'s i\'m you\'re'.split(' '));

export function keywordDensity(s: string, top = 20): string {
  const all = words(s.toLowerCase()).map((w) => w.replace(/’/g, "'"));
  if (!all.length) return 'No words found.';
  const table = (title: string, size: number) => {
    const counts = new Map<string, number>();
    for (let i = 0; i + size <= all.length; i++) {
      const g = all.slice(i, i + size);
      if (STOP.has(g[0]) || STOP.has(g[size - 1]) || g.some((w) => /^\d+$/.test(w))) continue;
      const k = g.join(' ');
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    const rows = [...counts].filter(([, c]) => size === 1 || c > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, top);
    return rows.length ? [title, ...rows.map(([k, c]) => `${k}\t${c}\t${pct(c * size, all.length)}%`)] : [];
  };
  return [`Total words: ${n(all.length)} (common words such as "the" and "and" are skipped)`, '',
    ...table('Single words', 1), '', ...table('Two-word phrases', 2), '', ...table('Three-word phrases', 3)].join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// ---------- letters ----------
export function vowelsConsonants(s: string): string {
  const counts: Record<string, number> = { a: 0, e: 0, i: 0, o: 0, u: 0 };
  let consonants = 0, y = 0, digits = 0, spaces = 0, other = 0;
  for (const c of Array.from(s)) {
    const f = fold(c);
    if (f in counts) counts[f]++;
    else if (f === 'y') y++;
    else if (/^[a-z]$/.test(f)) consonants++;
    else if (/\p{N}/u.test(c)) digits++;
    else if (/\s/.test(c)) spaces++;
    else if (!/\p{M}/u.test(c)) other++;
  }
  const v = Object.values(counts).reduce((a, b) => a + b, 0);
  return [`Vowels (a e i o u): ${n(v)}`, ...Object.entries(counts).map(([k, c]) => `  ${k}: ${n(c)}`), `Consonants: ${n(consonants + y)} (including ${n(y)} y)`,
    `Digits: ${n(digits)}`, `Spaces and line breaks: ${n(spaces)}`, `Other characters: ${n(other)}`].join('\n');
}

const alnum = (s: string) => Array.from(fold(s)).filter((c) => /[\p{L}\p{N}]/u.test(c)).join('');

export function palindrome(s: string): string {
  const ls = lines(s).filter((l) => l.trim());
  return ls.map((l) => {
    const k = alnum(l);
    const ok = k.length > 0 && k === Array.from(k).reverse().join('');
    return `${ok ? '✓ Palindrome' : '✗ Not a palindrome'}: ${l.trim()}`;
  }).join('\n');
}

export function anagram(s: string): string {
  const ls = lines(s).map((l) => l.trim()).filter(Boolean);
  if (ls.length < 2) return 'Enter at least two lines: the first word or phrase, then one or more to compare with it.';
  const key = (x: string) => Array.from(alnum(x)).sort().join('');
  const base = key(ls[0]);
  return ls.slice(1).map((l) => {
    if (key(l) === base) return `✓ "${l}" is an anagram of "${ls[0]}"`;
    const need = new Map<string, number>();
    for (const c of base) need.set(c, (need.get(c) ?? 0) + 1);
    for (const c of key(l)) need.set(c, (need.get(c) ?? 0) - 1);
    const missing = [...need].filter(([, v]) => v > 0).map(([c, v]) => c.repeat(v)).join('');
    const extra = [...need].filter(([, v]) => v < 0).map(([c, v]) => c.repeat(-v)).join('');
    return `✗ "${l}" is not an anagram of "${ls[0]}"${missing ? ` (missing: ${missing})` : ''}${extra ? ` (extra: ${extra})` : ''}`;
  }).join('\n');
}

// ---------- pig latin ----------
function pigWord(w: string): string {
  const lower = w.toLowerCase();
  let out: string;
  if (/^[aeiou]/.test(lower)) out = `${lower}way`;
  else {
    const m = lower.match(/^(qu|[^aeiouy]+(?:qu)?|y[^aeiouy]*)/);
    const cut = m ? m[0].length : 0;
    out = cut >= lower.length ? `${lower}ay` : `${lower.slice(cut)}${lower.slice(0, cut)}ay`;
  }
  if (w === w.toUpperCase() && w.length > 1) return out.toUpperCase();
  if (w[0] === w[0].toUpperCase()) return out[0].toUpperCase() + out.slice(1);
  return out;
}
export const pigLatin = (s: string) => s.replace(/[A-Za-z]+(?:'[A-Za-z]+)?/g, (w) => {
  const [base, tail = ''] = w.split("'");
  return pigWord(base) + (tail ? `'${tail}` : '');
});

// ---------- zalgo ----------
const ZALGO_UP = Array.from({ length: 0x36f - 0x300 + 1 }, (_, i) => String.fromCharCode(0x300 + i)).filter((c) => !/[͏͜-͢]/.test(c));
export function zalgo(s: string, intensity = 6, rnd: () => number = Math.random): string {
  return Array.from(s).map((c) => (/[\p{L}\p{N}]/u.test(c) ? c + Array.from({ length: 1 + Math.floor(rnd() * intensity) }, () => ZALGO_UP[Math.floor(rnd() * ZALGO_UP.length)]).join('') : c)).join('');
}

// ---------- words and lines ----------
export function dedupeWords(s: string): string {
  const seen = new Set<string>();
  return lines(s).map((l) => {
    const out: string[] = [];
    for (const tok of l.split(/(\s+)/)) {
      if (!tok) continue;
      if (/^\s+$/.test(tok)) { out.push(tok); continue; }
      const k = fold(tok).replace(/[^\p{L}\p{N}]/gu, '') || tok;
      if (seen.has(k)) { if (out.length && /^\s+$/.test(out[out.length - 1])) out.pop(); continue; }
      seen.add(k);
      out.push(tok);
    }
    return out.join('').trim();
  }).join('\n');
}

export function countDuplicateLines(s: string): string {
  const counts = new Map<string, number>();
  for (const l of lines(s)) { const k = l.trim(); if (k) counts.set(k, (counts.get(k) ?? 0) + 1); }
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([l, c]) => `${c}\t${l}`).join('\n');
}

export const uniq = (xs: string[]) => [...new Set(xs)].join('\n');
export const extractHashtags = (s: string) => uniq((s.match(/(?<![\p{L}\p{N}_&#/])#[\p{L}\p{N}_]+/gu) ?? []).filter((h) => /[\p{L}_]/u.test(h.slice(1))));
export const extractMentions = (s: string) => uniq((s.match(/(?<![\w.@/])@[A-Za-z0-9_](?:[A-Za-z0-9_.]*[A-Za-z0-9_])?/g) ?? []));
export function extractPhones(s: string): string {
  const found = s.match(/(?<![\w])(?:\+\d{1,3}[\s.-]?)?(?:\(\d{1,4}\)[\s.-]?)?\d(?:[\d\s.-]*\d)?(?![\w])/g) ?? [];
  return uniq(found.map((p) => p.trim()).filter((p) => {
    const d = p.replace(/\D/g, '').length;
    if (d < 7 || d > 15) return false;
    if (/^\d{4}-\d{2}-\d{2}$/.test(p) || /^\d+\.\d+$/.test(p)) return false; // dates and decimals
    return !/\s{2,}|\n/.test(p);
  }));
}

// ---------- layout ----------
export function wrap(s: string, width = 80): string {
  const w = Math.max(1, Math.floor(width));
  return lines(s).map((line) => {
    if (!line.trim()) return '';
    const indent = line.match(/^\s*/)![0];
    const out: string[] = [];
    let cur = '';
    for (let word of line.trim().split(/\s+/)) {
      while (Array.from(word).length > w - indent.length) {
        if (cur) { out.push(cur); cur = ''; }
        const cs = Array.from(word), room = Math.max(1, w - indent.length);
        out.push(cs.slice(0, room).join('')); word = cs.slice(room).join('');
      }
      if (!word) continue;
      if (!cur) cur = word;
      else if (Array.from(`${cur} ${word}`).length <= w - indent.length) cur += ` ${word}`;
      else { out.push(cur); cur = word; }
    }
    if (cur) out.push(cur);
    return out.map((x) => indent + x).join('\n');
  }).join('\n');
}

export function justify(s: string, width = 60): string {
  return s.split(/\n\s*\n/).map((para) => {
    const ls = lines(wrap(para.replace(/\s+/g, ' ').trim(), width)).filter(Boolean);
    return ls.map((l, i) => {
      const ws = l.split(' ');
      if (i === ls.length - 1 || ws.length === 1) return l;
      let gaps = width - ws.reduce((a, x) => a + Array.from(x).length, 0);
      const slots = ws.length - 1;
      return ws.map((x, j) => {
        if (j === slots) return x;
        const sp = Math.ceil(gaps / (slots - j)); gaps -= sp;
        return x + ' '.repeat(sp);
      }).join('');
    }).join('\n');
  }).filter(Boolean).join('\n\n');
}

export const smartToStraight = (s: string) => s.replace(/[‘’‚‛′‹›`´]/g, "'").replace(/[“”„‟″«»]/g, '"');
export function straightToSmart(s: string): string {
  return s
    .replace(/(^|[\s([{\-—–/])"/g, '$1“').replace(/"/g, '”')
    .replace(/'(?=\d{2}s?\b)/g, '’')
    .replace(/(^|[\s([{\-—–/“])'/g, '$1‘').replace(/'/g, '’');
}

export function tabsToSpaces(s: string, size = 4): string {
  return lines(s).map((l) => {
    let col = 0, out = '';
    for (const c of Array.from(l)) {
      if (c === '\t') { const k = size - (col % size); out += ' '.repeat(k); col += k; } else { out += c; col++; }
    }
    return out;
  }).join('\n');
}
export function spacesToTabs(s: string, size = 4): string {
  return lines(s).map((l) => {
    const lead = l.match(/^[ \t]*/)![0];
    const cols = tabsToSpaces(lead, size).length;
    return '\t'.repeat(Math.floor(cols / size)) + ' '.repeat(cols % size) + l.slice(lead.length);
  }).join('\n');
}

export function removeInvisible(s: string): string {
  return s
    .replace(/(\p{Extended_Pictographic}️?)‍(?=\p{Extended_Pictographic})/gu, '$1\u0000') // keep emoji joiners
    .replace(/[​‌‍⁠-⁤﻿­᠎‎‏‪-‮⁦-⁩͏؜ᅟᅠㅤﾠ⠀]/g, '')
    .replace(/\u0000/g, '‍')
    .replace(/[   -   　]/g, ' ');
}

export const instagramBreaks = (s: string) => lines(s).map((l) => (l.trim() ? l.replace(/\s+$/, '') : '⠀')).join('\n');
export const linesToList = (s: string) => lines(s).map((l) => l.trim()).filter(Boolean).join(', ');
export const listToLines = (s: string) => s.split(/[,;\n\r]+/).map((x) => x.trim()).filter(Boolean).join('\n');
export const removeSpecial = (s: string) => lines(s).map((l) => l.replace(/[^\p{L}\p{M}\p{N}\s.,;:!?'"()\-’]/gu, '').replace(/[ \t]{2,}/g, ' ').trim()).join('\n');
export const removeUrls = (s: string) => lines(s).map((l) => l.replace(/\b(?:https?:\/\/|www\.)[^\s<>"]+/gi, '').replace(/[ \t]{2,}/g, ' ').trim()).join('\n');
export const removeLineNumbers = (s: string) => lines(s).map((l) => l.replace(/^[ \t]*(?:\d+[.):\]][ \t]*|\d+(?:\t| {2,})|\d+$)/, '')).join('\n');

// ---------- emoji ----------
const EMOJI: Record<string, string> = {
  love: '❤️', heart: '❤️', like: '👍', happy: '😊', smile: '😊', laugh: '😂', lol: '😂', funny: '😂', sad: '😢', cry: '😭', angry: '😠', mad: '😠', cool: '😎',
  wow: '😮', surprised: '😮', think: '🤔', thinking: '🤔', sleep: '😴', tired: '😴', sick: '🤒', kiss: '😘', wink: '😉', scared: '😱', party: '🥳', celebrate: '🎉',
  congratulations: '🎉', congrats: '🎉', birthday: '🎂', cake: '🎂', gift: '🎁', present: '🎁', fire: '🔥', hot: '🔥', cold: '🥶', sun: '☀️', sunny: '☀️', rain: '🌧️',
  snow: '❄️', star: '⭐', moon: '🌙', cloud: '☁️', rainbow: '🌈', flower: '🌸', tree: '🌳', plant: '🌱', leaf: '🍃', earth: '🌍', world: '🌍', water: '💧', ocean: '🌊',
  beach: '🏖️', mountain: '⛰️', dog: '🐶', puppy: '🐶', cat: '🐱', kitten: '🐱', bird: '🐦', fish: '🐟', horse: '🐴', cow: '🐮', pig: '🐷', monkey: '🐵', lion: '🦁',
  bear: '🐻', panda: '🐼', rabbit: '🐰', bunny: '🐰', unicorn: '🦄', butterfly: '🦋', bee: '🐝', snake: '🐍', pizza: '🍕', burger: '🍔', fries: '🍟', taco: '🌮',
  coffee: '☕', tea: '🍵', beer: '🍺', wine: '🍷', cocktail: '🍸', apple: '🍎', banana: '🍌', kiwi: '🥝', strawberry: '🍓', cherry: '🍒', lemon: '🍋', grapes: '🍇',
  bread: '🍞', cheese: '🧀', egg: '🥚', chicken: '🍗', rice: '🍚', sushi: '🍣', icecream: '🍦', cookie: '🍪', chocolate: '🍫', candy: '🍬', food: '🍽️', eat: '🍽️',
  car: '🚗', bus: '🚌', train: '🚆', plane: '✈️', flight: '✈️', bike: '🚲', rocket: '🚀', ship: '🚢', home: '🏠', house: '🏠', school: '🏫', hospital: '🏥',
  money: '💰', cash: '💵', dollar: '💵', bank: '🏦', phone: '📱', call: '📞', computer: '💻', laptop: '💻', email: '📧', mail: '📧', book: '📖', read: '📖', music: '🎵',
  song: '🎵', guitar: '🎸', movie: '🎬', camera: '📷', photo: '📷', game: '🎮', soccer: '⚽', football: '🏈', basketball: '🏀', tennis: '🎾', run: '🏃', running: '🏃',
  swim: '🏊', gym: '🏋️', time: '⏰', clock: '⏰', idea: '💡', light: '💡', key: '🔑', lock: '🔒', warning: '⚠️', check: '✅', done: '✅', yes: '✅', no: '❌', stop: '🛑',
  question: '❓', new: '🆕', ok: '👌', okay: '👌', thanks: '🙏', thank: '🙏', please: '🙏', pray: '🙏', clap: '👏', strong: '💪', wave: '👋', hello: '👋', hi: '👋', bye: '👋',
  eyes: '👀', look: '👀', brain: '🧠', baby: '👶', king: '👑', queen: '👑', crown: '👑', ghost: '👻', skull: '💀', robot: '🤖', alien: '👽', magic: '✨', sparkle: '✨',
  diamond: '💎', trophy: '🏆', win: '🏆', winner: '🏆', medal: '🏅', target: '🎯', goal: '🎯', chart: '📈', growth: '📈', work: '💼', job: '💼', calendar: '📅',
  pin: '📌', link: '🔗', search: '🔍', tool: '🔧', fix: '🔧', bug: '🐛', code: '💻', world_cup: '🏆', hundred: '💯', perfect: '💯', boom: '💥', zap: '⚡', fast: '⚡',
  christmas: '🎄', halloween: '🎃', pumpkin: '🎃', santa: '🎅', snowman: '⛄', travel: '🧳', map: '🗺️', sleepy: '😴', hungry: '😋', yummy: '😋', delicious: '😋',
};
export function textToEmoji(s: string): string {
  return s.replace(/[A-Za-z]+/g, (w) => {
    const k = w.toLowerCase();
    const e = EMOJI[k] ?? (k.length > 3 && k.endsWith('s') ? EMOJI[k.slice(0, -1)] : undefined) ?? (k.length > 4 && k.endsWith('es') ? EMOJI[k.slice(0, -2)] : undefined);
    return e ? `${w} ${e}` : w;
  });
}

// ---------- title case styles ----------
const APA_MINOR = new Set('a an the and but or nor for so yet as at by in of off on per to up via'.split(' '));
const CHICAGO_MINOR = new Set(('a an the and but or nor for to as about above across after against along amid among around at before behind below beneath beside between beyond by '
  + 'down during except from in inside into like near of off on onto out outside over past per since than through throughout till toward towards under underneath unlike until '
  + 'up upon versus via vs with within without').split(' '));

export function titleCase(s: string, style: 'apa' | 'chicago'): string {
  const minor = style === 'apa' ? APA_MINOR : CHICAGO_MINOR;
  return lines(s).map((line) => {
    const toks = line.split(/(\s+)/);
    const wordIdx = toks.map((t, i) => (/[\p{L}\p{N}]/u.test(t) ? i : -1)).filter((i) => i >= 0);
    const last = wordIdx[wordIdx.length - 1];
    let startNext = true;
    return toks.map((tok, i) => {
      if (!/[\p{L}\p{N}]/u.test(tok)) { if (/[:.!?—]$/.test(tok)) startNext = true; return tok; }
      const forceCap = startNext || (style === 'chicago' && i === last);
      startNext = /[:.!?—]$/.test(tok);
      return tok.split('-').map((part, j) => {
        const m = part.match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}'’]*)(.*)$/u)!;
        const [, pre, core, post] = m;
        if (!core) return part;
        if (/\p{Lu}/u.test(core.slice(1)) || /^\p{N}/u.test(core) || /\.\p{L}/u.test(part)) return part; // iPhone, NASA, 3D, e.g.
        const low = core.toLowerCase();
        const capPart = (j === 0 && forceCap) || !minor.has(low);
        return pre + (capPart ? low.charAt(0).toUpperCase() + low.slice(1) : low) + post;
      }).join('-');
    }).join('');
  }).join('\n');
}

// ---------- NATO decoding ----------
const NATO_BACK: Record<string, string> = Object.fromEntries([
  ...'alfa alpha bravo charlie delta echo foxtrot golf hotel india juliett juliet kilo lima mike november oscar papa quebec romeo sierra tango uniform victor whiskey whisky xray x-ray yankee zulu'
    .split(' ').map((w) => [w, w === 'x-ray' || w === 'xray' ? 'X' : w[0].toUpperCase()]),
  ...['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'].map((w, i) => [w, String(i)]), ['niner', '9'], ['tree', '3'], ['fife', '5'],
  ['stop', '.'], ['decimal', '.'], ['dash', '-'], ['hyphen', '-'], ['space', ' '], ['/', ' '], ['|', ' '],
]);
export function natoDecode(s: string): string {
  return s.trim().split(/\s+/).filter(Boolean).map((w) => NATO_BACK[w.toLowerCase().replace(/[.,;]+$/, '')] ?? `[${w}]`).join('').replace(/ {2,}/g, ' ').trim();
}

// ---------- formatting reports ----------
const report = {
  readingTime(s: string) {
    const w = words(s).length;
    if (!w) return 'No words found.';
    return [`Words: ${n(w)}`, `Average reading time (238 wpm): ${duration((w / 238) * 60)}`, `Slow reading (200 wpm): ${duration((w / 200) * 60)}`,
      `Fast reading (300 wpm): ${duration((w / 300) * 60)}`, `Speaking aloud (140 wpm): ${duration((w / 140) * 60)}`].join('\n');
  },
  sentences(s: string) {
    const ss = sentences(s);
    if (!ss.length) return 'Sentences: 0';
    const lens = ss.map((x) => words(x).length);
    const longest = lens.indexOf(Math.max(...lens));
    return [`Sentences: ${n(ss.length)}`, `Words: ${n(lens.reduce((a, b) => a + b, 0))}`, `Average words per sentence: ${(lens.reduce((a, b) => a + b, 0) / ss.length).toFixed(1)}`,
      `Sentences over 25 words: ${n(lens.filter((x) => x > 25).length)}`, `Longest sentence (${lens[longest]} words): ${ss[longest]}`].join('\n');
  },
  readability(s: string) {
    const r = readability(s);
    if (!r.words) return 'No words found.';
    const band = EASE_BANDS.find(([min]) => r.ease >= min)![1];
    return [`Flesch Reading Ease: ${r.ease.toFixed(1)} — ${band}`, `Flesch–Kincaid Grade Level: ${Math.max(0, r.grade).toFixed(1)}`, '',
      `Words: ${n(r.words)}`, `Sentences: ${n(r.sentences)}`, `Syllables: ${n(r.syllables)}`, `Words per sentence: ${(r.words / r.sentences).toFixed(1)}`,
      `Syllables per word: ${(r.syllables / r.words).toFixed(2)}`].join('\n');
  },
  syllables(s: string) {
    const ws = words(s).filter((w) => /\p{L}/u.test(w));
    if (!ws.length) return 'No words found.';
    const total = ws.reduce((a, w) => a + syllables(w), 0);
    const seen = new Set<string>();
    const rows = ws.filter((w) => { const k = w.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 500);
    return [`Total syllables: ${n(total)} in ${n(ws.length)} words`, '', ...rows.map((w) => `${w}\t${syllables(w)}`)].join('\n');
  },
};

export const textExtraOps: Record<string, TextOp> = {
  'reading-time': (s) => report.readingTime(s),
  'sentence-count': (s) => report.sentences(s),
  readability: (s) => report.readability(s),
  'syllable-count': (s) => report.syllables(s),
  'keyword-density': (s) => keywordDensity(s),
  'vowel-consonant-count': (s) => vowelsConsonants(s),
  palindrome: (s) => palindrome(s),
  anagram: (s) => anagram(s),
  'pig-latin': (s) => pigLatin(s),
  zalgo: (s, o) => zalgo(s, Number(o.intensity ?? 6)),
  'dedupe-words': (s) => dedupeWords(s),
  'count-duplicate-lines': (s) => countDuplicateLines(s),
  'extract-hashtags': (s) => extractHashtags(s),
  'extract-mentions': (s) => extractMentions(s),
  'extract-phones': (s) => extractPhones(s),
  'wrap-text': (s, o) => wrap(s, Number(o.width ?? 80)),
  'justify-text': (s, o) => justify(s, Number(o.width ?? 60)),
  'smart-to-straight-quotes': (s) => smartToStraight(s),
  'straight-to-smart-quotes': (s) => straightToSmart(s),
  'tabs-to-spaces': (s, o) => tabsToSpaces(s, Number(o.size ?? 4)),
  'spaces-to-tabs': (s, o) => spacesToTabs(s, Number(o.size ?? 4)),
  'remove-invisible': (s) => removeInvisible(s),
  'text-to-emoji': (s) => textToEmoji(s),
  'title-case-apa': (s) => titleCase(s, 'apa'),
  'title-case-chicago': (s) => titleCase(s, 'chicago'),
  'nato-decode': (s) => natoDecode(s),
  'instagram-line-breaks': (s) => instagramBreaks(s),
  'lines-to-list': (s) => linesToList(s),
  'list-to-lines': (s) => listToLines(s),
  'remove-special-characters': (s) => removeSpecial(s),
  'remove-urls': (s) => removeUrls(s),
  'remove-line-numbers': (s) => removeLineNumbers(s),
};
