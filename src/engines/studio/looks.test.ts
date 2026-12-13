import { describe, expect, it } from 'vitest';
import { LOOKS, colorSplash, duotone, glitch, grade, gridCells, halftoneDots, hex, posterize, slides, solarize, tiles, type Img } from './looks';

const solid = (w: number, h: number, rgb: [number, number, number]): Img => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < data.length; i += 4) { data[i] = rgb[0]; data[i + 1] = rgb[1]; data[i + 2] = rgb[2]; data[i + 3] = 255; }
  return { width: w, height: h, data };
};

describe('studio looks', () => {
  it('parses hex colours', () => {
    expect(hex('#ff8000')).toEqual([255, 128, 0]);
    expect(hex('#fff')).toEqual([255, 255, 255]);
  });
  it('amount 0 leaves the picture unchanged', () => {
    const a = solid(4, 4, [10, 120, 200]);
    expect(Array.from(grade(a, LOOKS.vintage.grade, 0).data)).toEqual(Array.from(a.data));
  });
  it('mono grade makes grey pixels', () => {
    const p = grade(solid(2, 2, [200, 40, 40]), { mono: true }).data;
    expect(p[0]).toBe(p[1]);
    expect(p[1]).toBe(p[2]);
  });
  it('lift raises black', () => {
    expect(grade(solid(1, 1, [0, 0, 0]), { lift: 60 }).data[0]).toBe(60);
  });
  it('every look runs and keeps alpha', () => {
    for (const k of Object.keys(LOOKS)) expect(grade(solid(3, 3, [90, 140, 60]), LOOKS[k].grade).data[3]).toBe(255);
  });
  it('duotone maps black and white to the two colours', () => {
    expect(Array.from(duotone(solid(1, 1, [0, 0, 0]), '#102030', '#f0e0d0').data.slice(0, 3))).toEqual([16, 32, 48]);
    expect(Array.from(duotone(solid(1, 1, [255, 255, 255]), '#102030', '#f0e0d0').data.slice(0, 3))).toEqual([240, 224, 208]);
  });
  it('colour splash keeps red, greys out blue', () => {
    expect(Array.from(colorSplash(solid(1, 1, [220, 20, 20]), 0).data.slice(0, 3))).toEqual([220, 20, 20]);
    const b = colorSplash(solid(1, 1, [20, 20, 220]), 0).data;
    expect(b[0]).toBe(b[2]);
  });
  it('posterize and solarize', () => {
    expect(posterize(solid(1, 1, [100, 100, 100]), 2).data[0]).toBe(0);
    expect(solarize(solid(1, 1, [200, 10, 10])).data[0]).toBe(55);
  });
  it('glitch is deterministic', () => {
    const a = solid(40, 40, [50, 100, 150]);
    a.data[0] = 255;
    expect(Array.from(glitch(a, 1).data)).toEqual(Array.from(glitch(a, 1).data));
  });
  it('halftone: white gives no dots, black gives big ones', () => {
    expect(halftoneDots(solid(20, 20, [255, 255, 255]), 10)).toHaveLength(0);
    expect(halftoneDots(solid(20, 20, [0, 0, 0]), 10)[0].r).toBeGreaterThan(5);
  });
  it('grid cells stay inside the frame', () => {
    const cells = gridCells(5, 1000, 800, 10);
    expect(cells).toHaveLength(5);
    for (const c of cells) { expect(c.x + c.w).toBeLessThanOrEqual(1000); expect(c.y + c.h).toBeLessThanOrEqual(800); }
  });
  it('tiles cover the picture exactly', () => {
    const t = tiles(1001, 999, 3, 3);
    expect(t.reduce((s, x) => s + x.w * x.h, 0)).toBe(1001 * 999);
  });
  it('slides split on blank lines or every n lines', () => {
    expect(slides('a\n\nb\n\n\nc')).toEqual(['a', 'b', 'c']);
    expect(slides('1\n2\n3\n4', 3)).toEqual(['1\n2\n3', '4']);
    expect(slides('  ')).toEqual([]);
  });
});
