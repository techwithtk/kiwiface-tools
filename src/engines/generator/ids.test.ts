import { describe, it, expect } from 'vitest';
import { ulid, ulidTime, nanoid, generate } from './process';

describe('ulid and nanoid', () => {
  it('encodes the timestamp in the first 10 characters', () => {
    expect(ulid(0).slice(0, 10)).toBe('0000000000');
    expect(ulid(1469918176385).slice(0, 10)).toBe('01ARYZ6S41');
    expect(ulidTime(ulid(1469918176385))).toBe(1469918176385);
    expect(ulid()).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/);
    expect(() => ulid(-1)).toThrow();
  });
  it('sorts by time', () => {
    expect(ulid(1000) < ulid(2000)).toBe(true);
  });
  it('makes URL-safe nano IDs', () => {
    expect(nanoid()).toMatch(/^[A-Za-z0-9_-]{21}$/);
    expect(nanoid(10, 'ab')).toMatch(/^[ab]{10}$/);
    expect(new Set(generate('nanoid', {}, 200)).size).toBe(200);
    expect(generate('ulid', {}, 3)).toHaveLength(3);
  });
});
