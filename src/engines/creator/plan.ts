// Pure helpers for creator tools: text fitting, caption timing, hashtags and frame fitting.
import type { Seg } from '../speech/plan';

export type Measure = (text: string, size: number) => number;

/** Break text into lines no wider than maxW at the given font size. Words longer than a line stay whole. */
export function wrap(measure: Measure, text: string, size: number, maxW: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { out.push(''); continue; }
    let line = words[0];
    for (const w of words.slice(1)) {
      const next = `${line} ${w}`;
      if (measure(next, size) <= maxW) line = next;
      else { out.push(line); line = w; }
    }
    out.push(line);
  }
  return out;
}

/** The biggest font size (down to min) at which text wraps inside a maxW × maxH box. */
export function fit(measure: Measure, text: string, maxW: number, maxH: number, maxSize: number, min = 10, lineHeight = 1.1): { size: number; lines: string[] } {
  for (let size = Math.floor(maxSize); size > min; size -= Math.max(1, Math.round(size / 40))) {
    const lines = wrap(measure, text, size, maxW);
    const widest = Math.max(...lines.map((l) => measure(l, size)));
    if (widest <= maxW && lines.length * size * lineHeight <= maxH) return { size, lines };
  }
  return { size: min, lines: wrap(measure, text, min, maxW) };
}

export interface Rect { x: number; y: number; w: number; h: number }

/** Where to draw a srcW × srcH picture inside a box so it is fully visible (contain) or fills it (cover). */
export function place(srcW: number, srcH: number, boxW: number, boxH: number, mode: 'contain' | 'cover'): Rect {
  const s = mode === 'cover' ? Math.max(boxW / srcW, boxH / srcH) : Math.min(boxW / srcW, boxH / srcH);
  const w = srcW * s, h = srcH * s;
  return { x: (boxW - w) / 2, y: (boxH - h) / 2, w, h };
}

/** Even dimensions for an aspect ratio with the long side at `long` pixels, as video encoders need. */
export function frameSize(ratio: string, long = 1920): { width: number; height: number } {
  const [a, b] = ratio.split(':').map(Number);
  const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);
  return a >= b ? { width: even(long), height: even((long * b) / a) } : { width: even((long * a) / b), height: even(long) };
}

/**
 * Split transcript segments into short captions of up to `words` words, the way Reels and TikTok
 * captions look. Whisper gives a time for each segment, so words share that time by their length.
 */
export function chunkCaptions(segs: Seg[], words = 3): Seg[] {
  const out: Seg[] = [];
  for (const s of segs) {
    const list = s.text.trim().split(/\s+/).filter(Boolean);
    if (!list.length) continue;
    const total = list.reduce((t, w) => t + w.length + 1, 0);
    const span = Math.max(0.1, s.end - s.start);
    let at = s.start;
    for (let i = 0; i < list.length; i += words) {
      const part = list.slice(i, i + words);
      const len = part.reduce((t, w) => t + w.length + 1, 0);
      const end = i + words >= list.length ? s.end : at + (span * len) / total;
      out.push({ start: at, end, text: part.join(' ') });
      at = end;
    }
  }
  return out;
}

/** The caption on screen at time t, if any. Captions are sorted by start. */
export function captionAt(caps: Seg[], t: number): Seg | undefined {
  let lo = 0, hi = caps.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (caps[mid].end <= t) lo = mid + 1;
    else if (caps[mid].start > t) hi = mid - 1;
    else return caps[mid];
  }
  return undefined;
}

/** Captions as editable text: one "0:01.2 - 0:02.8 | words" line each, and back again. */
export const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
export function captionsToText(caps: Seg[]): string {
  return caps.map((c) => `${fmt(c.start)} - ${fmt(c.end)} | ${c.text}`).join('\n');
}
export function textToCaptions(text: string): Seg[] {
  const t = (v: string) => { const [m, s] = v.trim().split(':'); return s === undefined ? Number(m) : Number(m) * 60 + Number(s); };
  return text.split('\n').map((line) => {
    const m = line.match(/^\s*([\d:.]+)\s*-\s*([\d:.]+)\s*\|\s?(.*)$/);
    return m ? { start: t(m[1]), end: t(m[2]), text: m[3].trim() } : null;
  }).filter((c): c is Seg => !!c && Number.isFinite(c.start) && Number.isFinite(c.end) && c.end > c.start && !!c.text)
    .sort((a, b) => a.start - b.start);
}

