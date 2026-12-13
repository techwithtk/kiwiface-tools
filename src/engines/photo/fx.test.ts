import { describe, it, expect } from 'vitest';
import * as fx from './fx';

const img = (w: number, h: number, f: (x: number, y: number) => [number, number, number]): fx.Img => {
  const o = fx.blank(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = f(x, y), i = (y * w + x) * 4; o.data.set([r, g, b, 255], i); }
  return o;
};
const half = img(40, 20, (x) => (x < 20 ? [0, 0, 0] : [255, 255, 255]));

describe('photo fx', () => {
  it('pixelate averages each block', () => {
    const p = fx.pixelate(img(4, 4, (x) => (x % 2 ? [200, 0, 0] : [0, 0, 0])), 2);
    expect([...p.data.slice(0, 4)]).toEqual([100, 0, 0, 255]);
  });
  it('pixelate only touches the given rectangle', () => {
    const p = fx.pixelate(img(4, 4, (x) => (x % 2 ? [200, 0, 0] : [0, 0, 0])), 2, { x: 2, y: 0, w: 2, h: 2 });
    expect(p.data[0]).toBe(0);
    expect(p.data[(0 * 4 + 2) * 4]).toBe(100);
  });
  it('ascii maps dark to dense and light to blank', () => {
    const lines = fx.ascii(half, 10).split('\n');
    expect(lines.length).toBe(Math.round(20 / (4 * 2)));
    expect(lines[0].startsWith('@@@@@')).toBe(true);
    expect(lines[0].length).toBe(5);
    expect(fx.ascii(half, 10, true).split('\n')[0].startsWith('     @')).toBe(true);
  });
  it('sketch keeps flat areas white and is grey only', () => {
    const s = fx.sketch(img(30, 30, () => [120, 160, 90]));
    expect(s.data[(15 * 30 + 15) * 4]).toBeGreaterThan(240);
    expect(s.data[0]).toBe(s.data[1]);
  });
  it('cartoon draws a dark line on a hard edge', () => {
    const c = fx.cartoon(half, 6, 0.6);
    const row = 10, at = (x: number) => c.data[(row * 40 + x) * 4 + 1];
    expect(Math.min(at(19), at(20), at(21))).toBeLessThan(60);
    expect(at(35)).toBeGreaterThan(200);
  });
  it('pop art doubles the size', () => {
    const p = fx.popArt(half);
    expect([p.width, p.height]).toEqual([80, 40]);
  });
  it('enhance stretches a dull image to full range', () => {
    const e = fx.enhance(img(20, 20, (x) => [100 + x, 100 + x, 100 + x]), 0, 1);
    expect(e.data[0]).toBeLessThan(10);
    expect(e.data[(19) * 4]).toBeGreaterThan(245);
  });
});
