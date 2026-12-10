import { zipSync } from 'fflate';
import type { Bytes } from './ops';

export interface OutFile { name: string; bytes: Bytes; type: string }

export const readBytes = async (f: Blob): Promise<Bytes> => new Uint8Array(await f.arrayBuffer());
export const stem = (name: string) => name.replace(/\.[^.]+$/, '') || 'document';
export const isPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);

export function zip(files: OutFile[]): Bytes {
  const used = new Map<string, number>();
  const entries: Record<string, Uint8Array> = {};
  for (const f of files) {
    const n = used.get(f.name) ?? 0;
    used.set(f.name, n + 1);
    entries[n ? f.name.replace(/(\.[^.]+)?$/, `-${n + 1}$1`) : f.name] = f.bytes;
  }
  return zipSync(entries, { level: 0 }) as Bytes; // PDFs and images are already compressed
}

/** Read the EXIF orientation (1-8) of a JPEG, or 1 if absent. */
export function jpegOrientation(b: Uint8Array): number {
  try {
    if (b[0] !== 0xff || b[1] !== 0xd8) return 1;
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    let i = 2;
    while (i + 4 < b.length && b[i] === 0xff) {
      const marker = b[i + 1];
      const len = dv.getUint16(i + 2);
      if (marker === 0xda) return 1;
      if (marker === 0xe1 && dv.getUint32(i + 4) === 0x45786966) {
        const t = i + 10;
        const le = dv.getUint16(t) === 0x4949;
        const ifd = t + dv.getUint32(t + 4, le);
        const n = dv.getUint16(ifd, le);
        for (let k = 0; k < n; k++) {
          const e = ifd + 2 + k * 12;
          if (dv.getUint16(e, le) === 0x0112) return dv.getUint16(e + 8, le);
        }
        return 1;
      }
      i += 2 + len;
    }
  } catch { /* malformed: treat as upright */ }
  return 1;
}