// ---------- hashtags ----------

const STOP = new Set(('a an and are as at be but by for from has have how i in into is it its just me my of on or our so that the their them then '
  + 'there these this to too up us was we were what when where which who why will with you your new get got make made more most very really '
  + 'about after all also any can do does done dont im ive its lets like one out over some than today day time post video photo pic').split(' '));
// Too vague alone, but good in a phrase: #legday, #storytime, #lifehack.
const SOFT = new Set(['day', 'time', 'life', 'night', 'video', 'photo', 'post']);

export const NICHES: Record<string, string[]> = {
  fitness: ['fitness', 'gym', 'workout', 'fitnessmotivation', 'fit', 'training', 'health', 'gymlife', 'bodybuilding', 'homeworkout', 'strength', 'fitfam'],
  food: ['food', 'foodie', 'foodporn', 'instafood', 'yummy', 'homemade', 'recipe', 'cooking', 'delicious', 'foodstagram', 'healthyfood', 'foodlover'],
  travel: ['travel', 'travelgram', 'wanderlust', 'instatravel', 'travelphotography', 'explore', 'adventure', 'vacation', 'trip', 'travelblogger', 'nature', 'beautifuldestinations'],
  fashion: ['fashion', 'style', 'ootd', 'outfit', 'fashionblogger', 'instafashion', 'streetstyle', 'outfitoftheday', 'fashionista', 'menswear', 'womensfashion', 'lookbook'],
  beauty: ['beauty', 'makeup', 'skincare', 'makeuptutorial', 'skincareroutine', 'glowup', 'mua', 'selfcare', 'beautytips', 'nails', 'hair', 'grwm'],
  tech: ['tech', 'technology', 'gadgets', 'apple', 'android', 'setup', 'coding', 'programming', 'ai', 'innovation', 'techtok', 'developer'],
  gaming: ['gaming', 'gamer', 'videogames', 'twitch', 'ps5', 'xbox', 'pcgaming', 'nintendo', 'streamer', 'gameplay', 'fortnite', 'minecraft'],
  business: ['business', 'entrepreneur', 'smallbusiness', 'marketing', 'success', 'startup', 'money', 'motivation', 'mindset', 'sidehustle', 'branding', 'leadership'],
  motivation: ['motivation', 'inspiration', 'mindset', 'quotes', 'success', 'selfimprovement', 'positivevibes', 'goals', 'discipline', 'growth', 'believe', 'nevergiveup'],
  photography: ['photography', 'photooftheday', 'photographer', 'picoftheday', 'naturephotography', 'portrait', 'canon', 'nikon', 'sonyalpha', 'streetphotography', 'landscape', 'shotoniphone'],
  pets: ['pets', 'dog', 'cat', 'dogsofinstagram', 'catsofinstagram', 'puppy', 'kitten', 'petlover', 'cute', 'animals', 'doglover', 'catlover'],
  music: ['music', 'musician', 'singer', 'newmusic', 'hiphop', 'rap', 'guitar', 'producer', 'song', 'cover', 'livemusic', 'spotify'],
  art: ['art', 'artist', 'drawing', 'painting', 'artwork', 'illustration', 'sketch', 'digitalart', 'artistsoninstagram', 'creative', 'design', 'arttok'],
  comedy: ['funny', 'comedy', 'memes', 'meme', 'lol', 'humor', 'jokes', 'viral', 'trending', 'fun', 'laugh', 'relatable'],
  education: ['education', 'learning', 'study', 'students', 'learnontiktok', 'didyouknow', 'facts', 'science', 'knowledge', 'tips', 'howto', 'studytips'],
  family: ['family', 'parenting', 'momlife', 'dadlife', 'kids', 'baby', 'love', 'motherhood', 'familytime', 'toddler', 'parenthood', 'mom'],
  wedding: ['wedding', 'bride', 'weddingday', 'love', 'weddingdress', 'bridal', 'weddinginspiration', 'groom', 'engaged', 'weddingphotography', 'couple', 'marriage'],
  cars: ['cars', 'car', 'carsofinstagram', 'supercars', 'auto', 'jdm', 'luxury', 'carlifestyle', 'bmw', 'drift', 'racing', 'carspotting'],
  realestate: ['realestate', 'realtor', 'home', 'property', 'househunting', 'investment', 'newhome', 'luxuryhomes', 'interiordesign', 'homedecor', 'forsale', 'realestateagent'],
  nature: ['nature', 'naturephotography', 'sunset', 'landscape', 'outdoors', 'hiking', 'mountains', 'sky', 'flowers', 'earth', 'naturelovers', 'beach'],
};

