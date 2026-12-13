// Canvas drawing and video rendering for creator tools. Runs on the user's device; nothing is uploaded.
import { fit, place, type Rect } from './plan';

export const DISPLAY = 'Anton, Impact, "Arial Black", sans-serif';
export const PLAIN = '"Helvetica Neue", Arial, sans-serif';

let fontReady: Promise<void> | null = null;
/** Loads the bundled Anton display font (SIL OFL) once, so canvases can use it. */
export function loadFont(): Promise<void> {
  return (fontReady ??= (async () => {
    try {
      const f = new FontFace('Anton', 'url(/fonts/Anton-Regular.ttf)');
      document.fonts.add(await f.load());
    } catch { /* falls back to Impact */ }
  })());
}

export const canvasOf = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
export const toBlob = (c: HTMLCanvasElement, type = 'image/png', q = 0.92) =>
  new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('Could not save the picture.'))), type, q));

export async function loadBitmap(f: Blob, max = 4096): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(f).catch(() => { throw new Error('This file is not a picture this browser can open. Try JPG, PNG or WebP.'); });
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = canvasOf(bmp.width * s, bmp.height * s);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c;
}

export interface TextStyle {
  font?: string;
  weight?: string;
  color?: string;
  /** Outline colour; empty for none. */
  stroke?: string;
  /** Outline width as a share of the font size. */
  strokeWidth?: number;
  /** Box colour behind each line; empty for none. */
  box?: string;
  shadow?: boolean;
  align?: 'left' | 'center' | 'right';
  valign?: 'top' | 'middle' | 'bottom';
  upper?: boolean;
  maxSize?: number;
  lineHeight?: number;
  /** Colour for every second line, for the two-tone thumbnail look. */
  accent?: string;
}

/** Draws text as large as it fits inside the box. Returns the font size used. */
export function drawText(g: CanvasRenderingContext2D, raw: string, r: Rect, st: TextStyle = {}): number {
  const text = st.upper ? raw.toUpperCase() : raw;
  if (!text.trim()) return 0;
  const family = st.font ?? DISPLAY, weight = st.weight ?? '400', lh = st.lineHeight ?? 1.12;
  const measure = (t: string, size: number) => { g.font = `${weight} ${size}px ${family}`; return g.measureText(t).width; };
  const pad = st.box ? 0.35 : 0;
  const { size, lines } = fit(measure, text, r.w * (1 - pad * 0.3), r.h, st.maxSize ?? r.h, 8, lh + pad * 0.4);
  g.save();
  g.font = `${weight} ${size}px ${family}`;
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  const step = size * (lh + pad * 0.4);
  const total = lines.length * step;
  const top = st.valign === 'top' ? r.y : st.valign === 'bottom' ? r.y + r.h - total : r.y + (r.h - total) / 2;
  lines.forEach((line, i) => {
    const w = g.measureText(line).width;
    const x = st.align === 'left' ? r.x : st.align === 'right' ? r.x + r.w - w : r.x + (r.w - w) / 2;
    const y = top + step * i + step / 2;
    if (st.box) {
      const p = size * pad;
      g.fillStyle = st.box;
      g.beginPath();
      g.roundRect(x - p, y - size * 0.62, w + p * 2, size * 1.24, size * 0.2);
      g.fill();
    }
    if (st.shadow) { g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = size * 0.18; g.shadowOffsetY = size * 0.06; }
    if (st.stroke) {
      g.strokeStyle = st.stroke;
      g.lineWidth = Math.max(1, size * (st.strokeWidth ?? 0.12));
      g.strokeText(line, x, y);
      g.shadowColor = 'transparent';
    }
    g.fillStyle = st.accent && i % 2 === 1 ? st.accent : st.color ?? '#fff';
    g.fillText(line, x, y);
    g.shadowColor = 'transparent';
  });
  g.restore();
  return size;
}

type Painter = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => void;

/** Fills the frame with a soft, dark blurred copy of the picture (cheap: downscale then upscale). */
export function blurFill(g: CanvasRenderingContext2D, paint: Painter, sw: number, sh: number, w: number, h: number, scratch: HTMLCanvasElement) {
  const s = scratch.getContext('2d')!;
  const r = place(sw, sh, scratch.width, scratch.height, 'cover');
  // A real blur where the browser supports canvas filters; oversize the picture so edges do not fade.
  if ('filter' in s) {
    const grow = 0.12;
    s.filter = `blur(${Math.max(2, scratch.width / 28)}px)`;
    paint(s, r.x - r.w * grow / 2, r.y - r.h * grow / 2, r.w * (1 + grow), r.h * (1 + grow));
    s.filter = 'none';
  } else paint(s, r.x, r.y, r.w, r.h);
  g.save();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(scratch, 0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.fillRect(0, 0, w, h);
  g.restore();
}

/** A white outline around a cut-out subject, made by stamping its silhouette in a ring. */
export function outlined(cut: HTMLCanvasElement, width: number, color = '#fff'): HTMLCanvasElement {
  const p = Math.ceil(width) + 2;
  const sil = canvasOf(cut.width, cut.height);
  const sg = sil.getContext('2d')!;
  sg.drawImage(cut, 0, 0);
  sg.globalCompositeOperation = 'source-in';
  sg.fillStyle = color;
  sg.fillRect(0, 0, sil.width, sil.height);
  const out = canvasOf(cut.width + p * 2, cut.height + p * 2);
  const og = out.getContext('2d')!;
  const steps = 24;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    og.drawImage(sil, p + Math.cos(a) * width, p + Math.sin(a) * width);
  }
  og.drawImage(cut, p, p);
  return out;
}

