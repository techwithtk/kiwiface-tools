// Photo looks and effects as pure pixel maths on RGBA data, so they can be tested without a browser.

export interface Img { width: number; height: number; data: Uint8ClampedArray }

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);
const lum = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;
export const hex = (c: string): [number, number, number] => {
  const m = c.replace('#', '');
  const f = m.length === 3 ? m.split('').map((x) => x + x).join('') : m.padEnd(6, '0');
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
};
export const copy = (img: Img): Img => ({ width: img.width, height: img.height, data: new Uint8ClampedArray(img.data) });

/** A colour grade described by a few numbers. All default to "no change". */
export interface Grade {
  sat?: number;       // 1 = unchanged, 0 = grey
  contrast?: number;  // 1 = unchanged
  bright?: number;    // added, -255..255
  lift?: number;      // raises the blacks, 0..120 (faded look)
  crush?: number;     // lowers the whites, 0..120
  warm?: number;      // + yellow/red, - blue
  tint?: number;      // + magenta, - green
  split?: [string, string]; // shadows colour, highlights colour (teal and orange)
  splitAmt?: number;
  mono?: boolean;
  vignette?: number;  // 0..1
  grain?: number;     // 0..60
  cross?: boolean;    // cross-processing curves
}

export const LOOKS: Record<string, { name: string; grade: Grade }> = {
  vintage: { name: 'Vintage', grade: { sat: 0.7, contrast: 0.9, lift: 40, crush: 20, warm: 22, tint: 6, vignette: 0.45, grain: 14 } },
  retro: { name: 'Retro 70s', grade: { sat: 0.85, contrast: 1.05, lift: 30, warm: 34, tint: 10, split: ['#1f4d4a', '#ffb347'], splitAmt: 0.18, grain: 10 } },
  film: { name: 'Film', grade: { sat: 0.9, contrast: 1.08, lift: 18, crush: 8, warm: 8, split: ['#20405a', '#ffd9a0'], splitAmt: 0.12, grain: 18, vignette: 0.2 } },
  warm: { name: 'Warm', grade: { warm: 30, sat: 1.08 } },
  cool: { name: 'Cool', grade: { warm: -30, tint: -4, sat: 1.02 } },
  dramatic: { name: 'Dramatic', grade: { contrast: 1.4, sat: 0.75, bright: -8, vignette: 0.55 } },
  faded: { name: 'Faded', grade: { lift: 70, crush: 25, contrast: 0.85, sat: 0.8 } },
  noir: { name: 'Noir', grade: { mono: true, contrast: 1.55, bright: -6, vignette: 0.6, grain: 12 } },
  lomo: { name: 'Lomo', grade: { sat: 1.4, contrast: 1.3, vignette: 0.85 } },
  crossprocess: { name: 'Cross process', grade: { cross: true, sat: 1.15, contrast: 1.05 } },
  golden: { name: 'Golden hour', grade: { warm: 42, tint: 8, sat: 1.12, split: ['#4a2a10', '#ffc26b'], splitAmt: 0.2, lift: 10 } },
  cinematic: { name: 'Cinematic teal and orange', grade: { split: ['#007a87', '#ff9a3c'], splitAmt: 0.32, contrast: 1.15, sat: 1.05, vignette: 0.3 } },
  pastel: { name: 'Pastel', grade: { sat: 0.6, lift: 55, contrast: 0.85, bright: 12, tint: 5 } },
  matte: { name: 'Matte', grade: { lift: 45, crush: 15, contrast: 1.05, sat: 0.9 } },
  y2k: { name: 'Y2K', grade: { sat: 1.3, contrast: 1.1, warm: -12, tint: 14, bright: 10, grain: 8 } },
  old: { name: 'Old photo', grade: { mono: true, warm: 40, tint: 4, lift: 35, crush: 30, contrast: 0.9, vignette: 0.7, grain: 26 } },
};