export const PLATFORMS: Record<string, { name: string; best: number; max: number; chars: number }> = {
  instagram: { name: 'Instagram', best: 12, max: 30, chars: 2200 },
  tiktok: { name: 'TikTok', best: 5, max: 10, chars: 4000 },
  youtube: { name: 'YouTube', best: 3, max: 15, chars: 5000 },
  x: { name: 'X (Twitter)', best: 2, max: 3, chars: 280 },
  linkedin: { name: 'LinkedIn', best: 4, max: 5, chars: 3000 },
  facebook: { name: 'Facebook', best: 3, max: 5, chars: 63206 },
  pinterest: { name: 'Pinterest', best: 5, max: 20, chars: 500 },
};

export const tag = (w: string) => '#' + w.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}_]/gu, '');

/** Keywords in a description, most frequent first, with joined two-word phrases like #morningroutine. */
export function keywords(text: string): string[] {
  const count = new Map<string, number>();
  const add = (k: string, n = 1) => count.set(k, (count.get(k) ?? 0) + n);
  // Phrases never cross punctuation: "gym, new squat" must not give #gymnew.
  for (const clause of text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/#/g, ' ').split(/[.,!?;:()\n]+/)) {
    const words = clause.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    words.forEach((w, i) => {
      if (STOP.has(w) || w.length < 3 || /^\d+$/.test(w)) return;
      const nx = words[i + 1];
      const phrase = !!nx && (!STOP.has(nx) || SOFT.has(nx)) && nx.length >= 3 && (w + nx).length <= 22;
      add(w, phrase && SOFT.has(nx) ? 0.5 : 1);
      if (phrase) add(w + nx, SOFT.has(nx) ? 1.2 : 0.9);
    });
  }
  return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length).map(([k]) => k);
}

/** Niches whose words appear in the text, best match first. */
export function detectNiches(text: string): string[] {
  const kw = new Set(keywords(text));
  return Object.entries(NICHES)
    .map(([n, list]) => [n, (kw.has(n) ? 3 : 0) + list.filter((w) => kw.has(w)).length] as const)
    .filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).map(([n]) => n);
}

/** Hashtags for a post: its own keywords first, then popular tags from the chosen niches, no repeats. */
export function hashtags(text: string, niches: string[], count: number): string[] {
  const out = new Set<string>();
  for (const k of keywords(text)) { if (out.size >= Math.ceil(count * 0.6)) break; out.add(tag(k)); }
  const pools = niches.map((n) => NICHES[n] ?? []);
  for (let i = 0; out.size < count && pools.some((p) => i < p.length); i++) for (const p of pools) if (p[i] && out.size < count) out.add(tag(p[i]));
  for (const k of keywords(text)) { if (out.size >= count) break; out.add(tag(k)); }
  return [...out].filter((t) => t.length > 1);
}

/** Checks hashtags in a caption: count, repeats, and tags that will not link (spaces, symbols, too long). */
export function checkTags(text: string) {
  const found = text.match(/#[^\s#]+/g) ?? [];
  const seen = new Map<string, number>();
  for (const t of found) seen.set(t.toLowerCase(), (seen.get(t.toLowerCase()) ?? 0) + 1);
  const repeats = [...seen.entries()].filter(([, n]) => n > 1).map(([t]) => t);
  const broken = found.filter((t) => /[^\p{L}\p{N}_#]/u.test(t) || /^#\d+$/.test(t) || t.length > 101);
  return { tags: found, unique: seen.size, repeats, broken, chars: [...text].length };
}