// ---------- video ----------

export type Progress = (f: number) => void;
export interface Job<T> { promise: Promise<T>; cancel: () => void }
export type Overlay = (g: CanvasRenderingContext2D, t: number, w: number, h: number) => void;

export interface VideoOptions {
  /** Output size; defaults to the video's own size. */
  width?: number;
  height?: number;
  /** How the video fills a frame of a different shape. */
  fit?: 'blur' | 'cover' | 'contain';
  background?: string;
  overlay?: Overlay;
  quality?: 'medium' | 'high';
}

/** Draws one frame: background fill, the picture placed by o.fit, then the overlay. Shared by preview and export. */
export function compose(g: CanvasRenderingContext2D, paint: Painter, sw: number, sh: number, w: number, h: number, o: VideoOptions, scratch: HTMLCanvasElement, t: number) {
  if (o.fit === 'blur') blurFill(g, paint, sw, sh, w, h, scratch);
  else { g.fillStyle = o.background ?? '#000'; g.fillRect(0, 0, w, h); }
  const r = place(sw, sh, w, h, o.fit === 'cover' ? 'cover' : 'contain');
  paint(g, r.x, r.y, r.w, r.h);
  o.overlay?.(g, t, w, h);
}

/** Re-encodes a video as MP4 (H.264 + AAC where possible), drawing every frame through a canvas. */
export function renderVideo(file: File, o: VideoOptions, onProgress: Progress): Job<Blob> {
  let canceled = false;
  let conv: { cancel: () => Promise<void> } | null = null;
  const promise = (async () => {
    const mb = await import('mediabunny');
    const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
    try {
      const vt = await input.getPrimaryVideoTrack();
      if (!vt) throw new Error('This file has no video track.');
      if (!(await vt.canDecode())) throw new Error('This browser cannot decode this video. Try Chrome or Edge.');
      const sw = await vt.getDisplayWidth(), sh = await vt.getDisplayHeight();
      const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);
      const w = even(o.width ?? sw), h = even(o.height ?? sh);
      const canvas = canvasOf(w, h);
      const g = canvas.getContext('2d', { alpha: false })!;
      const scratch = canvasOf(Math.max(8, w / 6), Math.max(8, h / 6));
      const aIn = await (await input.getPrimaryAudioTrack())?.getCodec();
      const avc = await mb.canEncodeVideo('avc', { width: w, height: h });
      const aac = aIn && !['aac', 'mp3'].includes(aIn) && (await mb.canEncodeAudio('aac'));
      const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() });
      const c = await mb.Conversion.init({
        input, output, showWarnings: false,
        video: {
          ...(avc ? { codec: 'avc' as const } : {}),
          forceTranscode: true,
          allowTransformationMetadata: false,
          quality: o.quality === 'medium' ? mb.QUALITY_MEDIUM : mb.QUALITY_HIGH,
          processedWidth: w,
          processedHeight: h,
          process: (s) => {
            compose(g, (c, x, y, dw, dh) => s.draw(c, x, y, dw, dh), sw, sh, w, h, o, scratch, s.timestamp);
            return canvas;
          },
        },
        audio: aac ? { codec: 'aac' } : {},
      });
      conv = c;
      if (canceled) throw new Error('Canceled.');
      if (!c.isValid) throw new Error('This browser cannot convert this video. Try Chrome or Edge on a computer.');
      c.onProgress = onProgress;
      await c.execute();
      return new Blob([output.target.buffer!], { type: 'video/mp4' });
    } finally { input.dispose(); }
  })();
  return { promise, cancel: () => { canceled = true; void conv?.cancel(); } };
}

/** Animated GIF from part of a video, with an optional overlay drawn on every frame. */
export function renderGif(file: File, o: { start: number; end: number; fps: number; width: number; overlay?: Overlay }, onProgress: Progress): Job<Blob> {
  let canceled = false;
  const promise = (async () => {
    const mb = await import('mediabunny');
    const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
    const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
    try {
      const vt = await input.getPrimaryVideoTrack();
      if (!vt) throw new Error('This file has no video track.');
      if (!(await vt.canDecode())) throw new Error('This browser cannot decode this video. Try Chrome or Edge.');
      const sw = await vt.getDisplayWidth(), sh = await vt.getDisplayHeight();
      const w = Math.min(o.width, sw), h = Math.round((w * sh) / sw);
      const sink = new mb.CanvasSink(vt, { width: w, height: h, fit: 'fill', poolSize: 1 });
      const canvas = canvasOf(w, h);
      const g = canvas.getContext('2d', { willReadFrequently: true })!;
      const times: number[] = [];
      for (let t = o.start; t < o.end && times.length < 600; t += 1 / o.fps) times.push(t);
      const gif = GIFEncoder();
      const delay = Math.round(1000 / o.fps);
      let i = 0;
      for await (const frame of sink.canvasesAtTimestamps(times)) {
        if (canceled) throw new Error('Canceled.');
        const t = times[i++];
        if (!frame) continue;
        g.drawImage(frame.canvas, 0, 0);
        o.overlay?.(g, t, w, h);
        const { data } = g.getImageData(0, 0, w, h);
        const palette = quantize(data, 256);
        gif.writeFrame(applyPalette(data, palette), w, h, { palette, delay });
        onProgress(i / times.length);
      }
      gif.finish();
      return new Blob([gif.bytes() as Uint8Array<ArrayBuffer>], { type: 'image/gif' });
    } finally { input.dispose(); }
  })();
  return { promise, cancel: () => { canceled = true; } };
}
