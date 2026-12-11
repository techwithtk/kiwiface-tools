import { describe, it, expect } from 'vitest';
import { windows, stamp, toSrt, toVtt, toText, cue } from './plan';

describe('speech plan', () => {
  it('cuts long audio at the quietest point near the limit', () => {
    const rate = 100, pcm = new Float32Array(70 * rate).fill(0.5);
    pcm.fill(0, 25 * rate, 25 * rate + 30); // a pause at 25 s
    const w = windows(pcm, rate, 28, 5);
    expect(w[0][0]).toBe(0);
    expect(Math.abs(w[0][1] / rate - 25.1)).toBeLessThan(0.3);
    expect(w[w.length - 1][1]).toBe(pcm.length);
    for (const [a, b] of w) expect(b - a).toBeLessThanOrEqual(28 * rate);
  });
  it('formats timestamps', () => {
    expect(stamp(3723.456, ',')).toBe('01:02:03,456');
    expect(stamp(0.5, '.')).toBe('00:00:00.500');
  });
  it('builds SRT and VTT', () => {
    const segs = [{ start: 0, end: 2, text: ' Hello there.' }, { start: 2.5, end: 4, text: 'Bye.' }];
    expect(toSrt(segs)).toBe('1\n00:00:00,000 --> 00:00:02,000\nHello there.\n\n2\n00:00:02,500 --> 00:00:04,000\nBye.\n');
    expect(toVtt(segs).startsWith('WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nHello there.')).toBe(true);
  });
  it('splits long cues and adds paragraphs at pauses', () => {
    const long = cue([{ start: 0, end: 10, text: 'word '.repeat(40) }], 84);
    expect(long.length).toBeGreaterThan(1);
    expect(long[long.length - 1].end).toBeCloseTo(10, 5);
    expect(toText([{ start: 0, end: 1, text: 'One.' }, { start: 1.2, end: 2, text: 'Two.' }, { start: 5, end: 6, text: 'Three.' }])).toBe('One. Two.\n\nThree.');
  });
});
