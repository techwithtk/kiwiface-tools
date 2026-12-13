export type Task = 'txt2img' | 'remove-bg' | 'upscale' | 'depth' | 'caption';
export type CaptionDetail = 'short' | 'detailed' | 'more';

export type AiRequest =
  | { task: 'txt2img'; prompt: string; seed: number; count: number }
  | { task: 'remove-bg' | 'depth'; image: Blob }
  | { task: 'upscale'; image: Blob; scale: 2 | 4 }
  | { task: 'caption'; image: Blob; detail: CaptionDetail };

export type AiEvent =
  | { type: 'progress'; phase: 'download' | 'prepare' | 'run'; loaded?: number; total?: number }
  | { type: 'done'; blobs: Blob[]; text?: string }
  | { type: 'error'; message: string };

/** Rough first-time download sizes, shown before anything is fetched. */
export const DOWNLOAD_MB: Record<Task, number> = { txt2img: 2600, 'remove-bg': 90, upscale: 55, depth: 50, caption: 250 };

/** Largest side, in pixels, fed to the upscaler. Bigger inputs take minutes and can run out of memory. */
export const UPSCALE_MAX = 800;

export function scaleToFit(w: number, h: number, max: number): { width: number; height: number } {
  const s = Math.min(1, max / Math.max(w, h));
  return { width: Math.round(w * s), height: Math.round(h * s) };
}
