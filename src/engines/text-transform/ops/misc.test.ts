import { describe, it, expect } from 'vitest';
import { miscOps as m } from './misc';

describe('misc ops', () => {
  it('decodes JWT', () => {
    const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMiLCJleHAiOjE3MDAwMDAwMDB9.sig';
    const out = m['jwt-decode'](jwt, {}) as string;
    expect(out).toContain('"alg": "HS256"');
    expect(out).toContain('"sub": "123"');
    expect(out).toContain('Expires (UTC): 2023-11-14T22:13:20.000Z');
    expect(() => m['jwt-decode']('nope', {})).toThrow(/JWT/);
  });
  it('converts timestamps', () => {
    expect(m['timestamp-to-date']('0', {})).toContain('UTC: 1970-01-01T00:00:00.000Z');
    expect(m['timestamp-to-date']('1700000000000', {})).toContain('2023-11-14T22:13:20.000Z');
    expect(m['date-to-timestamp']('1970-01-01T00:00:10Z', {})).toBe('Seconds: 10\nMilliseconds: 10000');
  });
  it('converts bases including big numbers', () => {
    expect(m['base-convert']('255', { from: 10, to: 16 })).toBe('ff');
    expect(m['base-convert']('0b1010', { from: 2, to: 10 })).toBe('10');
    expect(m['base-convert']('ffffffffffffffffff', { from: 16, to: 10 })).toBe('4722366482869645213695');
    expect(() => m['base-convert']('12', { from: 2, to: 10 })).toThrow(/Not a valid base-2/);
  });
  it('slugifies and escapes', () => {
    expect(m.slugify('Héllo, Wörld!', {})).toBe('hello-world');
    expect(m['json-escape']('a "b"\n', {})).toBe('a \\"b\\"\\n');
    expect(m['json-unescape']('a \\"b\\"\\n', {})).toBe('a "b"\n');
  });
});
