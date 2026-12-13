// Face detection with Google's MediaPipe BlazeFace (Apache-2.0). The model is
// small (under 1 MB) and runs on the device. It looks at a 128 px view, so the
// picture is also scanned in overlapping tiles to find small faces in groups.
import type { FaceDetector } from '@mediapipe/tasks-vision';
import { nms, type Box } from './layout';

export type Face = Box & { score: number };

const VERSION = '1.3.0'; // must match the installed @mediapipe/tasks-vision
let detector: Promise<FaceDetector> | null = null;

async function load(): Promise<FaceDetector> {
  detector ??= (async () => {
    const mp = await import('@mediapipe/tasks-vision');
    const files = await mp.FilesetResolver.forVisionTasks(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}/wasm`);
    const make = (delegate: 'GPU' | 'CPU') => mp.FaceDetector.createFromOptions(files, {
      baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite', delegate },
      runningMode: 'IMAGE', minDetectionConfidence: 0.5,
    });
    try { return await make('GPU'); } catch { return make('CPU'); }
  })();
  detector.catch(() => { detector = null; });
  return detector;
}

/** Find faces in a picture. Boxes are in the picture's own pixels. */
export async function findFaces(src: HTMLCanvasElement | ImageBitmap, deep = true): Promise<Face[]> {
  const fd = await load();
  const W = src.width, H = src.height, found: Face[] = [];
  const grids = deep ? [1, 2, 3] : [1];
  const tile = document.createElement('canvas'), g = tile.getContext('2d')!;
  for (const n of grids) {
    const tw = (W / n) * (n > 1 ? 1.3 : 1), th = (H / n) * (n > 1 ? 1.3 : 1);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const x = Math.max(0, Math.min(W - tw, (c * W) / n - (tw - W / n) / 2));
      const y = Math.max(0, Math.min(H - th, (r * H) / n - (th - H / n) / 2));
      const s = Math.min(1, 640 / Math.max(tw, th));
      tile.width = Math.round(tw * s); tile.height = Math.round(th * s);
      g.drawImage(src, x, y, tw, th, 0, 0, tile.width, tile.height);
      for (const d of fd.detect(tile).detections) {
        const b = d.boundingBox; if (!b) continue;
        found.push({ x: x + b.originX / s, y: y + b.originY / s, w: b.width / s, h: b.height / s, score: d.categories[0]?.score ?? 0.5 });
      }
    }
  }
  // Tiles cut faces in half at their edges: the full view and NMS keep the best box.
  return nms(found.filter((f) => f.w > 6 && f.h > 6), 0.25);
}
