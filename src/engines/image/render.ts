import { buildIco } from './ico';
import { encodeBmp } from './bmp';
import { clampCrop, MIME, rotatedSize, type Crop, type ImageFormat } from './plan';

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
