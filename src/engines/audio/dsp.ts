/**
 * Pure audio maths on planar PCM. No browser APIs, so every function here is
 * unit tested. A Pcm holds one Float32Array per channel, samples in [-1, 1].
 */
export interface Pcm { rate: number; ch: Float32Array[] }

export const frames = (p: Pcm) => p.ch[0]?.length ?? 0;
export const duration = (p: Pcm) => frames(p) / p.rate;
const map = (p: Pcm, f: (c: Float32Array, i: number) => Float32Array): Pcm => ({ rate: p.rate, ch: p.ch.map(f) });

export function slice(p: Pcm, start: number, end: number): Pcm {
  const a = Math.max(0, Math.round(start * p.rate));
  const b = Math.min(frames(p), Math.round(end * p.rate));
  return map(p, (c) => c.slice(a, Math.max(a, b)));
}

export function reverse(p: Pcm): Pcm {
  return map(p, (c) => c.slice().reverse());
}

export const dbToGain = (db: number) => 10 ** (db / 20);

export function peak(p: Pcm): number {
  let m = 0;
  for (const c of p.ch) for (let i = 0; i < c.length; i++) { const v = Math.abs(c[i]); if (v > m) m = v; }
  return m;
}

/** Multiply by a gain, then soft-limit so boosted audio never hard-clips. */
export function gain(p: Pcm, g: number): Pcm {
  return map(p, (c) => {
    const o = new Float32Array(c.length);
    for (let i = 0; i < c.length; i++) { const v = c[i] * g; o[i] = Math.abs(v) <= 0.9 ? v : Math.sign(v) * (0.9 + 0.1 * Math.tanh((Math.abs(v) - 0.9) / 0.1)); }
    return o;
  });
}

/** Scale so the loudest sample reaches the target peak (in dBFS, e.g. -1). */
export function normalize(p: Pcm, targetDb = -1): Pcm {
  const pk = peak(p);
  if (pk === 0) return p;
  const g = dbToGain(targetDb) / pk;
  return map(p, (c) => c.map((v) => v * g));
}

export function fade(p: Pcm, inSec: number, outSec: number): Pcm {
  const n = frames(p);
  const fi = Math.min(n, Math.round(inSec * p.rate));
  const fo = Math.min(n, Math.round(outSec * p.rate));
  return map(p, (c) => {
    const o = c.slice();
    for (let i = 0; i < fi; i++) o[i] *= i / fi;
    for (let i = 0; i < fo; i++) o[n - 1 - i] *= i / fo;
    return o;
  });
}

export function toMono(p: Pcm): Pcm {
  if (p.ch.length === 1) return p;
  const n = frames(p), o = new Float32Array(n);
  for (const c of p.ch) for (let i = 0; i < n; i++) o[i] += c[i] / p.ch.length;
  return { rate: p.rate, ch: [o] };
}

export function toStereo(p: Pcm): Pcm {
  if (p.ch.length >= 2) return { rate: p.rate, ch: p.ch.slice(0, 2) };
  return { rate: p.rate, ch: [p.ch[0], p.ch[0].slice()] };
}

/** Remove what is identical in both channels (usually the lead vocal). */
export function removeCenter(p: Pcm): Pcm {
  if (p.ch.length < 2) throw new Error('Vocal removal needs a stereo recording. This file has one channel.');
  const [l, r] = p.ch, n = l.length, o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = (l[i] - r[i]) / 2;
  return { rate: p.rate, ch: [o, o.slice()] };
}

/** "8D" effect: slowly pan the sound around the head. */
export function pan8d(p: Pcm, cycleSec = 8): Pcm {
  const m = toMono(p).ch[0], n = m.length, l = new Float32Array(n), r = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = (Math.sin((2 * Math.PI * i) / (cycleSec * p.rate)) + 1) * (Math.PI / 4);
    l[i] = m[i] * Math.cos(a) * 1.2; r[i] = m[i] * Math.sin(a) * 1.2;
  }
  return { rate: p.rate, ch: [l, r] };
}

