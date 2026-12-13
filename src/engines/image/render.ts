import { buildIco } from './ico';
import { encodeBmp } from './bmp';
import { clampCrop, fitBox, nextQuality, shrinkFactor, MIME, rotatedSize, type Crop, type Fit, type ImageFormat } from './plan';

export interface RenderOptions {
  format: ImageFormat;
  quality?: number;
  width?: number;
  height?: number;
  rotate?: number;
  flipX?: boolean;
  flipY?: boolean;
  filter?: string;
  crop?: Crop;
  icoSize?: number;
  /** Exact output box for fill-and-crop, bars or stretch (fit inside uses width/height). */
  box?: { width: number; height: number; fit: Exclude<Fit, 'contain'>; background?: string };
}

export interface LoadedImage { el: HTMLImageElement; width: number; height: number }

export async function loadImage(file: Blob): Promise<LoadedImage> {
  const url = URL.createObjectURL(file);
  const el = new Image();
  el.decoding = 'async';
  el.src = url;
  try {
    await el.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error('This file could not be read as an image. It may be damaged or in a format your browser does not support.');
  }
  const width = el.naturalWidth || 1024;
  const height = el.naturalHeight || 1024;
  return { el, width, height };
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Your browser could not create the image. It may be too large.'))), type, quality),
  );
}

export async function renderImage(img: LoadedImage, o: RenderOptions): Promise<Blob> {
  const c = o.crop ? clampCrop(o.crop, img.width, img.height) : { x: 0, y: 0, width: img.width, height: img.height };
  if (o.box && o.format !== 'ico') {
    const f = fitBox(c.width, c.height, o.box.width, o.box.height, o.box.fit);
    const canvas = Object.assign(document.createElement('canvas'), f.canvas);
    const g = canvas.getContext('2d');
    if (!g) throw new Error('Your browser does not support canvas drawing.');
    const solid = o.format === 'jpeg' || o.format === 'bmp';
    // Bars use the chosen colour; transparent bars only where the format can store transparency.
    const bg = o.box.fit === 'pad' ? (o.box.background ?? '#ffffff') : 'transparent';
    const fill = bg === 'transparent' ? (solid ? '#ffffff' : '') : bg;
    if (fill) { g.fillStyle = fill; g.fillRect(0, 0, canvas.width, canvas.height); }
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.filter = o.filter || 'none';
    g.drawImage(img.el, c.x + f.src.x, c.y + f.src.y, f.src.width, f.src.height, f.dst.x, f.dst.y, f.dst.width, f.dst.height);
    return encode(canvas, g, o);
  }
  let tw = Math.round(o.width ?? c.width);
  let th = Math.round(o.height ?? c.height);
  const rot = o.rotate ?? 0;
  let { width: cw, height: ch } = rotatedSize(tw, th, rot);

  if (o.format === 'ico') {
    const size = o.icoSize ?? Math.min(256, Math.max(cw, ch));
    const scale = Math.min(size / cw, size / ch);
    tw = Math.max(1, Math.round(tw * scale));
    th = Math.max(1, Math.round(th * scale));
    cw = ch = size;
  }

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser does not support canvas drawing.');
  if (o.format === 'jpeg' || o.format === 'bmp') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.filter = o.filter || 'none';
  ctx.translate(cw / 2, ch / 2);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.scale(o.flipX ? -1 : 1, o.flipY ? -1 : 1);
  ctx.drawImage(img.el, c.x, c.y, c.width, c.height, -tw / 2, -th / 2, tw, th);
  return encode(canvas, ctx, o);
}

async function encode(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, o: RenderOptions): Promise<Blob> {
  const cw = canvas.width, ch = canvas.height;
  if (o.format === 'bmp') {
    const data = ctx.getImageData(0, 0, cw, ch).data;
    return new Blob([encodeBmp(data, cw, ch)], { type: MIME.bmp });
  }
  if (o.format === 'ico') {
    const png = new Uint8Array(await (await toBlob(canvas, MIME.png)).arrayBuffer());
    return new Blob([buildIco([{ size: cw, png }])], { type: MIME.ico });
  }
  const blob = await toBlob(canvas, MIME[o.format], o.quality);
  if (blob.type !== MIME[o.format]) {
    throw new Error(`Your browser cannot save ${o.format.toUpperCase()} images. Try PNG or JPG, or update your browser.`);
  }
  return blob;
}

export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/**
 * Renders a JPG or WebP no larger than maxBytes: highest quality that fits, shrinking the
 * picture only when even low quality is too big. Returns the blob and the settings used.
 */
export async function renderToSize(img: LoadedImage, o: RenderOptions, maxBytes: number): Promise<{ blob: Blob; quality: number; width: number; height: number }> {
  let w = o.width ?? img.width, h = o.height ?? img.height;
  for (let round = 0; round < 6; round++) {
    const at = (q: number) => renderImage(img, { ...o, width: w, height: h, quality: q });
    const low = await at(0.3);
    if (low.size > maxBytes) {
      const f = shrinkFactor(low.size, maxBytes);
      w = Math.max(16, Math.round(w * f)); h = Math.max(16, Math.round(h * f));
      continue;
    }
    let best = { blob: low, quality: 0.3 }, lo = 0.3, hi = 0.95;
    const top = await at(hi);
    if (top.size <= maxBytes) return { blob: top, quality: hi, width: w, height: h };
    for (let i = 0; i < 6; i++) {
      const q = nextQuality(lo, hi);
      const b = await at(q);
      if (b.size <= maxBytes) { best = { blob: b, quality: q }; lo = q; } else hi = q;
    }
    return { ...best, width: w, height: h };
  }
  throw new Error('Could not get the picture that small. Try a larger target size.');
}
