import { describe, it, expect } from 'vitest';
import { textOps as t, textStats, toFont } from './text';

const o = {};
describe('text ops', () => {
  it('counts', () => {
    expect(textStats('Hello world. It’s me!\n\nNew para.')).toMatchObject({ words: 6, sentences: 3, paragraphs: 2 });
    expect(t['word-count']('one two three', o)).toContain('Words: 3');
    expect(t['char-count']('ab c', o)).toContain('Characters: 4');
    expect(t['word-frequency']('a b a', o)).toContain('a\t2\t66.7%');
  });
  it('lines', () => {
    expect(t['dedupe-lines']('a\nb\na', o)).toBe('a\nb');
    expect(t['dedupe-lines']('a\nA ', { ignoreCase: true })).toBe('a');
    expect(t['sort-lines']('b\na10\na2', { order: 'az' })).toBe('a2\na10\nb');
    expect(t['sort-lines']('x 10\ny 2', { order: 'num' })).toBe('y 2\nx 10');
    expect(t['sort-lines']('a\nb\nc', { order: 'reverse' })).toBe('c\nb\na');
    expect((t['sort-lines']('a\nb\nc', { order: 'shuffle' }) as string).split('\n').sort()).toEqual(['a', 'b', 'c']);
    expect(t['remove-empty-lines']('a\n\n \nb', o)).toBe('a\nb');
    expect(t['collapse-spaces']('a   b\t c ', o)).toBe('a b c');
    expect(t['remove-line-breaks']('a\nb\n\nc', o)).toBe('a b c');
    expect(t['remove-line-breaks']('a\nb\n\nc', { keepParagraphs: true })).toBe('a b\n\nc');
    expect(t['add-line-numbers']('a\nb', o)).toBe('1. a\n2. b');
  });
  it('reverses and flips', () => {
    expect(t['reverse-text']('abc 👍🏽', o)).toBe('👍🏽 cba');
    expect(t['reverse-words']('one two three', o)).toBe('three two one');
    expect(t['upside-down']('hello', o)).toBe('ollǝɥ');
  });
  it('encodes', () => {
    expect(t['text-to-binary']('Hi', o)).toBe('01001000 01101001');
    expect(t['binary-to-text']('01001000 01101001', o)).toBe('Hi');
    expect(t['text-to-hex']('é', o)).toBe('c3 a9');
    expect(t['hex-to-text']('0x48 0x69', o)).toBe('Hi');
    expect(t['ascii-to-text'](t['text-to-ascii']('Hi 😀', o) as string, o)).toBe('Hi 😀');
    expect(t['morse-encode']('SOS hi', o)).toBe('... --- ... / .... ..');
    expect(t['morse-decode']('... --- ... / .... ..', o)).toBe('SOS HI');
    expect(t.rot13('Hello', o)).toBe('Uryyb');
    expect(t.caesar('xyz', { shift: 3 })).toBe('abc');
    expect(t.caesar('abc', { shift: -3 })).toBe('xyz');
    expect(t.nato('Hi 2', o)).toBe('Hotel India / Two');
  });
  it('cleans and extracts', () => {
    expect(t['remove-accents']('Crème brûlée', o)).toBe('Creme brulee');
    expect(t['strip-html']('<p>a &amp; b</p><script>x()</script>', o)).toBe('a & b');
    expect(t['extract-emails']('mail a@b.co and a@b.co, c.d@e.org', o)).toBe('a@b.co\nc.d@e.org');
    expect(t['extract-urls']('see https://x.com/a, and http://y.org.', o)).toBe('https://x.com/a\nhttp://y.org');
    expect(t['remove-emoji']('hi 👋🏽 there 👨‍👩‍👧!', o)).toBe('hi  there !');
    expect(t['alternating-case']('hello', o)).toBe('hElLo');
    expect(t['inverse-case']('Hello', o)).toBe('hELLO');
  });
  it('fonts', () => {
    expect(toFont('Ab1', 'bold')).toBe('𝐀𝐛𝟏');
    expect(toFont('he', 'italic')).toBe('ℎ𝑒');
    expect(toFont('Hello', 'script')).toBe('ℋℯ𝓁𝓁ℴ');
    expect(toFont('ab', 'small-caps')).toBe('ᴀʙ');
    expect(toFont('A0', 'circled')).toBe('Ⓐ⓪');
    expect(toFont('a b', 'fullwidth')).toBe('ａ　ｂ');
  });
});
