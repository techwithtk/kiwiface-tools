import { describe, it, expect } from 'vitest';
import * as d from './dsp';

const pcm = (vals: number[], rate = 10, chs = 1): d.Pcm => ({ rate, ch: Array.from({ length: chs }, () => Float32Array.from(vals)) });

describe('audio dsp', () => {
  it('slices by seconds and reverses', () => {
    const p = pcm([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect([...d.slice(p, 0.2, 0.5).ch[0]]).toEqual([2, 3, 4]);
    expect([...d.reverse(p).ch[0]].slice(0, 3)).toEqual([9, 8, 7]);
  });
  it('normalizes to the target peak and soft-limits gain', () => {
    const n = d.normalize(pcm([0.1, -0.25, 0.2]), 0);
    expect(d.peak(n)).toBeCloseTo(1, 5);
    expect(d.peak(d.gain(pcm([0.8]), 4))).toBeLessThanOrEqual(1);
  });
  it('fades the edges', () => {
    const f = d.fade(pcm(Array(10).fill(1)), 0.5, 0.5).ch[0];
    expect(f[0]).toBe(0);
    expect(f[9]).toBe(0);
    expect(f[5]).toBeGreaterThan(0);
  });
  it('mixes channels and removes the centre', () => {
    const st: d.Pcm = { rate: 10, ch: [Float32Array.from([1, 1]), Float32Array.from([1, -1])] };
    expect([...d.toMono(st).ch[0]]).toEqual([1, 0]);
    expect([...d.removeCenter(st).ch[0]]).toEqual([0, 1]);
    expect(d.toStereo(pcm([1])).ch.length).toBe(2);
    expect(() => d.removeCenter(pcm([1]))).toThrow();
  });
  it('concats, loops and splits', () => {
    const p = pcm([1, 2, 3]);
    expect(d.frames(d.loop(p, 3))).toBe(9);
    const parts = d.split(pcm(Array(25).fill(0)), 1);
    expect(parts.map(d.frames)).toEqual([10, 10, 5]);
  });
  it('trims silence and shortens gaps', () => {
    const p = pcm([0, 0, 0, 0.5, 0.5, 0, 0, 0, 0, 0.5, 0, 0], 10);
    expect(d.soundBounds(p)).toEqual([0.3, 1.0]);
    expect(d.frames(d.trimSilence(p, -45, 0))).toBe(7);
    expect(d.frames(d.shortenGaps(p, -45, 0.1))).toBe(6);
  });
  it('generates tones and noise in range', () => {
    const t = d.tone(440, 0.1, 'sine', 8000);
    expect(d.frames(t)).toBe(800);
    expect(d.peak(t)).toBeLessThanOrEqual(0.5);
    for (const k of ['white', 'pink', 'brown'] as const) expect(d.peak(d.noise(k, 0.5, 8000))).toBeLessThan(1);
  });
  it('writes a valid WAV header', () => {
    const w = d.encodeWav(pcm([0, 0.5, -0.5], 8000, 2));
    expect(String.fromCharCode(...w.slice(0, 4))).toBe('RIFF');
    expect(w.length).toBe(44 + 3 * 2 * 2);
    expect(new DataView(w.buffer).getUint32(24, true)).toBe(8000);
  });
  it('parses and formats times', () => {
    expect(d.parseTime('1:05.5')).toBe(65.5);
    expect(d.parseTime('abc')).toBeNaN();
    expect(d.formatTime(65.5)).toBe('1:05.5');
  });
});
