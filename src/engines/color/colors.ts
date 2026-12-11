export interface RGBA { r: number; g: number; b: number; a: number } // r,g,b 0-255, a 0-1
export type Space = 'hex' | 'rgb' | 'hsl' | 'hsv' | 'cmyk' | 'name';

/** CSS named colours (CSS Color Module Level 4). Grey spellings and aqua/fuchsia are aliases handled in ALIASES. */
export const NAMED: Record<string, string> = {
  aliceblue: 'f0f8ff', antiquewhite: 'faebd7', aquamarine: '7fffd4', azure: 'f0ffff', beige: 'f5f5dc', bisque: 'ffe4c4', black: '000000',
  blanchedalmond: 'ffebcd', blue: '0000ff', blueviolet: '8a2be2', brown: 'a52a2a', burlywood: 'deb887', cadetblue: '5f9ea0', chartreuse: '7fff00',
  chocolate: 'd2691e', coral: 'ff7f50', cornflowerblue: '6495ed', cornsilk: 'fff8dc', crimson: 'dc143c', cyan: '00ffff', darkblue: '00008b',
  darkcyan: '008b8b', darkgoldenrod: 'b8860b', darkgray: 'a9a9a9', darkgreen: '006400', darkkhaki: 'bdb76b', darkmagenta: '8b008b',
  darkolivegreen: '556b2f', darkorange: 'ff8c00', darkorchid: '9932cc', darkred: '8b0000', darksalmon: 'e9967a', darkseagreen: '8fbc8f',
  darkslateblue: '483d8b', darkslategray: '2f4f4f', darkturquoise: '00ced1', darkviolet: '9400d3', deeppink: 'ff1493', deepskyblue: '00bfff',
  dimgray: '696969', dodgerblue: '1e90ff', firebrick: 'b22222', floralwhite: 'fffaf0', forestgreen: '228b22', gainsboro: 'dcdcdc',
  ghostwhite: 'f8f8ff', gold: 'ffd700', goldenrod: 'daa520', gray: '808080', green: '008000', greenyellow: 'adff2f', honeydew: 'f0fff0',
  hotpink: 'ff69b4', indianred: 'cd5c5c', indigo: '4b0082', ivory: 'fffff0', khaki: 'f0e68c', lavender: 'e6e6fa', lavenderblush: 'fff0f5',
  lawngreen: '7cfc00', lemonchiffon: 'fffacd', lightblue: 'add8e6', lightcoral: 'f08080', lightcyan: 'e0ffff', lightgoldenrodyellow: 'fafad2',
  lightgray: 'd3d3d3', lightgreen: '90ee90', lightpink: 'ffb6c1', lightsalmon: 'ffa07a', lightseagreen: '20b2aa', lightskyblue: '87cefa',
  lightslategray: '778899', lightsteelblue: 'b0c4de', lightyellow: 'ffffe0', lime: '00ff00', limegreen: '32cd32', linen: 'faf0e6', magenta: 'ff00ff',
  maroon: '800000', mediumaquamarine: '66cdaa', mediumblue: '0000cd', mediumorchid: 'ba55d3', mediumpurple: '9370db', mediumseagreen: '3cb371',
  mediumslateblue: '7b68ee', mediumspringgreen: '00fa9a', mediumturquoise: '48d1cc', mediumvioletred: 'c71585', midnightblue: '191970',
  mintcream: 'f5fffa', mistyrose: 'ffe4e1', moccasin: 'ffe4b5', navajowhite: 'ffdead', navy: '000080', oldlace: 'fdf5e6', olive: '808000',
  olivedrab: '6b8e23', orange: 'ffa500', orangered: 'ff4500', orchid: 'da70d6', palegoldenrod: 'eee8aa', palegreen: '98fb98', paleturquoise: 'afeeee',
  palevioletred: 'db7093', papayawhip: 'ffefd5', peachpuff: 'ffdab9', peru: 'cd853f', pink: 'ffc0cb', plum: 'dda0dd', powderblue: 'b0e0e6',
  purple: '800080', rebeccapurple: '663399', red: 'ff0000', rosybrown: 'bc8f8f', royalblue: '4169e1', saddlebrown: '8b4513', salmon: 'fa8072',
  sandybrown: 'f4a460', seagreen: '2e8b57', seashell: 'fff5ee', sienna: 'a0522d', silver: 'c0c0c0', skyblue: '87ceeb', slateblue: '6a5acd',
  slategray: '708090', snow: 'fffafa', springgreen: '00ff7f', steelblue: '4682b4', tan: 'd2b48c', teal: '008080', thistle: 'd8bfd8', tomato: 'ff6347',
  turquoise: '40e0d0', violet: 'ee82ee', wheat: 'f5deb3', white: 'ffffff', whitesmoke: 'f5f5f5', yellow: 'ffff00', yellowgreen: '9acd32',
};
export const ALIASES: Record<string, string> = {
  aqua: 'cyan', fuchsia: 'magenta', grey: 'gray', darkgrey: 'darkgray', darkslategrey: 'darkslategray', dimgrey: 'dimgray',
  lightgrey: 'lightgray', lightslategrey: 'lightslategray', slategrey: 'slategray',
};

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const r2 = (x: number, d = 0) => { const f = 10 ** d; return Math.round(x * f) / f; };

