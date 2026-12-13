import { expect, it } from 'vitest';
import { reorder } from './dragsort';
it('reorders', () => {
  expect(reorder(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
  expect(reorder(['a', 'b', 'c', 'd'], 3, 0)).toEqual(['d', 'a', 'b', 'c']);
  expect(reorder(['a', 'b'], 1, 1)).toEqual(['a', 'b']);
});
