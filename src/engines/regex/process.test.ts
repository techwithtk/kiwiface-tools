import { describe, it, expect } from 'vitest';
import { runRegex } from './process';

describe('runRegex', () => {
  it('finds all matches with groups', () => {
    const r = runRegex('(\\w)(\\d)', 'g', 'a1 b2');
    expect(r.matches).toEqual([
      { match: 'a1', index: 0, groups: ['a', '1'] },
      { match: 'b2', index: 3, groups: ['b', '2'] },
    ]);
  });
  it('reports bad patterns', () => {
    expect(runRegex('(', 'g', 'x').error).toBeTruthy();
  });
  it('does not loop on empty matches', () => {
    expect(runRegex('', 'g', 'ab').matches).toHaveLength(3);
  });
});
