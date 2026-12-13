// Geometry for passport photos and print sheets. Pure maths, tested.

export interface Box { x: number; y: number; w: number; h: number }

export interface PhotoSpec { id: string; name: string; wMm: number; hMm: number; head: number; top: number }
/**
 * head: share of the photo height taken by the head (chin to crown).
 * top: share of the free space above the head (the rest is below the chin).
 * Values sit in the middle of each country's official range.
 */
export const PHOTO_SPECS: PhotoSpec[] = [
  { id: 'us', name: 'United States passport and visa (2×2 in)', wMm: 50.8, hMm: 50.8, head: 0.6, top: 0.42 },
  { id: 'uk', name: 'United Kingdom (35×45 mm)', wMm: 35, hMm: 45, head: 0.75, top: 0.4 },
  { id: 'eu', name: 'Schengen and EU countries (35×45 mm)', wMm: 35, hMm: 45, head: 0.76, top: 0.38 },
  { id: 'in', name: 'India (35×45 mm)', wMm: 35, hMm: 45, head: 0.72, top: 0.4 },
  { id: 'in-visa', name: 'India visa (2×2 in)', wMm: 50.8, hMm: 50.8, head: 0.6, top: 0.42 },
  { id: 'pk', name: 'Pakistan (35×45 mm)', wMm: 35, hMm: 45, head: 0.72, top: 0.4 },
  { id: 'ca', name: 'Canada (50×70 mm)', wMm: 50, hMm: 70, head: 0.49, top: 0.42 },
  { id: 'au', name: 'Australia (35×45 mm)', wMm: 35, hMm: 45, head: 0.74, top: 0.4 },
  { id: 'cn', name: 'China (33×48 mm)', wMm: 33, hMm: 48, head: 0.63, top: 0.4 },
  { id: 'jp', name: 'Japan (35×45 mm)', wMm: 35, hMm: 45, head: 0.75, top: 0.4 },
  { id: 'ae', name: 'UAE (40×60 mm)', wMm: 40, hMm: 60, head: 0.6, top: 0.4 },
  { id: 'sa', name: 'Saudi Arabia (40×60 mm)', wMm: 40, hMm: 60, head: 0.6, top: 0.4 },
  { id: 'de', name: 'Germany (35×45 mm)', wMm: 35, hMm: 45, head: 0.76, top: 0.38 },
  { id: 'fr', name: 'France (35×45 mm)', wMm: 35, hMm: 45, head: 0.76, top: 0.38 },
  { id: 'it', name: 'Italy (35×45 mm)', wMm: 35, hMm: 45, head: 0.76, top: 0.38 },
  { id: 'nl', name: 'Netherlands (35×45 mm)', wMm: 35, hMm: 45, head: 0.76, top: 0.38 },
  { id: 'ie', name: 'Ireland (35×45 mm)', wMm: 35, hMm: 45, head: 0.74, top: 0.4 },
  { id: 'nz', name: 'New Zealand (35×45 mm)', wMm: 35, hMm: 45, head: 0.74, top: 0.4 },
  { id: 'za', name: 'South Africa (35×45 mm)', wMm: 35, hMm: 45, head: 0.74, top: 0.4 },
  { id: 'ng', name: 'Nigeria (35×45 mm)', wMm: 35, hMm: 45, head: 0.72, top: 0.4 },
  { id: 'ph', name: 'Philippines (35×45 mm)', wMm: 35, hMm: 45, head: 0.72, top: 0.4 },
  { id: 'sg', name: 'Singapore (35×45 mm)', wMm: 35, hMm: 45, head: 0.72, top: 0.4 },
  { id: 'kr', name: 'South Korea (35×45 mm)', wMm: 35, hMm: 45, head: 0.75, top: 0.4 },
  { id: 'lk', name: 'Sri Lanka (35×45 mm)', wMm: 35, hMm: 45, head: 0.72, top: 0.4 },
  { id: 'np', name: 'Nepal (35×45 mm)', wMm: 35, hMm: 45, head: 0.72, top: 0.4 },
  { id: 'ru', name: 'Russia (35×45 mm)', wMm: 35, hMm: 45, head: 0.75, top: 0.4 },
  { id: 'my', name: 'Malaysia (35×50 mm)', wMm: 35, hMm: 50, head: 0.68, top: 0.4 },
  { id: 'bd', name: 'Bangladesh (45×55 mm)', wMm: 45, hMm: 55, head: 0.62, top: 0.4 },
  { id: 'tr', name: 'Turkey (50×60 mm)', wMm: 50, hMm: 60, head: 0.6, top: 0.4 },
  { id: 'vn', name: 'Vietnam (40×60 mm)', wMm: 40, hMm: 60, head: 0.6, top: 0.4 },
  { id: 'id', name: 'Indonesia (40×60 mm)', wMm: 40, hMm: 60, head: 0.6, top: 0.4 },
  { id: 'br', name: 'Brazil (50×70 mm)', wMm: 50, hMm: 70, head: 0.5, top: 0.42 },
];

export const DPI = 300;
export const mmToPx = (mm: number, dpi = DPI) => Math.round((mm / 25.4) * dpi);

/**
 * Where to cut the photo from the source picture, given the detected face box.
 * A face detector box runs from about the eyebrows to the chin; the full head
 * with hair is about 1.45 times taller, mostly extra above.
 */
export function passportCrop(face: Box, spec: PhotoSpec): Box {
  const headH = face.h * 1.45, headTop = face.y - face.h * 0.42;
  const h = headH / spec.head, w = (h * spec.wMm) / spec.hMm;
  const free = h - headH;
  return { x: face.x + face.w / 2 - w / 2, y: headTop - free * spec.top, w, h };
}

/** How many photos fit on a sheet, and where. Sizes in pixels. */
export function sheet(photoW: number, photoH: number, sheetW: number, sheetH: number, gap: number): { cols: number; rows: number; spots: { x: number; y: number }[] } {
  const cols = Math.max(1, Math.floor((sheetW - gap) / (photoW + gap)));
  const rows = Math.max(1, Math.floor((sheetH - gap) / (photoH + gap)));
  const ox = (sheetW - cols * photoW - (cols - 1) * gap) / 2, oy = (sheetH - rows * photoH - (rows - 1) * gap) / 2;
  const spots = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) spots.push({ x: Math.round(ox + c * (photoW + gap)), y: Math.round(oy + r * (photoH + gap)) });
  return { cols, rows, spots };
}

/** Intersection over union of two boxes. */
export function iou(a: Box, b: Box): number {
  const x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const inter = x * y;
  return inter / (a.w * a.h + b.w * b.h - inter || 1);
}

/** Keep the most confident box among overlapping ones; also drop a box mostly inside a kept one. */
export function nms<T extends Box & { score: number }>(boxes: T[], thr = 0.3): T[] {
  const keep: T[] = [];
  for (const b of [...boxes].sort((p, q) => q.score - p.score)) {
    const inside = (k: Box) => { const o = iou(b, k) * (b.w * b.h + k.w * k.h) / (1 + iou(b, k)); return o / Math.min(b.w * b.h, k.w * k.h) > 0.6; };
    if (!keep.some((k) => iou(b, k) > thr || inside(k))) keep.push(b);
  }
  return keep;
}
