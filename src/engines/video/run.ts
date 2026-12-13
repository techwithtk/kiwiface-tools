// Video work on the user's device, built on Mediabunny (WebCodecs). Nothing is uploaded.
import {
  ALL_FORMATS, BlobSource, BufferTarget, CanvasSink, CanvasSource, Conversion, Input, Output,
  Mp4OutputFormat, WebMOutputFormat, MovOutputFormat, MkvOutputFormat, Mp3OutputFormat, WavOutputFormat, OggOutputFormat,
  QUALITY_VERY_LOW, QUALITY_LOW, QUALITY_MEDIUM, QUALITY_HIGH, QUALITY_VERY_HIGH,
  canEncodeAudio, canEncodeVideo, getFirstEncodableVideoCodec, type Rotation,
} from 'mediabunny';
import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import type { AudioContainer, QualityLevel, VideoContainer } from './plan';

export type Progress = (fraction: number) => void;

export interface VideoInfo {
  duration: number;
  container: string;
  size: number;
  video?: { codec: string; width: number; height: number; rotation: number; fps: number; bitrate: number };
  audio?: { codec: string; sampleRate: number; channels: number; bitrate: number };
}

const QUALITY = { 'very-low': QUALITY_VERY_LOW, low: QUALITY_LOW, medium: QUALITY_MEDIUM, high: QUALITY_HIGH, 'very-high': QUALITY_VERY_HIGH };

export const MIME: Record<VideoContainer | AudioContainer | 'gif', string> = {
  mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', mkv: 'video/x-matroska',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', gif: 'image/gif',
};

const open = (file: Blob) => new Input({ source: new BlobSource(file), formats: ALL_FORMATS });

function outputFormat(c: VideoContainer | AudioContainer) {
  switch (c) {
    case 'mp4': case 'm4a': return new Mp4OutputFormat({ fastStart: 'in-memory' });
    case 'webm': return new WebMOutputFormat();
    case 'mov': return new MovOutputFormat({ fastStart: 'in-memory' });
    case 'mkv': return new MkvOutputFormat();
    case 'mp3': return new Mp3OutputFormat();
    case 'wav': return new WavOutputFormat();
    case 'ogg': return new OggOutputFormat();
  }
}

/** Reads duration, codecs, size and frame rate without decoding the whole file. */
export async function probe(file: File): Promise<VideoInfo> {
  const input = open(file);
  try {
    const [duration, format, v, a] = await Promise.all([input.computeDuration(), input.getFormat(), input.getPrimaryVideoTrack(), input.getPrimaryAudioTrack()]);
    const info: VideoInfo = { duration, container: format.name, size: file.size };
    if (v) {
      const stats = await v.computePacketStats(120);
      info.video = { codec: (await v.getCodec()) ?? 'unknown', width: await v.getDisplayWidth(), height: await v.getDisplayHeight(), rotation: await v.getRotation(), fps: stats.averagePacketRate, bitrate: stats.averageBitrate };
    }
    if (a) {
      const stats = await a.computePacketStats(120);
      info.audio = { codec: (await a.getCodec()) ?? 'unknown', sampleRate: await a.getSampleRate(), channels: await a.getNumberOfChannels(), bitrate: stats.averageBitrate };
    }
    return info;
  } finally { input.dispose(); }
}

export interface ConvertOptions {
  to: VideoContainer | AudioContainer;
  quality?: QualityLevel;
  /** Exact bitrates in bits per second, for a target file size. */
  bitrate?: { video: number; audio: number };
  height?: number;
  width?: number;
  trim?: { start: number; end: number };
  mute?: boolean;
  audioOnly?: boolean;
  rotate?: Rotation;
  flip?: boolean;
  crop?: { left: number; top: number; width: number; height: number };
}

/** A running job the UI can cancel. */
export interface Job<T> { promise: Promise<T>; cancel: () => void }

export function convert(file: File, o: ConvertOptions, onProgress: Progress): Job<Blob> {
  let conversion: Conversion | null = null;
  let canceled = false;
  const promise = (async () => {
    if (o.to === 'mp3' && !(await canEncodeAudio('mp3'))) {
      const { registerMp3Encoder } = await import('@mediabunny/mp3-encoder');
      registerMp3Encoder();
    }
    const input = open(file);
    const output = new Output({ format: outputFormat(o.to), target: new BufferTarget() });
    const reencode = !!(o.quality || o.bitrate || o.height || o.width || o.rotate || o.flip || o.crop);
    // MP4 and MOV get H.264 + AAC unless the source already uses codecs every player knows,
    // so a WebM turned into MP4 really plays on iPhones and in QuickTime.
    const apple = o.to === 'mp4' || o.to === 'mov';
    const vIn = await (await input.getPrimaryVideoTrack())?.getCodec();
    const aIn = await (await input.getPrimaryAudioTrack())?.getCodec();
    const vCodec = apple && vIn && !['avc', 'hevc'].includes(vIn) && (await canEncodeVideo('avc')) ? 'avc' as const : undefined;
    const aCodec = (apple || o.to === 'm4a') && aIn && !['aac', 'mp3'].includes(aIn) && (await canEncodeAudio('aac')) ? 'aac' as const : undefined;
    conversion = await Conversion.init({
      input, output, showWarnings: false,
      trim: o.trim,
      video: o.audioOnly ? { discard: true } : {
        ...(vCodec ? { codec: vCodec } : {}),
        ...(o.rotate || o.flip ? { allowTransformationMetadata: false } : {}),
        ...(o.width || o.height ? { width: o.width, height: o.height, fit: 'contain' as const } : {}),
        ...(o.quality ? { quality: QUALITY[o.quality] } : {}),
        ...(o.bitrate ? { bitrate: o.bitrate.video } : {}),
        ...(o.rotate ? { rotate: o.rotate } : {}),
        ...(o.flip ? { flip: true } : {}),
        ...(o.crop ? { crop: o.crop } : {}),
        ...(reencode ? { forceTranscode: true } : {}),
      },
      audio: o.mute ? { discard: true } : { ...(aCodec ? { codec: aCodec } : {}), ...(o.quality ? { quality: QUALITY[o.quality] } : {}), ...(o.bitrate ? { bitrate: o.bitrate.audio } : {}) },
    });
    if (canceled) throw new Error('Canceled.');
    if (!conversion.isValid) {
      input.dispose();
      const why = conversion.discardedTracks.map((d) => `${d.track.type} track: ${d.reason.replace(/_/g, ' ')}`).join('; ');
      throw new Error(o.audioOnly && !(await open(file).getPrimaryAudioTrack()) ? 'This video has no sound track.' : `This browser cannot convert this file (${why || 'unsupported codec'}). Try Chrome or Edge.`);
    }
    conversion.onProgress = (p) => onProgress(p);
    await conversion.execute();
    input.dispose();
    return new Blob([output.target.buffer!], { type: MIME[o.to] });
  })();
  return { promise, cancel: () => { canceled = true; void conversion?.cancel(); } };
}

