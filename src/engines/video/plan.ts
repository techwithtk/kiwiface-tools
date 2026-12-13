// Pure helpers for the video engine: time parsing, sizes, names and output formats.

export type VideoContainer = 'mp4' | 'webm' | 'mov' | 'mkv';
export type AudioContainer = 'mp3' | 'm4a' | 'wav' | 'ogg';
export type QualityLevel = 'very-low' | 'low' | 'medium' | 'high' | 'very-high';

export const VIDEO_CONTAINERS: { id: VideoContainer; label: string; mime: string }[] = [
  { id: 'mp4', label: 'MP4', mime: 'video/mp4' },
  { id: 'webm', label: 'WebM', mime: 'video/webm' },
  { id: 'mov', label: 'MOV', mime: 'video/quicktime' },
  { id: 'mkv', label: 'MKV', mime: 'video/x-matroska' },
];

export const AUDIO_CONTAINERS: { id: AudioContainer; label: string; mime: string }[] = [
  { id: 'mp3', label: 'MP3', mime: 'audio/mpeg' },
  { id: 'm4a', label: 'M4A (AAC)', mime: 'audio/mp4' },
  { id: 'wav', label: 'WAV', mime: 'audio/wav' },
  { id: 'ogg', label: 'OGG (Opus)', mime: 'audio/ogg' },
];

/** Parses "75", "1:15", "01:01:15" or "1:15.5" into seconds. Returns NaN when the text is not a time. */
export function parseTime(text: string): number {
  const s = text.trim();
  if (!s) return NaN;
  const parts = s.split(':');
  if (parts.length > 3 || parts.some((p) => !/^\d+(\.\d+)?$/.test(p))) return NaN;
  return parts.reduce((acc, p) => acc * 60 + Number(p), 0);
}

/** Formats seconds as m:ss.s or h:mm:ss.s, dropping a trailing ".0". */
export function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const tenths = Math.round(sec * 10);
  const h = Math.floor(tenths / 36000);
  const m = Math.floor((tenths % 36000) / 600);
  const s = (tenths % 600) / 10;
  const ss = (s < 10 ? '0' : '') + (Number.isInteger(s) ? String(s) : s.toFixed(1));
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

export function outputName(input: string, ext: string, suffix = ''): string {
  const dot = input.lastIndexOf('.');
  const base = (dot > 0 ? input.slice(0, dot) : input) || 'video';
  return `${base}${suffix}.${ext}`;
}

export function containerFromName(name: string): VideoContainer | null {
  const ext = name.slice(name.lastIndexOf('.') + 1).toLowerCase();
  if (ext === 'mp4' || ext === 'm4v') return 'mp4';
  if (ext === 'webm') return 'webm';
  if (ext === 'mov' || ext === 'qt') return 'mov';
  if (ext === 'mkv') return 'mkv';
  return null;
}

/** Even-sized dimensions that fit inside maxHeight lines while keeping the aspect ratio. Never upscales. */
export function fitHeight(width: number, height: number, maxHeight: number): { width: number; height: number } {
  if (!maxHeight || height <= maxHeight) return { width: even(width), height: even(height) };
  const scale = maxHeight / height;
  return { width: even(width * scale), height: even(maxHeight) };
}

/** Width for a GIF or frame export, capped and even, keeping the aspect ratio. */
export function fitWidth(width: number, height: number, maxWidth: number): { width: number; height: number } {
  if (!maxWidth || width <= maxWidth) return { width: even(width), height: even(height) };
  return { width: even(maxWidth), height: even((height * maxWidth) / width) };
}

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

/** Clamps a crop box to the frame and makes every side even, which video encoders require. */
export function clampCrop(c: { left: number; top: number; width: number; height: number }, w: number, h: number) {
  const left = Math.min(Math.max(0, Math.round(c.left)), w - 2);
  const top = Math.min(Math.max(0, Math.round(c.top)), h - 2);
  const width = Math.max(2, Math.floor(Math.min(c.width, w - left) / 2) * 2);
  const height = Math.max(2, Math.floor(Math.min(c.height, h - top) / 2) * 2);
  return { left, top, width, height };
}

/** Timestamps (seconds) to grab frames at, every `every` seconds within [start, end). Capped at `max`. */
export function frameTimes(start: number, end: number, every: number, max = 500): number[] {
  if (!(end > start) || !(every > 0)) return [];
  const out: number[] = [];
  for (let t = start; t < end - 1e-6 && out.length < max; t += every) out.push(Math.round(t * 1000) / 1000);
  return out;
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}

export function validateTrim(start: number, end: number, duration: number): string {
  if (Number.isNaN(start) || Number.isNaN(end)) return 'Write times like 1:05 or 65.';
  if (start < 0) return 'Start cannot be negative.';
  if (end <= start) return 'End must be after start.';
  if (duration && start >= duration) return `Start is past the end of the video (${formatTime(duration)}).`;
  return '';
}

/**
 * Bitrates and height for a video that should end up under `mb` megabytes.
 * Leaves 6% for the container and keeps audio small when the budget is tight.
 */
export function targetPlan(mb: number, seconds: number, srcHeight: number): { video: number; audio: number; height: number } {
  const total = (mb * 1_000_000 * 8 * 0.94) / Math.max(1, seconds);
  const audio = total > 1_000_000 ? 128_000 : total > 400_000 ? 96_000 : 48_000;
  const video = Math.max(80_000, Math.floor(total - audio));
  const want = video >= 4_000_000 ? 1080 : video >= 1_800_000 ? 720 : video >= 800_000 ? 480 : video >= 350_000 ? 360 : 240;
  return { video, audio, height: Math.min(srcHeight || want, want) };
}
