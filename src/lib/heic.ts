// iPhone photos (HEIC/HEIF) become full-quality JPGs on the device, so every image tool can open them.
// The decoder (libheif via heic-to, LGPL-3.0) loads only when a HEIC file is picked.

export const isHeicFile = (f: File) => /\.(heic|heif)$/i.test(f.name) || /image\/hei[cf]/i.test(f.type);

/** Registry accept lists use "image/" to mean any image; file inputs need "image/*". */
export const normAccept = (accept?: string) => accept?.split(',').map((a) => a.trim()).map((a) => (/^[a-z]+\/$/i.test(a) ? `${a}*` : a)).join(',');

/** Adds HEIC to a file input's accept list when it takes images. */
export const withHeic = (raw?: string) => {
  const accept = normAccept(raw);
  return accept && /image|\.jpe?g|\.png/i.test(accept) && !/heic/i.test(accept) ? `${accept},.heic,.heif,image/heic,image/heif` : accept;
};

export async function heicToJpeg(f: File, quality = 0.95): Promise<File> {
  const { heicTo } = await import('heic-to');
  const blob = await heicTo({ blob: f, type: 'image/jpeg', quality });
  return new File([blob], f.name.replace(/\.(heic|heif)$/i, '') + '.jpg', { type: 'image/jpeg', lastModified: f.lastModified });
}

/** Converts any HEIC files in the list; other files pass through unchanged. */
export async function prepareFiles(files: File[], accept?: string): Promise<File[]> {
  if (!files.some(isHeicFile) || !withHeic(accept)?.includes('heic')) return files;
  return Promise.all(files.map((f) => (isHeicFile(f) ? heicToJpeg(f) : f)));
}

/** Image and other files on the clipboard from a paste event. */
export function pastedFiles(e: ClipboardEvent): File[] {
  const items = [...(e.clipboardData?.items ?? [])];
  return items.filter((i) => i.kind === 'file').map((i) => i.getAsFile()).filter((f): f is File => !!f)
    .map((f, i) => (f.name && f.name !== 'image.png' ? f : new File([f], `pasted-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}${i ? `-${i}` : ''}.${(f.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}`, { type: f.type })));
}
