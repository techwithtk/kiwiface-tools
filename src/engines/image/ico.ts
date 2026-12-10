export function buildIco(entries: { size: number; png: Uint8Array }[]): Uint8Array<ArrayBuffer> {
  const headerSize = 6 + entries.length * 16;
  const total = headerSize + entries.reduce((n, e) => n + e.png.length, 0);
  const out = new Uint8Array(total);
  const v = new DataView(out.buffer);
  v.setUint16(2, 1, true);
  v.setUint16(4, entries.length, true);
  let offset = headerSize;
  entries.forEach((e, i) => {
    const d = 6 + i * 16;
    out[d] = e.size >= 256 ? 0 : e.size;
    out[d + 1] = e.size >= 256 ? 0 : e.size;
    v.setUint16(d + 4, 1, true);
    v.setUint16(d + 6, 32, true);
    v.setUint32(d + 8, e.png.length, true);
    v.setUint32(d + 12, offset, true);
    out.set(e.png, offset);
    offset += e.png.length;
  });
  return out;
}
