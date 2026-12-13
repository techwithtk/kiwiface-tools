import { describe, it, expect } from 'vitest';
import { textExtraOps as o, sentences, syllables, readability, duration, zalgo, titleCase, wrap, justify } from './textextra';
import { dataOps } from './data';
import { encodeOps } from './encode';
import { caseOps } from './case';
import { miscOps } from './misc';
import { textOps } from './text';
import { codeOps } from './code';
import { devtoolOps } from './devtools';
import { devExtraOps } from './devextra';

const run = (op: string, s: string, opts: Record<string, unknown> = {}) => o[op](s, opts) as string;

describe('text extra ops', () => {
  it('does not override existing op names', () => {
    const old = new Set(Object.keys({ ...dataOps, ...encodeOps, ...caseOps, ...miscOps, ...textOps, ...codeOps, ...devtoolOps }));
    for (const k of [...Object.keys(o), ...Object.keys(devExtraOps)]) expect(old.has(k), k).toBe(false);
    for (const k of Object.keys(o)) expect(k in devExtraOps, k).toBe(false);
  });
  it('handles empty input without throwing', () => {
    for (const [k, f] of Object.entries(o)) expect(typeof f('', {}), k).toBe('string');
  });
  it('reading time and durations', () => {
    expect(duration(30)).toBe('30 sec');
    expect(duration(150)).toBe('2 min 30 sec');
    expect(duration(3600)).toBe('1 hr');
    const r = run('reading-time', Array(476).fill('word').join(' '));
    expect(r).toContain('Words: 476');
    expect(r).toContain('Average reading time (238 wpm): 2 min');
    expect(run('reading-time', '')).toBe('No words found.');
  });
  it('sentences', () => {
    expect(sentences('Hello there. How are you? Fine!')).toEqual(['Hello there.', 'How are you?', 'Fine!']);
    expect(sentences('No end punctuation')).toEqual(['No end punctuation']);
    expect(sentences('"Stop!" she said. Okay.')).toHaveLength(3);
    expect(run('sentence-count', 'One. Two words. Three more words.')).toMatch(/Sentences: 3/);
  });
  it('syllables and readability', () => {
    expect(syllables('cat')).toBe(1);
    expect(syllables('table')).toBe(2);
    expect(syllables('readability')).toBe(5);
    expect(syllables('beautiful')).toBe(3);
    const r = readability('The cat sat on the mat. The dog ran.');
    expect(r.words).toBe(9);
    expect(r.sentences).toBe(2);
    expect(r.ease).toBeGreaterThan(90);
    expect(run('readability', 'The cat sat on the mat.')).toMatch(/^Flesch Reading Ease: [\d.]+ — Very easy/);
    expect(run('syllable-count', 'banana cat')).toContain('Total syllables: 4 in 2 words');
  });
  it('keyword density', () => {
    const r = run('keyword-density', 'Green tea is good. Green tea is cheap. I like green tea.');
    expect(r).toContain('green\t3\t');
    expect(r).toContain('green tea\t3\t');
    expect(r).not.toMatch(/^is\t/m);
  });
  it('vowels and consonants', () => {
    const r = run('vowel-consonant-count', 'Hello, Wörld 42');
    expect(r).toContain('Vowels (a e i o u): 3');
    expect(r).toContain('Consonants: 7');
    expect(r).toContain('Digits: 2');
  });
  it('palindrome and anagram', () => {
    expect(run('palindrome', 'A man, a plan, a canal: Panama\nhello')).toBe('✓ Palindrome: A man, a plan, a canal: Panama\n✗ Not a palindrome: hello');
    expect(run('anagram', 'Listen\nSilent\nEnlists')).toBe('✓ "Silent" is an anagram of "Listen"\n✗ "Enlists" is not an anagram of "Listen" (extra: s)');
    expect(run('anagram', 'one line')).toMatch(/at least two lines/);
  });
  it('pig latin', () => {
    expect(run('pig-latin', 'Hello world, I am happy!')).toBe('Ellohay orldway, Iway amway appyhay!');
    expect(run('pig-latin', 'string queen rhythm')).toBe('ingstray eenquay ythmrhay');
  });
  it('zalgo keeps the base letters', () => {
    const z = zalgo('Hi 5', 3, () => 0.5);
    expect(z.normalize('NFD').replace(/\p{M}/gu, '')).toBe('Hi 5');
    expect(z.length).toBeGreaterThan(4);
  });
  it('dedupe words and count lines', () => {
    expect(run('dedupe-words', 'the cat and The dog and a cat')).toBe('the cat and dog a');
    expect(run('count-duplicate-lines', 'b\na\nb\n\nb\na\nc')).toBe('3\tb\n2\ta\n1\tc');
  });
  it('extracts hashtags, mentions and phones', () => {
    expect(run('extract-hashtags', 'Love #SummerVibes and #café, not #1 or a&#39; or url.com/#top. #SummerVibes again')).toBe('#SummerVibes\n#café');
    expect(run('extract-mentions', 'Hi @alice and @bob_99. Mail me at me@example.com')).toBe('@alice\n@bob_99');
    expect(run('extract-phones', 'Call +1 (555) 123-4567 or 020 7946 0958. Order 12345. Date 2024-01-05.')).toBe('+1 (555) 123-4567\n020 7946 0958');
  });
  it('wraps and justifies', () => {
    expect(wrap('aaa bbb ccc ddd', 7)).toBe('aaa bbb\nccc ddd');
    expect(wrap('abcdefghij', 4)).toBe('abcd\nefgh\nij');
    expect(wrap('  indented text here', 10)).toBe('  indented\n  text\n  here');
    expect(justify('aa b cc dd eee', 8)).toBe('aa  b cc\ndd eee');
    for (const l of justify('The quick brown fox jumps over the lazy dog again and again', 20).split('\n').slice(0, -1)) expect(l.length).toBe(20);
  });
  it('converts quotes', () => {
    expect(run('smart-to-straight-quotes', '“It’s ‘fine’,” she said.')).toBe('"It\'s \'fine\'," she said.');
    expect(run('straight-to-smart-quotes', '"It\'s \'fine\'," she said in the \'90s.')).toBe('“It’s ‘fine’,” she said in the ’90s.');
  });
  it('tabs and spaces', () => {
    expect(run('tabs-to-spaces', '\tx\nab\ty')).toBe('    x\nab  y');
    expect(run('spaces-to-tabs', '        x = 1\n      y\n\tz')).toBe('\t\tx = 1\n\t  y\n\tz');
  });
  it('removes invisible characters but keeps emoji sequences', () => {
    expect(run('remove-invisible', 'a​b﻿c d­e')).toBe('abc de');
    expect(run('remove-invisible', '👨‍👩‍👧')).toBe('👨‍👩‍👧');
  });
  it('text to emoji', () => {
    expect(run('text-to-emoji', 'I love pizza and dogs')).toBe('I love ❤️ pizza 🍕 and dogs 🐶');
  });
  it('title case styles', () => {
    expect(titleCase('the role of social media in a time of crisis', 'apa')).toBe('The Role of Social Media in a Time of Crisis');
    expect(titleCase('a guide to life: what it is about', 'apa')).toBe('A Guide to Life: What It Is About');
    expect(titleCase('the man who walked through the door', 'chicago')).toBe('The Man Who Walked through the Door');
    expect(titleCase('what are you looking for', 'chicago')).toBe('What Are You Looking For');
    expect(titleCase('using iPhone and NASA data', 'apa')).toBe('Using iPhone and NASA Data');
    expect(titleCase('self-report of well-being', 'apa')).toBe('Self-Report of Well-Being');
  });
  it('decodes NATO', () => {
    expect(run('nato-decode', 'Hotel Echo Lima Lima Oscar / Two Niner')).toBe('HELLO 29');
    expect(run('nato-decode', 'Alpha Banana')).toBe('A[Banana]');
  });
  it('line helpers', () => {
    expect(run('instagram-line-breaks', 'Line one  \n\nLine two')).toBe('Line one\n⠀\nLine two');
    expect(run('lines-to-list', 'apple\n banana \n\ncherry')).toBe('apple, banana, cherry');
    expect(run('list-to-lines', 'apple, banana;cherry,,')).toBe('apple\nbanana\ncherry');
    expect(run('remove-special-characters', 'Héllo™ wörld! #1 $5 @me')).toBe('Héllo wörld! 1 5 me');
    expect(run('remove-urls', 'See https://example.com/a?b=1 and www.test.org now')).toBe('See and now');
    expect(run('remove-line-numbers', '1. first\n2) second\n10\tthird\nno number')).toBe('first\nsecond\nthird\nno number');
  });
});
