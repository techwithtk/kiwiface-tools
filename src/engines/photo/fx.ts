// Photo effects on raw RGBA pixels. Pure functions, no canvas, so they can be
// tested and run anywhere. Each returns a new image and leaves the input alone.

export interface Img { width: number; height: number; data: Uint8ClampedArray }

export const blank = (width: number, height: number): Img => ({ width, height, data: new Uint8ClampedArray(width * height * 4) });
const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

export function gray(img: Img): Float32Array {
  const g = new Float32Array(img.width * img.height), d = img.data;
  for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  return g;
}

/** Separable box blur on a single channel. Three passes approximate a Gaussian. */
export function blur1(src: Float32Array, w: number, h: number, r: number, passes = 3): Float32Array {
  if (r < 1) return src.slice();
  let a = src.slice(), b = new Float32Array(src.length);
  const k = 2 * r + 1;
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) {
      const row = y * w;
      let s = 0;
      for (let x = -r; x <= r; x++) s += a[row + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) {
        b[row + x] = s / k;
        s += a[row + Math.min(w - 1, x + r + 1)] - a[row + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += b[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) {
        a[y * w + x] = s / k;
        s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x];
      }
    }
  }
  return a;
}

function channels(img: Img): [Float32Array, Float32Array, Float32Array] {
  const n = img.width * img.height, r = new Float32Array(n), g = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { r[i] = img.data[i * 4]; g[i] = img.data[i * 4 + 1]; b[i] = img.data[i * 4 + 2]; }
  return [r, g, b];
}

/** Blur every colour channel; keeps alpha. */
export function blurImg(img: Img, r: number): Img {
  const [cr, cg, cb] = channels(img).map((c) => blur1(c, img.width, img.height, r));
  const out = blank(img.width, img.height);
  for (let i = 0; i < cr.length; i++) { out.data[i * 4] = cr[i]; out.data[i * 4 + 1] = cg[i]; out.data[i * 4 + 2] = cb[i]; out.data[i * 4 + 3] = img.data[i * 4 + 3]; }
  return out;
}

/** Average colour in square blocks. Also used to hide faces. */
export function pixelate(img: Img, block: number, rect = { x: 0, y: 0, w: img.width, h: img.height }): Img {
  const out: Img = { width: img.width, height: img.height, data: img.data.slice() };
  const b = Math.max(1, Math.round(block));
  const x0 = Math.max(0, Math.floor(rect.x)), y0 = Math.max(0, Math.floor(rect.y));
  const x1 = Math.min(img.width, Math.ceil(rect.x + rect.w)), y1 = Math.min(img.height, Math.ceil(rect.y + rect.h));
  for (let by = y0; by < y1; by += b) for (let bx = x0; bx < x1; bx += b) {
    const ex = Math.min(x1, bx + b), ey = Math.min(y1, by + b);
    let r = 0, g = 0, bl = 0, a = 0, n = 0;
    for (let y = by; y < ey; y++) for (let x = bx; x < ex; x++) { const i = (y * img.width + x) * 4; r += img.data[i]; g += img.data[i + 1]; bl += img.data[i + 2]; a += img.data[i + 3]; n++; }
    for (let y = by; y < ey; y++) for (let x = bx; x < ex; x++) { const i = (y * img.width + x) * 4; out.data[i] = r / n; out.data[i + 1] = g / n; out.data[i + 2] = bl / n; out.data[i + 3] = a / n; }
  }
  return out;
}

/** Pixel art: big blocks plus a limited palette. */
export function pixelArt(img: Img, block: number, levels = 6): Img {
  const p = pixelate(img, block), step = 255 / (levels - 1);
  for (let i = 0; i < p.data.length; i += 4) for (let c = 0; c < 3; c++) p.data[i + c] = Math.round(p.data[i + c] / step) * step;
  return p;
}

/** Pencil sketch: colour-dodge the grey image with its blurred negative. */
export function sketch(img: Img, radius = 8, darkness = 1.2): Img {
  const g = gray(img), inv = blur1(g.map((v) => 255 - v), img.width, img.height, radius);
  const out = blank(img.width, img.height);
  for (let i = 0; i < g.length; i++) {
    const dodge = inv[i] >= 255 ? 255 : Math.min(255, (g[i] * 255) / (255 - inv[i]));
    const v = clamp(255 - (255 - dodge) * darkness);
    out.data[i * 4] = out.data[i * 4 + 1] = out.data[i * 4 + 2] = v; out.data[i * 4 + 3] = 255;
  }
  return out;
}

/** Sobel edge strength on a grey image, 0 to about 1. */
export function edges(g: Float32Array, w: number, h: number): Float32Array {
  const e = new Float32Array(g.length);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const gx = -g[i - w - 1] - 2 * g[i - 1] - g[i + w - 1] + g[i - w + 1] + 2 * g[i + 1] + g[i + w + 1];
    const gy = -g[i - w - 1] - 2 * g[i - w] - g[i - w + 1] + g[i + w - 1] + 2 * g[i + w] + g[i + w + 1];
    e[i] = Math.hypot(gx, gy) / 1442;
  }
  return e;
}

