function sniff(b: Uint8Array): string {
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b[0] === 0xff && b[1] === 0xd8) return 'image/jpeg';
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return 'image/gif';
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45) return 'image/webp';
  if (b[0] === 0x42 && b[1] === 0x4d) return 'image/bmp';
  if (b[0] === 0x3c) return 'image/svg+xml';
  if (b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) return 'image/avif';
  return 'application/octet-stream';
}

export function parseDataUrl(s: string): { mime: string; bytes: Uint8Array<ArrayBuffer> } {
  const t = s.trim();
  const m = /^data:([^;,]*)(;base64)?,(.*)$/s.exec(t);
  let mime = m?.[1] || '';
  let b64 = m ? m[3] : t;
  if (m && !m[2]) {
    const bytes = new TextEncoder().encode(decodeURIComponent(b64));
    return { mime: mime || 'text/plain', bytes };
  }
  b64 = b64.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  let bin: string;
  try { bin = atob(b64); } catch { throw new Error('This is not valid Base64'); }
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  if (!mime) mime = sniff(bytes);
  return { mime, bytes };
}
