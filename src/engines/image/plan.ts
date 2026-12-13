export type ImageFormat = 'png' | 'jpeg' | 'webp' | 'bmp' | 'ico';
export type FilterName = 'grayscale' | 'sepia' | 'invert' | 'blur' | 'brightness' | 'contrast' | 'saturate';

export const MIME: Record<ImageFormat, string> = {
  png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp', bmp: 'image/bmp', ico: 'image/x-icon',
};
export const EXT: Record<ImageFormat, string> = { png: '.png', jpeg: '.jpg', webp: '.webp', bmp: '.bmp', ico: '.ico' };

export interface Crop { x: number; y: number; width: number; height: number }

export function fitSize(w: number, h: number, o: { width?: number; height?: number; percent?: number; keepAspect?: boolean }) {
  if (o.percent) return { width: Math.max(1, Math.round((w * o.percent) / 100)), height: Math.max(1, Math.round((h * o.percent) / 100)) };
  const keep = o.keepAspect !== false;
  let width = o.width && o.width > 0 ? o.width : undefined;
  let height = o.height && o.height > 0 ? o.height : undefined;
  if (!width && !height) return { width: w, height: h };
  if (keep) {
    if (width && height) {
      const scale = Math.min(width / w, height / h);
      return { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)) };
    }
    if (width) return { width, height: Math.max(1, Math.round((h * width) / w)) };
    return { width: Math.max(1, Math.round((w * height!) / h)), height: height! };
  }
  return { width: width ?? w, height: height ?? h };
}

export function rotatedSize(w: number, h: number, deg: number) {
  const q = (((Math.round(deg / 90) % 4) + 4) % 4);
  return q % 2 ? { width: h, height: w } : { width: w, height: h };
}

export function clampCrop(c: Crop, w: number, h: number): Crop {
  const x = Math.min(Math.max(0, Math.round(c.x)), w - 1);
  const y = Math.min(Math.max(0, Math.round(c.y)), h - 1);
  return {
    x, y,
    width: Math.max(1, Math.min(Math.round(c.width), w - x)),
    height: Math.max(1, Math.min(Math.round(c.height), h - y)),
  };
}

export function filterCss(name: FilterName, amount: number): string {
  if (name === 'blur') return `blur(${amount}px)`;
  return `${name}(${amount}%)`;
}

export function outputName(name: string, fmt: ImageFormat, suffix = ''): string {
  const base = name.replace(/\.[^.]+$/, '') || 'image';
  return `${base}${suffix}${EXT[fmt]}`;
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

export function formatFromMime(mime: string): ImageFormat | null {
  const m = mime.toLowerCase();
  if (m === 'image/png') return 'png';
  if (m === 'image/jpeg' || m === 'image/jpg') return 'jpeg';
  if (m === 'image/webp') return 'webp';
  if (m === 'image/bmp') return 'bmp';
  if (m === 'image/x-icon' || m === 'image/vnd.microsoft.icon') return 'ico';
  return null;
}

export type Fit = 'contain' | 'cover' | 'pad' | 'stretch';

/**
 * How to put a sw × sh picture into an exact bw × bh box.
 * Returns the canvas size, the part of the source to use, and where to draw it.
 * contain shrinks the canvas to the picture's shape; pad keeps the box and leaves bars; cover crops the centre.
 */
export function fitBox(sw: number, sh: number, bw: number, bh: number, fit: Fit) {
  const r = (n: number) => Math.max(1, Math.round(n));
  if (fit === 'stretch') return { canvas: { width: r(bw), height: r(bh) }, src: { x: 0, y: 0, width: sw, height: sh }, dst: { x: 0, y: 0, width: r(bw), height: r(bh) } };
  if (fit === 'cover') {
    const s = Math.max(bw / sw, bh / sh), cw = bw / s, ch = bh / s;
    return { canvas: { width: r(bw), height: r(bh) }, src: { x: (sw - cw) / 2, y: (sh - ch) / 2, width: cw, height: ch }, dst: { x: 0, y: 0, width: r(bw), height: r(bh) } };
  }
  const s = Math.min(bw / sw, bh / sh), w = r(sw * s), h = r(sh * s);
  if (fit === 'contain') return { canvas: { width: w, height: h }, src: { x: 0, y: 0, width: sw, height: sh }, dst: { x: 0, y: 0, width: w, height: h } };
  return { canvas: { width: r(bw), height: r(bh) }, src: { x: 0, y: 0, width: sw, height: sh }, dst: { x: Math.round((bw - w) / 2), y: Math.round((bh - h) / 2), width: w, height: h } };
}

export const SIZE_PRESETS: [string, string, number, number][] = [
  ['ig-square', 'Instagram post 1080×1080', 1080, 1080],
  ['ig-portrait', 'Instagram portrait 1080×1350', 1080, 1350],
  ['story', 'Story, Reels, TikTok 1080×1920', 1080, 1920],
  ['yt-thumb', 'YouTube thumbnail 1280×720', 1280, 720],
  ['yt-banner', 'YouTube banner 2560×1440', 2560, 1440],
  ['fb-cover', 'Facebook cover 851×315', 851, 315],
  ['fb-post', 'Facebook / link image 1200×630', 1200, 630],
  ['x-post', 'X (Twitter) post 1600×900', 1600, 900],
  ['x-header', 'X (Twitter) header 1500×500', 1500, 500],
  ['li-banner', 'LinkedIn banner 1584×396', 1584, 396],
  ['pin', 'Pinterest pin 1000×1500', 1000, 1500],
  ['avatar', 'Profile picture 400×400', 400, 400],
  ['wa-dp', 'WhatsApp DP 500×500', 500, 500],
  ['hd', 'Full HD 1920×1080', 1920, 1080],
  ['4k', '4K 3840×2160', 3840, 2160],
  ['a4', 'A4 print at 300 dpi 2480×3508', 2480, 3508],
];

/**
 * Search plan for hitting a file-size target: binary search on quality between lo and hi,
 * keeping the best (highest quality) result that fits. Returns the qualities to try in order.
 */
export function nextQuality(lo: number, hi: number): number {
  return Math.round(((lo + hi) / 2) * 1000) / 1000;
}

/** How much to shrink each side when even the lowest quality is too big. */
export function shrinkFactor(bytes: number, target: number): number {
  return Math.max(0.3, Math.min(0.95, Math.sqrt(target / bytes) * 0.95));
}