/** Cartoon: smooth flat colours, fewer shades, stronger colour, dark outlines. */
export function cartoon(img: Img, levels = 6, lines = 0.5): Img {
  const w = img.width, h = img.height, r = Math.max(1, Math.round(Math.max(w, h) / 500));
  const smooth = blurImg(img, r);
  const e = edges(blur1(gray(img), w, h, r), w, h);
  const thr = 0.25 - lines * 0.2, step = 255 / (levels - 1);
  const out = blank(w, h);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    let R = smooth.data[o], G = smooth.data[o + 1], B = smooth.data[o + 2];
    const m = (R + G + B) / 3;
    R = m + (R - m) * 1.35; G = m + (G - m) * 1.35; B = m + (B - m) * 1.35;
    const ink = e[i] > thr ? 0.15 : 1;
    out.data[o] = clamp(Math.round(R / step) * step * ink);
    out.data[o + 1] = clamp(Math.round(G / step) * step * ink);
    out.data[o + 2] = clamp(Math.round(B / step) * step * ink);
    out.data[o + 3] = img.data[o + 3];
  }
  return out;
}

/** Four-panel pop art: three tones per panel in bold palettes. Output is 2x the size. */
export const POP = [
  ['#1e1b4b', '#f43f5e', '#fde047'], ['#064e3b', '#22d3ee', '#f9a8d4'],
  ['#7c2d12', '#a3e635', '#e0e7ff'], ['#312e81', '#fb923c', '#86efac'],
];
export function popArt(img: Img, palettes = POP): Img {
  const w = img.width, h = img.height, g = blur1(gray(img), w, h, 1, 1);
  const sorted = Float32Array.from(g).sort();
  const t1 = sorted[Math.floor(g.length * 0.33)], t2 = sorted[Math.floor(g.length * 0.66)];
  const hex = (s: string) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16));
  const out = blank(w * 2, h * 2);
  palettes.slice(0, 4).forEach((pal, k) => {
    const cols = pal.map(hex), ox = (k % 2) * w, oy = Math.floor(k / 2) * h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = g[y * w + x], c = cols[v < t1 ? 0 : v < t2 ? 1 : 2], o = ((oy + y) * w * 2 + ox + x) * 4;
      out.data[o] = c[0]; out.data[o + 1] = c[1]; out.data[o + 2] = c[2]; out.data[o + 3] = 255;
    }
  });
  return out;
}

/** ASCII art. Characters are about twice as tall as wide, so rows are halved. */
export const RAMP = '@%#*+=-:. ';
export function ascii(img: Img, cols: number, invert = false): string {
  const cw = img.width / cols, rows = Math.max(1, Math.round(img.height / (cw * 2)));
  const ch = img.height / rows, g = gray(img), ramp = invert ? [...RAMP].reverse().join('') : RAMP;
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let c = 0; c < cols; c++) {
      let s = 0, n = 0, a = 0;
      for (let y = Math.floor(r * ch); y < Math.min(img.height, Math.floor((r + 1) * ch)); y++)
        for (let x = Math.floor(c * cw); x < Math.min(img.width, Math.floor((c + 1) * cw)); x++) { const i = y * img.width + x; s += g[i]; a += img.data[i * 4 + 3]; n++; }
      const v = n ? (a / n < 128 ? 255 : s / n) : 255;
      line += ramp[Math.min(ramp.length - 1, Math.floor((v / 256) * ramp.length))];
    }
    lines.push(line.replace(/\s+$/, ''));
  }
  return lines.join('\n');
}

/** Auto enhance: stretch each channel to its 0.5% to 99.5% range, sharpen a little, add a touch of colour. */
export function enhance(img: Img, sharpen = 0.6, saturation = 1.12): Img {
  const n = img.width * img.height, ch = channels(img);
  const lo: number[] = [], hi: number[] = [];
  for (const c of ch) {
    const hist = new Uint32Array(256);
    for (let i = 0; i < n; i++) hist[c[i] | 0]++;
    let acc = 0, a = 0, b = 255;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > n * 0.005) { a = v; break; } }
    acc = 0;
    for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > n * 0.005) { b = v; break; } }
    lo.push(a); hi.push(Math.max(a + 1, b));
  }
  const blurred = ch.map((c) => blur1(c, img.width, img.height, 1, 2));
  const out = blank(img.width, img.height);
  for (let i = 0; i < n; i++) {
    const v = ch.map((c, k) => {
      const sharp = c[i] + (c[i] - blurred[k][i]) * sharpen;
      return ((sharp - lo[k]) * 255) / (hi[k] - lo[k]);
    });
    const m = (v[0] + v[1] + v[2]) / 3;
    for (let k = 0; k < 3; k++) out.data[i * 4 + k] = clamp(m + (v[k] - m) * saturation);
    out.data[i * 4 + 3] = img.data[i * 4 + 3];
  }
  return out;
}