export function fromHex(h: string): RGBA {
  let s = h.replace(/^#/, '').trim();
  if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(s)) throw new Error(`"${h}" is not a valid hex colour. Use #RGB or #RRGGBB.`);
  if (s.length <= 4) s = [...s].map((c) => c + c).join('');
  const n = (i: number) => parseInt(s.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: s.length === 8 ? r2(n(6) / 255, 3) : 1 };
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, s * 100, l * 100];
}
export function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  s /= 100; v /= 100;
  const f = (n: number) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return [f(5) * 255, f(3) * 255, f(1) * 255];
}
export function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const [h] = rgbToHsl(r, g, b);
  const max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255;
  return [h, max ? ((max - min) / max) * 100 : 0, max * 100];
}
export function rgbToCmyk(r: number, g: number, b: number): [number, number, number, number] {
  const k = 1 - Math.max(r, g, b) / 255;
  if (k >= 1) return [0, 0, 0, 100];
  return [(1 - r / 255 - k) / (1 - k) * 100, (1 - g / 255 - k) / (1 - k) * 100, (1 - b / 255 - k) / (1 - k) * 100, k * 100];
}
export const cmykToRgb = (c: number, m: number, y: number, k: number): [number, number, number] =>
  [255 * (1 - c / 100) * (1 - k / 100), 255 * (1 - m / 100) * (1 - k / 100), 255 * (1 - y / 100) * (1 - k / 100)];

const nums = (s: string) => (s.match(/-?\d*\.?\d+%?/g) ?? []).map((x) => ({ v: parseFloat(x), pct: x.endsWith('%') }));

