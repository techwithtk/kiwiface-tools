/** Pure helpers for speech tools: window planning and subtitle formats. */
export interface Seg { start: number; end: number; text: string }

/**
 * Split audio (16 kHz mono) into windows of at most `max` seconds for Whisper,
 * cutting at the quietest 0.2 s within the last `search` seconds of each window
 * so words are not chopped in half.
 */
export function windows(pcm: Float32Array, rate = 16000, max = 28, search = 5): [number, number][] {
  const out: [number, number][] = [];
  const n = pcm.length, step = Math.round(0.1 * rate), win = Math.round(0.2 * rate);
  let a = 0;
  while (a < n) {
    let b = Math.min(n, a + max * rate);
    if (b < n) {
      let best = b, bestE = Infinity;
      for (let c = b - search * rate; c <= b - win; c += step) {
        let e = 0;
        for (let i = c; i < c + win; i++) e += pcm[i] * pcm[i];
        if (e < bestE) { bestE = e; best = c + win / 2; }
      }
      b = Math.round(best);
    }
    out.push([a, b]);
    a = b;
  }
  return out;
}

const pad = (n: number, w = 2) => String(Math.floor(n)).padStart(w, '0');
export function stamp(sec: number, sep: ',' | '.'): string {
  const ms = Math.round(sec * 1000);
  return `${pad(ms / 3600000)}:${pad((ms / 60000) % 60)}:${pad((ms / 1000) % 60)}${sep}${pad(ms % 1000, 3)}`;
}

/** Break long segments so each subtitle stays readable (about two lines). */
export function cue(segs: Seg[], maxChars = 84): Seg[] {
  const out: Seg[] = [];
  for (const s of segs) {
    const text = s.text.trim();
    if (!text) continue;
    if (text.length <= maxChars) { out.push({ ...s, text }); continue; }
    const words = text.split(/\s+/), parts: string[] = [];
    let cur = '';
    for (const w of words) { if ((cur + ' ' + w).trim().length > maxChars && cur) { parts.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
    if (cur) parts.push(cur);
    const total = parts.reduce((t, p) => t + p.length, 0);
    let t = s.start;
    for (const p of parts) { const d = ((s.end - s.start) * p.length) / total; out.push({ start: t, end: t + d, text: p }); t += d; }
  }
  return out;
}

export function toSrt(segs: Seg[]): string {
  return cue(segs).map((s, i) => `${i + 1}\n${stamp(s.start, ',')} --> ${stamp(s.end, ',')}\n${s.text}\n`).join('\n');
}

export function toVtt(segs: Seg[]): string {
  return `WEBVTT\n\n${cue(segs).map((s) => `${stamp(s.start, '.')} --> ${stamp(s.end, '.')}\n${s.text}\n`).join('\n')}`;
}

/** Plain text with a paragraph break wherever the speaker paused for 1.5 s or more. */
export function toText(segs: Seg[]): string {
  let out = '';
  segs.forEach((s, i) => {
    const t = s.text.trim();
    if (!t) return;
    const gap = i > 0 ? s.start - segs[i - 1].end : 0;
    out += out ? (gap >= 1.5 ? '\n\n' : ' ') + t : t;
  });
  return out;
}

export function toTimestamped(segs: Seg[]): string {
  return segs.filter((s) => s.text.trim()).map((s) => `[${stamp(s.start, '.').slice(0, 8)}] ${s.text.trim()}`).join('\n');
}
