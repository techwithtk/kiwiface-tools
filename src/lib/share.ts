// Sharing a page: the phone's share sheet where there is one, else copy the link.
export const SHARE_LINE = 'Free, no sign-up, and your files never leave your device.';

export async function sharePage(title: string, url = location.origin + location.pathname): Promise<'shared' | 'copied' | 'failed'> {
  const text = `${title}: ${SHARE_LINE}`;
  if (navigator.share) {
    try { await navigator.share({ title, text, url }); return 'shared'; } catch (e) { if ((e as Error).name === 'AbortError') return 'failed'; }
  }
  try { await navigator.clipboard.writeText(`${text} ${url}`); return 'copied'; } catch { return 'failed'; }
}
