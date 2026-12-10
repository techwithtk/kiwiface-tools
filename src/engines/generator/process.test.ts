import { describe, it, expect } from 'vitest';
import { uuidv4, uuidv7, password, lorem, generate } from './process';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('generator', () => {
  it('makes v4 and v7 UUIDs', () => {
    expect(uuidv4()).toMatch(UUID);
    const v7 = uuidv7(0x0190_0000_0000);
    expect(v7).toMatch(UUID);
    expect(v7[14]).toBe('7');
    expect(v7.startsWith('01900000-0000')).toBe(true);
  });
  it('makes passwords from chosen sets', () => {
    const p = password(32, { lower: false, upper: false, digits: true, symbols: false });
    expect(p).toMatch(/^\d{32}$/);
    expect(() => password(8, { lower: false, upper: false, digits: false, symbols: false })).toThrow(/at least one/);
  });
  it('makes lorem paragraphs and batches', () => {
    expect(lorem(3).split('\n\n')).toHaveLength(3);
    expect(generate('uuid-v4', {}, 5)).toHaveLength(5);
  });
});
