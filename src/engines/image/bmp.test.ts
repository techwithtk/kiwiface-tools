import { describe, it, expect } from 'vitest';
import { encodeBmp } from './bmp';

describe('encodeBmp', () => {
  it('writes a valid 24-bit header with padded bottom-up rows', () => {
    // 1x2 image: top red, bottom transparent
    const px = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 0, 0]);
    const b = encodeBmp(px, 1, 2);
    const v = new DataView(b.buffer);
    expect(String.fromCharCode(b[0], b[1])).toBe('BM');
    expect(v.getUint32(2, true)).toBe(54 + 4 * 2);
    expect(v.getUint16(28, true)).toBe(24);
    expect(v.getInt32(18, true)).toBe(1);
    expect(v.getInt32(22, true)).toBe(2);
    // first stored row is the bottom (transparent -> white), BGR order
    expect([...b.slice(54, 57)]).toEqual([255, 255, 255]);
    // second stored row is top red -> BGR 0,0,255
    expect([...b.slice(58, 61)]).toEqual([0, 0, 255]);
  });
});
