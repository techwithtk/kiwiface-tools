import { describe, it, expect } from 'vitest';
import { PHOTO_SPECS, passportCrop, sheet, nms, mmToPx } from './layout';

describe('passport layout', () => {
  it('frames the head at the required share and keeps the aspect ratio', () => {
    for (const spec of PHOTO_SPECS) {
      const face = { x: 400, y: 300, w: 200, h: 240 };
      const c = passportCrop(face, spec);
      expect(c.w / c.h).toBeCloseTo(spec.wMm / spec.hMm, 5);
      expect((face.h * 1.45) / c.h).toBeCloseTo(spec.head, 5);
      expect(c.x + c.w / 2).toBeCloseTo(500, 5);
      expect(c.y).toBeLessThan(face.y - face.h * 0.42);
    }
  });
  it('fits six 2×2 in photos on a 4×6 in sheet', () => {
    const p = mmToPx(50.8), s = sheet(p, p, 1800, 1200, 24);
    expect(p).toBe(600);
    expect(s.cols * s.rows).toBe(2);
    const s2 = sheet(mmToPx(35), mmToPx(45), 1800, 1200, 24);
    expect(s2.cols * s2.rows).toBe(8);
  });
  it('merges overlapping and nested face boxes', () => {
    const out = nms([
      { x: 0, y: 0, w: 100, h: 100, score: 0.9 },
      { x: 10, y: 10, w: 100, h: 100, score: 0.8 },
      { x: 20, y: 20, w: 40, h: 40, score: 0.95 },
      { x: 300, y: 0, w: 80, h: 80, score: 0.7 },
    ]);
    expect(out.length).toBe(2);
  });
});
