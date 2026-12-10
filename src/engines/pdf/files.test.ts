import { describe, it, expect } from 'vitest';
import { unzipSync } from 'fflate';
import { jpegOrientation, stem, zip } from './files';
import { toRanges } from './ranges';

function exifJpeg(orientation: number, le: boolean): Uint8Array {
  const tiff = new DataView(new ArrayBuffer(26));
  tiff.setUint16(0, le ? 0x4949 : 0x4d4d);
  tiff.setUint16(2, 42, le); tiff.setUint32(4, 8, le); tiff.setUint16(8, 1, le);
  tiff.setUint16(10, 0x0112, le); tiff.setUint16(12, 3, le); tiff.setUint32(14, 1, le); tiff.setUint16(18, orientation, le);
  const body = [...new TextEncoder().encode('Exif'), 0, 0, ...new Uint8Array(tiff.buffer)];
  const len = body.length + 2;
  return Uint8Array.from([0xff, 0xd8, 0xff, 0xe1, len >> 8, len & 255, ...body, 0xff, 0xda, 0, 2]);
}

describe('pdf file helpers', () => {
  it('reads EXIF orientation in both byte orders', () => {
    expect(jpegOrientation(exifJpeg(6, false))).toBe(6);
    expect(jpegOrientation(exifJpeg(8, true))).toBe(8);
    expect(jpegOrientation(Uint8Array.from([0xff, 0xd8, 0xff, 0xda, 0, 2]))).toBe(1);
    expect(jpegOrientation(new Uint8Array([1, 2, 3]))).toBe(1);
  });
  it('zips with unique names', () => {
    const a = new Uint8Array([1]) as Uint8Array<ArrayBuffer>;
    const out = unzipSync(zip([{ name: 'p.pdf', bytes: a, type: '' }, { name: 'p.pdf', bytes: a, type: '' }]));
    expect(Object.keys(out)).toEqual(['p.pdf', 'p-2.pdf']);
  });
  it('strips extensions', () => expect(stem('report.final.pdf')).toBe('report.final'));
  it('compacts ranges', () => expect(toRanges([4, 0, 1, 2])).toBe('1-3, 5'));
});