/** Applies a grade, mixed with the original by `amount` (0..1). Deterministic grain. */
export function grade(img: Img, gr: Grade, amount = 1): Img {
  const { width: w, height: h, data: s } = img;
  const out = copy(img), d = out.data;
  const sat = gr.sat ?? 1, con = gr.contrast ?? 1, br = gr.bright ?? 0, lift = gr.lift ?? 0, crush = gr.crush ?? 0;
  const warm = gr.warm ?? 0, tint = gr.tint ?? 0, vig = gr.vignette ?? 0, grain = gr.grain ?? 0;
  const sh = gr.split ? hex(gr.split[0]) : null, hi = gr.split ? hex(gr.split[1]) : null, sa = gr.splitAmt ?? 0;
  const cx = w / 2, cy = h / 2, maxD = Math.hypot(cx, cy);
  let seed = 12345;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) - 0.5;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    let r = s[i], g = s[i + 1], b = s[i + 2];
    if (gr.cross) { // S-curve on red, lifted green, flattened blue
      r = 255 / (1 + Math.exp(-(r - 128) / 32));
      g = g * 0.9 + 20;
      b = b * 0.7 + 50;
    }
    const L = lum(r, g, b);
    if (gr.mono) r = g = b = L;
    else { r = L + (r - L) * sat; g = L + (g - L) * sat; b = L + (b - L) * sat; }
    r = (r - 128) * con + 128 + br; g = (g - 128) * con + 128 + br; b = (b - 128) * con + 128 + br;
    r += warm * 0.6 + tint * 0.4; g += -tint * 0.6 + warm * 0.15; b += -warm * 0.8 + tint * 0.4;
    if (sh && hi) {
      const t = clamp(L) / 255, ws = (1 - t) * sa, wh = t * sa;
      r = r * (1 - ws - wh) + sh[0] * ws + hi[0] * wh;
      g = g * (1 - ws - wh) + sh[1] * ws + hi[1] * wh;
      b = b * (1 - ws - wh) + sh[2] * ws + hi[2] * wh;
    }
    const range = 255 - lift - crush;
    r = lift + (clamp(r) / 255) * range; g = lift + (clamp(g) / 255) * range; b = lift + (clamp(b) / 255) * range;
    if (vig) { const k = 1 - vig * Math.pow(Math.hypot(x - cx, y - cy) / maxD, 2.2); r *= k; g *= k; b *= k; }
    if (grain) { const n = rnd() * grain; r += n; g += n; b += n; }
    d[i] = s[i] + (clamp(r) - s[i]) * amount;
    d[i + 1] = s[i + 1] + (clamp(g) - s[i + 1]) * amount;
    d[i + 2] = s[i + 2] + (clamp(b) - s[i + 2]) * amount;
  }
  return out;
}

/** Maps brightness onto a gradient between two colours. */
export function duotone(img: Img, dark: string, light: string): Img {
  const a = hex(dark), b = hex(light), out = copy(img), d = out.data;
  for (let i = 0; i < d.length; i += 4) {
    const t = lum(d[i], d[i + 1], d[i + 2]) / 255;
    d[i] = a[0] + (b[0] - a[0]) * t; d[i + 1] = a[1] + (b[1] - a[1]) * t; d[i + 2] = a[2] + (b[2] - a[2]) * t;
  }
  return out;
}

/** Heat-camera colours: black, purple, red, orange, yellow, white. */
const HEAT = ['#000004', '#3b0f70', '#8c2981', '#de4968', '#fe9f6d', '#fcfdbf'].map(hex);
export function thermal(img: Img): Img {
  const out = copy(img), d = out.data;
  for (let i = 0; i < d.length; i += 4) {
    const t = (lum(d[i], d[i + 1], d[i + 2]) / 255) * (HEAT.length - 1), k = Math.min(HEAT.length - 2, Math.floor(t)), f = t - k;
    for (let c = 0; c < 3; c++) d[i + c] = HEAT[k][c] + (HEAT[k + 1][c] - HEAT[k][c]) * f;
  }
  return out;
}

/** False-colour infrared: foliage (green) turns pink-white, sky goes deep. */
export function infrared(img: Img): Img {
  const out = copy(img), d = out.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    d[i] = clamp(g * 1.1 + r * 0.2); d[i + 1] = clamp(r * 0.7 + g * 0.3); d[i + 2] = clamp(b * 0.9 + r * 0.2);
  }
  return out;
}

/** Keeps colours near `hue` (0..360) and turns everything else grey. */
export function colorSplash(img: Img, hue: number, tolerance = 30): Img {
  const out = copy(img), d = out.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn;
    let hh = 0;
    if (c) hh = mx === r ? 60 * (((g - b) / c) % 6) : mx === g ? 60 * ((b - r) / c + 2) : 60 * ((r - g) / c + 4);
    if (hh < 0) hh += 360;
    const dist = Math.min(Math.abs(hh - hue), 360 - Math.abs(hh - hue));
    const sat = mx ? c / mx : 0;
    const keep = sat > 0.18 && dist <= tolerance ? 1 : sat > 0.18 && dist <= tolerance * 1.4 ? 1 - (dist - tolerance) / (tolerance * 0.4) : 0;
    const L = lum(d[i], d[i + 1], d[i + 2]);
    d[i] = L + (d[i] - L) * keep; d[i + 1] = L + (d[i + 1] - L) * keep; d[i + 2] = L + (d[i + 2] - L) * keep;
  }
  return out;
}

export function posterize(img: Img, levels: number): Img {
  const out = copy(img), d = out.data, step = 255 / Math.max(1, levels - 1);
  for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) d[i + c] = Math.round(d[i + c] / step) * step;
  return out;
}

export function solarize(img: Img, threshold = 128): Img {
  const out = copy(img), d = out.data;
  for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) if (d[i + c] > threshold) d[i + c] = 255 - d[i + c];
  return out;
}

/** Shifts the red channel one way and blue the other. */
export function rgbSplit(img: Img, shift: number): Img {
  const { width: w, height: h, data: s } = img, out = copy(img), d = out.data, k = Math.round(shift);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const xr = Math.min(w - 1, Math.max(0, x - k)), xb = Math.min(w - 1, Math.max(0, x + k));
    d[i] = s[(y * w + xr) * 4]; d[i + 2] = s[(y * w + xb) * 4 + 2];
  }
  return out;
}