/** Animated GIF from part of a video. gifenc picks a 256-colour palette per frame. */
export function toGif(file: File, o: { start: number; end: number; fps: number; width: number }, onProgress: Progress): Job<Blob> {
  let canceled = false;
  const promise = (async () => {
    const input = open(file);
    try {
      const track = await input.getPrimaryVideoTrack();
      if (!track) throw new Error('This file has no video track.');
      if (!(await track.canDecode())) throw new Error('This browser cannot decode this video. Try Chrome or Edge.');
      const w = Math.min(o.width, await track.getDisplayWidth());
      const h = Math.round((w * (await track.getDisplayHeight())) / (await track.getDisplayWidth()));
      const sink = new CanvasSink(track, { width: w, height: h, fit: 'fill', poolSize: 1 });
      const times: number[] = [];
      for (let t = o.start; t < o.end && times.length < 600; t += 1 / o.fps) times.push(t);
      const gif = GIFEncoder();
      const delay = Math.round(1000 / o.fps);
      let i = 0;
      for await (const frame of sink.canvasesAtTimestamps(times)) {
        if (canceled) throw new Error('Canceled.');
        i++;
        if (!frame) continue;
        const ctx = frame.canvas.getContext('2d') as CanvasRenderingContext2D;
        const { data } = ctx.getImageData(0, 0, w, h);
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

/** Still images from a video at the given timestamps. */
export function grabFrames(file: File, times: number[], o: { type: 'image/jpeg' | 'image/png' | 'image/webp'; width?: number }, onProgress: Progress): Job<{ time: number; blob: Blob }[]> {
  let canceled = false;
  const promise = (async () => {
    const input = open(file);
    try {
      const track = await input.getPrimaryVideoTrack();
      if (!track) throw new Error('This file has no video track.');
      if (!(await track.canDecode())) throw new Error('This browser cannot decode this video. Try Chrome or Edge.');
      const fullW = await track.getDisplayWidth();
      const w = o.width && o.width < fullW ? o.width : fullW;
      const h = Math.round((w * (await track.getDisplayHeight())) / fullW);
      const sink = new CanvasSink(track, { width: w, height: h, fit: 'fill', poolSize: 1 });
      const out: { time: number; blob: Blob }[] = [];
      let i = 0;
      for await (const frame of sink.canvasesAtTimestamps(times)) {
        if (canceled) throw new Error('Canceled.');
        const time = times[i++];
        if (!frame) continue;
        const c = frame.canvas;
        const blob = 'convertToBlob' in c
          ? await c.convertToBlob({ type: o.type, quality: 0.92 })
          : await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not save frame.'))), o.type, 0.92));
        out.push({ time, blob });
        onProgress(i / times.length);
      }
      return out;
    } finally { input.dispose(); }
  })();
  return { promise, cancel: () => { canceled = true; } };
}

/** An MP4 slideshow: each image is shown for `seconds`, letterboxed on black. */
export function slideshow(images: ImageBitmap[], o: { width: number; height: number; seconds: number }, onProgress: Progress): Job<Blob> {
  let canceled = false;
  const promise = (async () => {
    const format = new Mp4OutputFormat({ fastStart: 'in-memory' });
    const codec = await getFirstEncodableVideoCodec(format.getSupportedVideoCodecs(), { width: o.width, height: o.height });
    if (!codec) throw new Error('This browser cannot encode video. Try Chrome or Edge.');
    const canvas = new OffscreenCanvas(o.width, o.height);
    const ctx = canvas.getContext('2d')!;
    const output = new Output({ format, target: new BufferTarget() });
    const source = new CanvasSource(canvas, { codec, bitrate: QUALITY_HIGH });
    output.addVideoTrack(source, { frameRate: 2 });
    await output.start();
    const step = 0.5;
    let t = 0;
    for (const [i, img] of images.entries()) {
      if (canceled) { await output.cancel(); throw new Error('Canceled.'); }
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, o.width, o.height);
      const s = Math.min(o.width / img.width, o.height / img.height);
      const dw = img.width * s, dh = img.height * s;
      ctx.drawImage(img, (o.width - dw) / 2, (o.height - dh) / 2, dw, dh);
      for (let k = 0; k < o.seconds / step; k++) {
        await source.add(t, step, { keyFrame: k === 0 });
        t += step;
      }
      onProgress((i + 1) / images.length);
    }
    source.close();
    await output.finalize();
    return new Blob([output.target.buffer!], { type: 'video/mp4' });
  })();
  return { promise, cancel: () => { canceled = true; } };
}