/** Parse any common colour notation. `hint` says how to read bare numbers like "120 50 50". */
export function parseColor(input: string, hint: Space = 'rgb'): RGBA {
  const s = input.trim().toLowerCase();
  if (!s) throw new Error('Enter a colour.');
  const name = ALIASES[s.replace(/\s+/g, '')] ?? s.replace(/\s+/g, '');
  if (NAMED[name]) return fromHex(NAMED[name]);
  if (name === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (/^#?[0-9a-f]{3,8}$/.test(s) && (s.startsWith('#') || hint === 'hex' || /[a-f]/.test(s))) return fromHex(s);
  const fn = /^([a-z]+)\s*\(/.exec(s)?.[1];
  const space: Space = fn?.startsWith('rgb') ? 'rgb' : fn?.startsWith('hsl') ? 'hsl' : fn === 'hsv' || fn === 'hsb' ? 'hsv' : fn === 'cmyk' ? 'cmyk' : fn ? 'name' : hint;
  if (space === 'name') throw new Error(`"${input}" is not a colour format this tool knows.`);
  const n = nums(s);
  const need = space === 'cmyk' ? 4 : 3;
  if (n.length < need) throw new Error(`Enter ${need} numbers for ${space.toUpperCase()}, for example ${EXAMPLE[space]}.`);
  const alpha = n[need] ? clamp(n[need].pct ? n[need].v / 100 : n[need].v, 0, 1) : 1;
  let rgb: [number, number, number];
  if (space === 'rgb' || space === 'hex') rgb = [0, 1, 2].map((i) => (n[i].pct ? (n[i].v / 100) * 255 : n[i].v)) as [number, number, number];
  else if (space === 'hsl') rgb = hslToRgb(((n[0].v % 360) + 360) % 360, clamp(n[1].v, 0, 100), clamp(n[2].v, 0, 100));
  else if (space === 'hsv') rgb = hsvToRgb(((n[0].v % 360) + 360) % 360, clamp(n[1].v, 0, 100), clamp(n[2].v, 0, 100));
  else rgb = cmykToRgb(...(n.slice(0, 4).map((x) => clamp(x.v <= 1 && !x.pct && n.slice(0, 4).every((y) => y.v <= 1) ? x.v * 100 : x.v, 0, 100)) as [number, number, number, number]));
  if (rgb.some((x) => x < -0.5 || x > 255.5)) throw new Error('RGB values must be between 0 and 255.');
  const [r, g, b] = rgb.map((x) => clamp(Math.round(x), 0, 255));
  return { r, g, b, a: alpha };
}
export const EXAMPLE: Record<Space, string> = { hex: '#1e90ff', rgb: 'rgb(30, 144, 255)', hsl: 'hsl(210, 100%, 56%)', hsv: 'hsv(210, 88%, 100%)', cmyk: 'cmyk(88%, 44%, 0%, 0%)', name: 'dodgerblue' };

const hex2 = (n: number) => n.toString(16).padStart(2, '0');
export const toHex = (c: RGBA) => `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}${c.a < 1 ? hex2(Math.round(c.a * 255)) : ''}`;
export function formats(c: RGBA): Record<Exclude<Space, 'name'> | 'rgba' | 'hsla', string> {
  const [h, s, l] = rgbToHsl(c.r, c.g, c.b);
  const [hv, sv, v] = rgbToHsv(c.r, c.g, c.b);
  const [cc, m, y, k] = rgbToCmyk(c.r, c.g, c.b);
  return {
    hex: toHex(c).toUpperCase(),
    rgb: `rgb(${c.r}, ${c.g}, ${c.b})`,
    rgba: `rgba(${c.r}, ${c.g}, ${c.b}, ${r2(c.a, 2)})`,
    hsl: `hsl(${r2(h)}, ${r2(s)}%, ${r2(l)}%)`,
    hsla: `hsla(${r2(h)}, ${r2(s)}%, ${r2(l)}%, ${r2(c.a, 2)})`,
    hsv: `hsv(${r2(hv)}, ${r2(sv)}%, ${r2(v)}%)`,
    cmyk: `cmyk(${r2(cc)}%, ${r2(m)}%, ${r2(y)}%, ${r2(k)}%)`,
  };
}

export function nearestName(c: RGBA): { name: string; exact: boolean } {
  let best = '', dist = Infinity;
  for (const [name, hex] of Object.entries(NAMED)) {
    const o = fromHex(hex);
    // Weighted RGB distance ("redmean"), a cheap perceptual approximation.
    const rm = (c.r + o.r) / 2;
    const d = (2 + rm / 256) * (c.r - o.r) ** 2 + 4 * (c.g - o.g) ** 2 + (2 + (255 - rm) / 256) * (c.b - o.b) ** 2;
    if (d < dist) { dist = d; best = name; }
  }
  return { name: best, exact: dist === 0 };
}

// ---------- contrast (WCAG 2.x) ----------
export function luminance(c: RGBA): number {
  const ch = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
}
export function contrast(a: RGBA, b: RGBA): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
export const wcag = (ratio: number) => ({ aaNormal: ratio >= 4.5, aaLarge: ratio >= 3, aaaNormal: ratio >= 7, aaaLarge: ratio >= 4.5, ui: ratio >= 3 });

// ---------- palettes ----------
export type Scheme = 'complementary' | 'analogous' | 'triadic' | 'tetradic' | 'split-complementary' | 'monochromatic' | 'shades' | 'tints';
const fromHsl = (h: number, s: number, l: number): RGBA => { const [r, g, b] = hslToRgb(((h % 360) + 360) % 360, clamp(s, 0, 100), clamp(l, 0, 100)); return { r: Math.round(r), g: Math.round(g), b: Math.round(b), a: 1 }; };
export function mix(a: RGBA, b: RGBA, t: number): RGBA {
  return { r: Math.round(a.r + (b.r - a.r) * t), g: Math.round(a.g + (b.g - a.g) * t), b: Math.round(a.b + (b.b - a.b) * t), a: 1 };
}
export function scheme(c: RGBA, kind: Scheme): RGBA[] {
  const [h, s, l] = rgbToHsl(c.r, c.g, c.b);
  const rot = (deg: number[]) => deg.map((d) => (d === 0 ? { ...c, a: 1 } : fromHsl(h + d, s, l)));
  switch (kind) {
    case 'complementary': return rot([0, 180]);
    case 'analogous': return rot([-60, -30, 0, 30, 60]);
    case 'triadic': return rot([0, 120, 240]);
    case 'tetradic': return rot([0, 90, 180, 270]);
    case 'split-complementary': return rot([0, 150, 210]);
    case 'monochromatic': return [15, 30, 45, 60, 75, 90].map((L) => fromHsl(h, s, L));
    case 'shades': return Array.from({ length: 10 }, (_, i) => mix(c, { r: 0, g: 0, b: 0, a: 1 }, i / 10));
    case 'tints': return Array.from({ length: 10 }, (_, i) => mix(c, { r: 255, g: 255, b: 255, a: 1 }, i / 10));
  }
}

/** Words describing a colour, for generated page text. */
export function describe(c: RGBA): string {
  const [h, s, l] = rgbToHsl(c.r, c.g, c.b);
  if (s < 8) return l > 92 ? 'near-white' : l < 10 ? 'near-black' : l > 60 ? 'light grey' : l < 35 ? 'dark grey' : 'medium grey';
  const hue = h < 15 || h >= 345 ? 'red' : h < 40 ? 'orange' : h < 65 ? 'yellow' : h < 90 ? 'yellow-green' : h < 150 ? 'green' : h < 180 ? 'teal-green'
    : h < 200 ? 'cyan' : h < 250 ? 'blue' : h < 280 ? 'violet' : h < 320 ? 'purple-magenta' : 'pink';
  const light = l > 85 ? 'very pale' : l > 70 ? 'light' : l < 20 ? 'very dark' : l < 35 ? 'dark' : 'medium';
  const sat = s > 75 ? 'vivid' : s > 45 ? 'moderately saturated' : 'muted';
  return `${light}, ${sat} ${hue}`;
}

/** Dominant colours of RGBA pixel data via 4-bit-per-channel histogram buckets. */
export function dominant(data: Uint8ClampedArray, count = 8): RGBA[] {
  const buckets = new Map<number, [number, number, number, number]>();
  const step = Math.max(1, Math.floor(data.length / 4 / 40000)) * 4;
  for (let i = 0; i < data.length; i += step) {
    if (data[i + 3] < 128) continue;
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const b = buckets.get(key) ?? [0, 0, 0, 0];
    b[0] += data[i]; b[1] += data[i + 1]; b[2] += data[i + 2]; b[3]++;
    buckets.set(key, b);
  }
  const sorted = [...buckets.values()].sort((a, b) => b[3] - a[3]).map(([r, g, b, n]) => ({ r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n), a: 1 }));
  const out: RGBA[] = [];
  for (const c of sorted) {
    if (out.every((o) => Math.abs(o.r - c.r) + Math.abs(o.g - c.g) + Math.abs(o.b - c.b) > 60)) out.push(c);
    if (out.length === count) break;
  }
  return out;
}
