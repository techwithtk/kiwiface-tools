import { it, expect } from 'vitest';
import { NAMED } from '../../engines/color/colors';
import { spaced } from './index';
it('splits every CSS name into words', () => {
  const bad = Object.keys(NAMED).filter((n) => spaced(n).replace(/ /g, '').toLowerCase() !== n || (n.length > 9 && !spaced(n).includes(' ') && !['chartreuse', 'aquamarine', 'turquoise', 'gainsboro', 'goldenrod', 'lavender', 'moccasin'].includes(n)));
  expect(bad).toEqual([]);
  expect(spaced('lightgoldenrodyellow')).toBe('Light Goldenrod Yellow');
});
