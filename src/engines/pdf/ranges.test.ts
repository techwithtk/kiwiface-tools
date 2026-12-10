import { describe, it, expect } from 'vitest';
import { parseRanges, parseGroups, chunks, complement } from './ranges';

describe('page ranges', () => {
  it('parses singles and ranges', () => expect(parseRanges('1-3, 5', 6)).toEqual([0, 1, 2, 4]));
  it('supports open ends', () => expect(parseRanges('4-', 5)).toEqual([3, 4]));
  it('supports reverse ranges', () => expect(parseRanges('3-1', 3)).toEqual([2, 1, 0]));
  it('de-duplicates', () => expect(parseRanges('1,1,2', 3)).toEqual([0, 1]));
  it('rejects out of range', () => expect(() => parseRanges('9', 3)).toThrow(/has 3 pages/));
  it('rejects junk', () => expect(() => parseRanges('a', 3)).toThrow(/not a page/));
  it('groups', () => expect(parseGroups('1-2, 3', 3)).toEqual([[0, 1], [2]]));
  it('chunks', () => expect(chunks(5, 2)).toEqual([[0, 1], [2, 3], [4]]));
  it('complement', () => expect(complement([0, 2], 4)).toEqual([1, 3]));
});
