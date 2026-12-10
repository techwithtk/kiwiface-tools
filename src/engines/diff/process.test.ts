import { describe, it, expect } from 'vitest';
import { diffLines } from './process';

describe('diffLines', () => {
  it('marks added and removed lines', () => {
    expect(diffLines('a\nb\nc', 'a\nc\nd')).toEqual([
      { type: 'same', line: 'a' },
      { type: 'del', line: 'b' },
      { type: 'same', line: 'c' },
      { type: 'add', line: 'd' },
    ]);
  });
});
