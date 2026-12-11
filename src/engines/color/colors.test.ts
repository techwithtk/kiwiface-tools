import { describe, it, expect } from 'vitest';
import { NAMED, contrast, describe as words, dominant, formats, nearestName, parseColor, scheme, toHex, wcag } from './colors';

const hex = (s: string, hint?: Parameters<typeof parseColor>[1]) => toHex(parseColor(s, hint));
describe('colors', () => {
  it('has the 139 canonical CSS names', () => expect(Object.keys(NAMED).length).toBe(139));
  it('parses every notation', () => {
    expect(hex('#1E90FF')).toBe('#1e90ff');
    expect(hex('f0a')).toBe('#ff00aa');
    expect(hex('fff', 'hex')).toBe('#ffffff');
    expect(hex('rgb(30, 144, 255)')).toBe('#1e90ff');
    expect(hex('30 144 255')).toBe('#1e90ff');
    expect(hex('hsl(0, 100%, 50%)')).toBe('#ff0000');
    expect(hex('120 100 25', 'hsl')).toBe('#008000');
    expect(hex('hsv(240, 100%, 100%)')).toBe('#0000ff');
    expect(hex('cmyk(0%, 100%, 100%, 0%)')).toBe('#ff0000');
    expect(hex('0 0 0 100', 'cmyk')).toBe('#000000');
    expect(hex('Tomato')).toBe('#ff6347');
    expect(hex('aqua')).toBe('#00ffff');
    expect(hex('light grey')).toBe('#d3d3d3');
    expect(parseColor('rgba(0,0,0,0.5)').a).toBe(0.5);
    expect(() => parseColor('rgb(300, 0, 0)')).toThrow(/0 and 255/);
    expect(() => parseColor('banana')).toThrow();
  });
  it('formats', () => {
    const f = formats(parseColor('#ff6347'));
    expect(f).toMatchObject({ hex: '#FF6347', rgb: 'rgb(255, 99, 71)', hsl: 'hsl(9, 100%, 64%)', cmyk: 'cmyk(0%, 61%, 72%, 0%)', hsv: 'hsv(9, 72%, 100%)' });
  });
  it('round-trips via hsl, hsv and cmyk within rounding', () => {
    for (const h of Object.values(NAMED)) {
      const f = formats(parseColor(`#${h}`));
      for (const k of ['hsl', 'hsv', 'cmyk'] as const) {
        const back = parseColor(f[k]);
        const orig = parseColor(`#${h}`);
        expect(Math.abs(back.r - orig.r) + Math.abs(back.g - orig.g) + Math.abs(back.b - orig.b), `${h} ${k}`).toBeLessThanOrEqual(9);
      }
    }
  });
  it('contrast follows WCAG', () => {
    expect(contrast(parseColor('#000'), parseColor('#fff'))).toBeCloseTo(21, 5);
    expect(contrast(parseColor('#777'), parseColor('#fff'))).toBeCloseTo(4.48, 2);
    expect(wcag(4.5)).toMatchObject({ aaNormal: true, aaaNormal: false });
  });
  it('names, schemes, words, dominant', () => {
    expect(nearestName(parseColor('#ff6348'))).toEqual({ name: 'tomato', exact: false });
    expect(scheme(parseColor('#ff0000'), 'complementary').map(toHex)).toEqual(['#ff0000', '#00ffff']);
    expect(scheme(parseColor('#ff0000'), 'shades')).toHaveLength(10);
    expect(words(parseColor('#ff0000'))).toBe('medium, vivid red');
    const px = new Uint8ClampedArray([255, 0, 0, 255, 255, 0, 0, 255, 0, 0, 255, 255]);
    expect(dominant(px).map(toHex)).toEqual(['#ff0000', '#0000ff']);
  });
});