export function echo(p: Pcm, delaySec = 0.3, feedback = 0.4, repeats = 4): Pcm {
  const d = Math.round(delaySec * p.rate), tail = d * repeats;
  return map(p, (c) => {
    const o = new Float32Array(c.length + tail);
    o.set(c);
    for (let k = 1; k <= repeats; k++) { const g = feedback ** k; for (let i = 0; i < c.length; i++) o[i + d * k] += c[i] * g; }
    return o;
  });
}

/**
 * Change pitch without changing length (granular overlap-add). ratio 2 is an
 * octave up, 0.5 an octave down. Good for voice effects, not for music mastering.
 */
export function pitchShift(p: Pcm, ratio: number): Pcm {
  if (ratio === 1) return p;
  const N = 1 << Math.round(Math.log2(p.rate * 0.04)), hop = N / 4;
  const win = new Float32Array(N).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
  return map(p, (c) => {
    const out = new Float32Array(c.length), norm = new Float32Array(c.length);
    for (let t = 0; t < c.length; t += hop) {
      // Read each grain faster or slower around its own centre, so it stays in place in time.
      const centre = t + N / 2;
      for (let i = 0; i < N && t + i < c.length; i++) {
        const pos = centre + (i - N / 2) * ratio;
        const k = Math.floor(pos), f = pos - k;
        const v = k >= 0 && k + 1 < c.length ? c[k] * (1 - f) + c[k + 1] * f : 0;
        out[t + i] += v * win[i]; norm[t + i] += win[i];
      }
    }
    for (let i = 0; i < out.length; i++) if (norm[i] > 1e-3) out[i] /= norm[i];
    return out;
  });
}

/** Multiply by a sine: at 30 to 60 Hz it sounds like a robot, higher like a sci-fi alien. */
export function ringMod(p: Pcm, freq: number, mix = 1): Pcm {
  const w = (2 * Math.PI * freq) / p.rate;
  return map(p, (c) => c.map((v, i) => v * (1 - mix) + v * Math.sin(w * i) * mix));
}

/** Soft clipping for a gritty, distorted sound. */
export function drive(p: Pcm, amount = 4): Pcm {
  const k = Math.tanh(amount);
  return map(p, (c) => c.map((v) => Math.tanh(v * amount) / k));
}

export function concat(list: Pcm[]): Pcm {
  if (!list.length) throw new Error('Add at least one file.');
  const rate = list[0].rate, chs = Math.max(...list.map((p) => p.ch.length));
  for (const p of list) if (p.rate !== rate) throw new Error('All parts must share a sample rate.');
  const total = list.reduce((t, p) => t + frames(p), 0);
  const out = Array.from({ length: chs }, () => new Float32Array(total));
  let at = 0;
  for (const p of list) { for (let c = 0; c < chs; c++) out[c].set(p.ch[Math.min(c, p.ch.length - 1)], at); at += frames(p); }
  return { rate, ch: out };
}

export function loop(p: Pcm, times: number): Pcm {
  return concat(Array.from({ length: Math.max(1, Math.floor(times)) }, () => p));
}

/** Split into pieces of `every` seconds; the last piece holds the remainder. */
export function split(p: Pcm, every: number): Pcm[] {
  if (!(every > 0)) throw new Error('Enter a piece length above zero.');
  const out: Pcm[] = [];
  for (let t = 0; t < duration(p) - 1e-9; t += every) out.push(slice(p, t, t + every));
  return out;
}

/** Find where sound starts and ends, ignoring anything quieter than the threshold. */
export function soundBounds(p: Pcm, thresholdDb = -45): [number, number] {
  const th = dbToGain(thresholdDb), n = frames(p);
  const loud = (i: number) => p.ch.some((c) => Math.abs(c[i]) > th);
  let a = 0, b = n - 1;
  while (a < n && !loud(a)) a++;
  while (b > a && !loud(b)) b--;
  return a >= n ? [0, 0] : [a / p.rate, (b + 1) / p.rate];
}

