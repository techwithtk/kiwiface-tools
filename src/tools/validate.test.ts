import { describe, it, expect } from 'vitest';
import { validateRegistry, isIndexable, wordCount } from './validate';
import type { ToolDef } from './types';

const base: ToolDef = {
  slug: 'json-formatter', title: 'JSON Formatter', category: 'developer',
  engine: 'text-transform', params: { op: 'json-format' }, summary: 's',
  body: 'word '.repeat(100), faq: [{ q: 'a', a: 'b' }, { q: 'c', a: 'd' }], keywords: [],
};

describe('validateRegistry', () => {
  it('accepts a valid list', () => {
    expect(() => validateRegistry([base])).not.toThrow();
  });
  it('rejects duplicate slugs', () => {
    expect(() => validateRegistry([base, base])).toThrow(/Duplicate tool slug: json-formatter/);
  });
  it('rejects unknown engines', () => {
    expect(() => validateRegistry([{ ...base, engine: 'nope' as never }])).toThrow(/Unknown engine/);
  });
  it('rejects bad slugs', () => {
    expect(() => validateRegistry([{ ...base, slug: 'Bad Slug' }])).toThrow(/Bad slug/);
  });
});

describe('isIndexable', () => {
  it('needs 100 words and 2 faq', () => {
    expect(isIndexable(base)).toBe(true);
    expect(isIndexable({ ...base, body: 'too short' })).toBe(false);
    expect(isIndexable({ ...base, faq: [] })).toBe(false);
  });
  it('counts words', () => {
    expect(wordCount('  a b\n c ')).toBe(3);
  });
});
