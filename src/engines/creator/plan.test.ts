import { describe, expect, it } from 'vitest';
import { captionAt, captionsToText, checkTags, chunkCaptions, detectNiches, fit, frameSize, hashtags, keywords, place, tag, textToCaptions, wrap } from './plan';

const measure = (t: string, size: number) => t.length * size * 0.5;

describe('text fitting', () => {
  it('wraps words into lines that fit', () => {
    expect(wrap(measure, 'one two three four', 10, 50)).toEqual(['one two', 'three four']);
    expect(wrap(measure, 'a\nb', 10, 500)).toEqual(['a', 'b']);
  });
  it('finds the biggest size that fits the box', () => {
    const r = fit(measure, 'WHEN THE CODE WORKS', 400, 200, 200);
    expect(r.size).toBeLessThanOrEqual(200);
    expect(Math.max(...r.lines.map((l) => measure(l, r.size)))).toBeLessThanOrEqual(400);
    expect(r.lines.length * r.size * 1.1).toBeLessThanOrEqual(200);
  });
});

describe('frames', () => {
  it('places pictures', () => {
    expect(place(1920, 1080, 1080, 1920, 'contain')).toEqual({ x: 0, y: 656.25, w: 1080, h: 607.5 });
    expect(place(1920, 1080, 1080, 1920, 'cover').h).toBe(1920);
  });
  it('makes even sizes', () => {
    expect(frameSize('9:16')).toEqual({ width: 1080, height: 1920 });
    expect(frameSize('4:5', 1350)).toEqual({ width: 1080, height: 1350 });
    expect(frameSize('16:9')).toEqual({ width: 1920, height: 1080 });
  });
});

describe('captions', () => {
  const segs = [{ start: 0, end: 3, text: 'this is a short test of captions' }, { start: 4, end: 5, text: 'bye' }];
  it('chunks segments into short timed captions', () => {
    const c = chunkCaptions(segs, 3);
    expect(c.map((x) => x.text)).toEqual(['this is a', 'short test of', 'captions', 'bye']);
    expect(c[0].start).toBe(0);
    expect(c[2].end).toBe(3);
    for (let i = 1; i < 3; i++) expect(c[i].start).toBeCloseTo(c[i - 1].end);
  });
  it('finds the caption at a time', () => {
    const c = chunkCaptions(segs, 3);
    expect(captionAt(c, 0.1)?.text).toBe('this is a');
    expect(captionAt(c, 3.5)).toBeUndefined();
    expect(captionAt(c, 4.5)?.text).toBe('bye');
  });
  it('round-trips through editable text', () => {
    const c = chunkCaptions(segs, 3);
    const back = textToCaptions(captionsToText(c));
    expect(back.map((x) => x.text)).toEqual(c.map((x) => x.text));
    expect(back[3].start).toBeCloseTo(4);
    expect(textToCaptions('junk\n1:02.5 - 1:04.0 | hello')).toEqual([{ start: 62.5, end: 64, text: 'hello' }]);
  });
});

describe('hashtags', () => {
  it('extracts keywords and phrases', () => {
    const k = keywords('My morning routine: coffee, gym and a morning walk with my dog');
    expect(k[0]).toBe('morning');
    expect(k).toContain('morningroutine');
    expect(k).not.toContain('with');
  });
  it('detects niches and builds tags', () => {
    expect(detectNiches('leg day at the gym, new workout')[0]).toBe('fitness');
    const t = hashtags('leg day at the gym, new workout', ['fitness'], 10);
    expect(t).toHaveLength(10);
    expect(new Set(t).size).toBe(10);
    expect(t).toContain('#gym');
    expect(t[0]).toBe('#legday');
    expect(hashtags('gym, new squat', [], 5)).not.toContain('#gymnew');
    expect(tag('Café Life!')).toBe('#cafelife');
  });
  it('checks tags in a caption', () => {
    const r = checkTags('Hi #Gym #gym #fit-life #2024 #ok');
    expect(r.unique).toBe(4);
    expect(r.repeats).toEqual(['#gym']);
    expect(r.broken).toEqual(['#fit-life', '#2024']);
  });
});
