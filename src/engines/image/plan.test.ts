import { describe, it, expect } from 'vitest';
import { fitSize, rotatedSize, clampCrop, filterCss, outputName, formatBytes, formatFromMime } from './plan';

describe('image plan', () => {
  it('fits sizes keeping aspect ratio', () => {
    expect(fitSize(4000, 3000, { width: 800 })).toEqual({ width: 800, height: 600 });
    expect(fitSize(4000, 3000, { height: 300 })).toEqual({ width: 400, height: 300 });
    expect(fitSize(4000, 3000, { width: 800, height: 800 })).toEqual({ width: 800, height: 600 });
    expect(fitSize(4000, 3000, { width: 800, height: 800, keepAspect: false })).toEqual({ width: 800, height: 800 });
    expect(fitSize(1000, 500, { percent: 50 })).toEqual({ width: 500, height: 250 });
    expect(fitSize(10, 10, {})).toEqual({ width: 10, height: 10 });
  });
  it('swaps sides on quarter turns', () => {
    expect(rotatedSize(400, 300, 90)).toEqual({ width: 300, height: 400 });
    expect(rotatedSize(400, 300, -90)).toEqual({ width: 300, height: 400 });
    expect(rotatedSize(400, 300, 180)).toEqual({ width: 400, height: 300 });
  });
  it('clips crops inside the image', () => {
    expect(clampCrop({ x: -5, y: 10, width: 500, height: 50 }, 100, 40)).toEqual({ x: 0, y: 10, width: 100, height: 30 });
    expect(clampCrop({ x: 200, y: 0, width: 10, height: 10 }, 100, 100).width).toBe(1);
  });
  it('builds names, filters and sizes', () => {
    expect(filterCss('blur', 4)).toBe('blur(4px)');
    expect(filterCss('sepia', 80)).toBe('sepia(80%)');
    expect(outputName('photo.final.PNG', 'jpeg')).toBe('photo.final.jpg');
    expect(outputName('cat.png', 'webp', '-small')).toBe('cat-small.webp');
    expect(formatBytes(2048)).toBe('2.0 KB');
    expect(formatFromMime('image/jpeg')).toBe('jpeg');
    expect(formatFromMime('image/gif')).toBeNull();
  });
});
