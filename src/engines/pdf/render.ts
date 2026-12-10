import type { PDFDocumentProxy } from 'pdfjs-dist';
import { loadImage } from '../image/render';
import { jpegOrientation, readBytes } from './files';
import type { PdfImage } from './ops';

type PdfJs = typeof import('pdfjs-dist');
let lib: Promise<PdfJs> | null = null;

export function pdfjs(): Promise<PdfJs> {
  lib ??= Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(([m, w]) => {
    m.GlobalWorkerOptions.workerSrc = w.default;
    return m;
  });
  return lib;
}

export async function openPdf(bytes: Uint8Array): Promise<PDFDocumentProxy> {
  const { getDocument } = await pdfjs();
  try {
    return await getDocument({ data: bytes.slice() }).promise; // pdf.js takes ownership of the buffer
  } catch (e) {
    if ((e as Error)?.name === 'PasswordException') throw new Error('This PDF is password-protected. Remove the password first, then try again.');
    throw new Error('This file could not be read as a PDF. It may be damaged or not a PDF.');
  }
}

/** Render a page to a canvas on a white background. scale 1 = 72 dpi. */
export async function renderPage(doc: PDFDocumentProxy, index: number, scale: number): Promise<HTMLCanvasElement> {
  const page = await doc.getPage(index + 1);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvas, canvasContext: ctx, viewport }).promise;
  page.cleanup();
  return canvas;
}

export async function pageText(doc: PDFDocumentProxy, index: number): Promise<string> {
  const page = await doc.getPage(index + 1);
  const content = await page.getTextContent();
  let s = '';
  for (const item of content.items) if ('str' in item) s += item.str + (item.hasEOL ? '\n' : '');
  page.cleanup();
  return s.replace(/[ \t]+\n/g, '\n').trim();
}

export function canvasBlob(c: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Your browser could not encode this page.'))), type, quality));
}

function hasAlpha(c: HTMLCanvasElement): boolean {
  const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 255) return true;
  return false;
}

/** Prepare any browser-readable image for pdf-lib: JPG and PNG pass through untouched when upright. */
export async function toPdfImage(file: File): Promise<PdfImage> {
  const bytes = await readBytes(file);
  const img = await loadImage(file);
  const isJpg = file.type === 'image/jpeg' || /\.jpe?g$/i.test(file.name);
  const isPng = file.type === 'image/png' || /\.png$/i.test(file.name);
  if (isPng) return { bytes, kind: 'png', width: img.width, height: img.height };
  if (isJpg && jpegOrientation(bytes) === 1) return { bytes, kind: 'jpg', width: img.width, height: img.height };
  // Re-encode: rotated JPEGs, WebP, GIF, AVIF, BMP… The <img> decode already applied EXIF rotation.
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  c.getContext('2d')!.drawImage(img.el, 0, 0);
  URL.revokeObjectURL(img.el.src);
  const alpha = !isJpg && hasAlpha(c);
  const blob = await canvasBlob(c, alpha ? 'image/png' : 'image/jpeg', 0.92);
  return { bytes: await readBytes(blob), kind: alpha ? 'png' : 'jpg', width: img.width, height: img.height };
}