/** Trim silence at both ends, keeping a short pad so words are not clipped. */
export function trimSilence(p: Pcm, thresholdDb = -45, pad = 0.05): Pcm {
  const [a, b] = soundBounds(p, thresholdDb);
  if (a === b) throw new Error('The whole file is silent at this threshold.');
  return slice(p, Math.max(0, a - pad), Math.min(duration(p), b + pad));
}

/** Shorten every quiet gap longer than `maxGap` seconds down to `maxGap`. */
export function shortenGaps(p: Pcm, thresholdDb = -45, maxGap = 0.5): Pcm {
  const th = dbToGain(thresholdDb), n = frames(p), keep = Math.round(maxGap * p.rate);
  const idx: number[] = [];
  let quiet = 0;
  for (let i = 0; i < n; i++) {
    const loud = p.ch.some((c) => Math.abs(c[i]) > th);
    quiet = loud ? 0 : quiet + 1;
    if (quiet <= keep) idx.push(i);
  }
  return map(p, (c) => Float32Array.from(idx, (i) => c[i]));
}

export type Wave = 'sine' | 'square' | 'sawtooth' | 'triangle';
export type Noise = 'white' | 'pink' | 'brown';

export function tone(freq: number, seconds: number, wave: Wave = 'sine', rate = 48000, amp = 0.5): Pcm {
  const n = Math.round(seconds * rate), o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const ph = ((freq * i) / rate) % 1;
    o[i] = amp * (wave === 'sine' ? Math.sin(2 * Math.PI * ph) : wave === 'square' ? (ph < 0.5 ? 1 : -1) : wave === 'sawtooth' ? 2 * ph - 1 : 1 - 4 * Math.abs(ph - 0.5));
  }
  return fade({ rate, ch: [o] }, 0.01, 0.01);
}

export function noise(kind: Noise, seconds: number, rate = 48000, seed = 1): Pcm {
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 31 - 1; };
  const n = Math.round(seconds * rate), o = new Float32Array(n);
  let b0 = 0, b1 = 0, b2 = 0, last = 0;
  for (let i = 0; i < n; i++) {
    const w = rnd();
    if (kind === 'white') o[i] = w * 0.5;
    else if (kind === 'pink') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; o[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11; }
    else { last = (last + 0.02 * w) / 1.02; o[i] = last * 3.5; }
  }
  return fade({ rate, ch: [o] }, 0.05, 0.05);
}

/** 16-bit PCM WAV file bytes. */
export function encodeWav(p: Pcm): Uint8Array<ArrayBuffer> {
  const n = frames(p), c = p.ch.length, bytes = 44 + n * c * 2;
  const buf = new ArrayBuffer(bytes), v = new DataView(buf);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, bytes - 8, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, c, true); v.setUint32(24, p.rate, true);
  v.setUint32(28, p.rate * c * 2, true); v.setUint16(32, c * 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, n * c * 2, true);
  let o = 44;
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) { const s = Math.max(-1, Math.min(1, p.ch[k][i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
  return new Uint8Array(buf);
}

/** Min/max per column, for drawing a waveform. */
export function envelope(p: Pcm, columns: number): [number, number][] {
  const m = toMono(p).ch[0], step = Math.max(1, Math.floor(m.length / columns)), out: [number, number][] = [];
  for (let x = 0; x < columns; x++) {
    let lo = 0, hi = 0;
    for (let i = x * step, e = Math.min(m.length, i + step); i < e; i++) { if (m[i] < lo) lo = m[i]; if (m[i] > hi) hi = m[i]; }
    out.push([lo, hi]);
  }
  return out;
}

export function parseTime(s: string): number {
  const t = s.trim();
  if (!t) return NaN;
  const parts = t.split(':').map(Number);
  if (parts.some((x) => !Number.isFinite(x) || x < 0)) return NaN;
  return parts.reduce((a, x) => a * 60 + x, 0);
}

export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60), s = sec - m * 60;
  return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`;
}