/** Digital glitch: horizontal slices pushed sideways plus a colour split. Same seed, same result. */
export function glitch(img: Img, amount: number, seed = 7): Img {
  const { width: w, height: h } = img;
  const base = rgbSplit(img, Math.max(1, w * 0.008 * amount)), s = base.data, out = copy(base), d = out.data;
  let st = seed;
  const rnd = () => (st = (st * 16807) % 2147483647) / 2147483647;
  const bands = Math.round(6 + amount * 10);
  for (let n = 0; n < bands; n++) {
    const y0 = Math.floor(rnd() * h), bh = Math.max(2, Math.floor(rnd() * h * 0.06 * amount)), off = Math.round((rnd() - 0.5) * w * 0.12 * amount);
    for (let y = y0; y < Math.min(h, y0 + bh); y++) for (let x = 0; x < w; x++) {
      const sx = (((x - off) % w) + w) % w, i = (y * w + x) * 4, j = (y * w + sx) * 4;
      d[i] = s[j]; d[i + 1] = s[j + 1]; d[i + 2] = s[j + 2];
    }
  }
  return out;
}

/** Old tape look: soft colour bleed, scanlines, noise and a tracking band. */
export function vhs(img: Img, amount = 1): Img {
  const { width: w, height: h } = img;
  const base = grade(rgbSplit(img, Math.max(1, w * 0.004)), { sat: 1.2, contrast: 0.92, lift: 18, warm: 6, grain: 22 * amount });
  const d = base.data, line = Math.max(2, Math.round(h / 240)), band = Math.floor(h * 0.82), bandH = Math.max(3, Math.round(h * 0.02));
  for (let y = 0; y < h; y++) {
    const dark = Math.floor(y / line) % 2 ? 1 - 0.18 * amount : 1;
    const inBand = y >= band && y < band + bandH;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (inBand) { const sx = Math.min(w - 1, x + Math.round(w * 0.02)); const j = (y * w + sx) * 4; d[i] = d[j] + 30; d[i + 1] = d[j + 1] + 30; d[i + 2] = d[j + 2] + 30; }
      d[i] *= dark; d[i + 1] *= dark; d[i + 2] *= dark;
    }
  }
  return base;
}

/** Screen + soft blur mix for a dreamy glow. `blurred` is a pre-blurred copy of the same picture. */
export function glow(img: Img, blurred: Img, amount: number): Img {
  const out = copy(img), d = out.data, b = blurred.data;
  for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) {
    const s = 255 - ((255 - d[i + c]) * (255 - b[i + c])) / 255;
    d[i + c] = d[i + c] + (s - d[i + c]) * amount;
  }
  return out;
}

/** Halftone dot positions and radii for a grid of `cell` pixels. Drawn by the caller on a canvas. */
export function halftoneDots(img: Img, cell: number): { x: number; y: number; r: number }[] {
  const { width: w, height: h, data: d } = img, dots = [];
  for (let y = cell / 2; y < h; y += cell) for (let x = (Math.floor(y / cell) % 2 ? cell : cell / 2); x < w; x += cell) {
    const i = (Math.min(h - 1, Math.floor(y)) * w + Math.min(w - 1, Math.floor(x))) * 4;
    const dark = 1 - lum(d[i], d[i + 1], d[i + 2]) / 255;
    if (dark > 0.03) dots.push({ x, y, r: (cell / 2) * Math.sqrt(dark) * 1.15 });
  }
  return dots;
}

/** Grid layout for a collage: rows of cells filling `w`×`h` with a gap. */
export function gridCells(n: number, w: number, h: number, gap: number, cols?: number): { x: number; y: number; w: number; h: number }[] {
  const c = cols ?? Math.ceil(Math.sqrt(n)), r = Math.ceil(n / c), cells = [];
  const cw = (w - gap * (c + 1)) / c, ch = (h - gap * (r + 1)) / r;
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / c), inRow = row === r - 1 ? n - row * c : c; // centre a short last row
    const off = ((c - inRow) * (cw + gap)) / 2, col = i % c;
    cells.push({ x: Math.round(gap + off + col * (cw + gap)), y: Math.round(gap + row * (ch + gap)), w: Math.round(cw), h: Math.round(ch) });
  }
  return cells;
}

/** Pieces of a w×h picture cut into rows×cols tiles. */
export function tiles(w: number, h: number, rows: number, cols: number): { x: number; y: number; w: number; h: number }[] {
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = Math.round((c * w) / cols), y = Math.round((r * h) / rows);
    out.push({ x, y, w: Math.round(((c + 1) * w) / cols) - x, h: Math.round(((r + 1) * h) / rows) - y });
  }
  return out;
}

/** Splits text into carousel slides on blank lines, or every `per` lines when there are none. */
export function slides(text: string, per = 3): string[] {
  const t = text.replace(/\r/g, '').trim();
  if (!t) return [];
  if (/\n\s*\n/.test(t)) return t.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const lines = t.split('\n').map((s) => s.trim()).filter(Boolean), out = [];
  for (let i = 0; i < lines.length; i += per) out.push(lines.slice(i, i + per).join('\n'));
  return out;
}
