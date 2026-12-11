import { describe, it, expect } from 'vitest';
import { QUANTITIES, convert, feetInches, fmt, quantity, rule, unitOf } from './units';

const c = (q: string, v: number, a: string, z: string) => convert(v, unitOf(quantity(q)!, a)!, unitOf(quantity(q)!, z)!);

describe('units', () => {
  it('has unique ids and slugs per quantity', () => {
    for (const q of QUANTITIES) {
      expect(new Set(q.units.map((x) => x.id)).size, q.id).toBe(q.units.length);
      expect(new Set(q.units.map((x) => x.slug)).size, q.id).toBe(q.units.length);
    }
  });
  it('converts length and weight exactly', () => {
    expect(c('length', 1, 'in', 'cm')).toBeCloseTo(2.54, 12);
    expect(c('length', 1, 'mi', 'km')).toBeCloseTo(1.609344, 12);
    expect(c('weight', 1, 'kg', 'lb')).toBeCloseTo(2.20462262, 7);
    expect(c('weight', 1, 'st', 'lb')).toBeCloseTo(14, 6);
  });
  it('converts temperature with offsets', () => {
    expect(c('temperature', 100, 'c', 'f')).toBeCloseTo(212, 10);
    expect(c('temperature', -40, 'f', 'c')).toBeCloseTo(-40, 10);
    expect(c('temperature', 0, 'k', 'c')).toBeCloseTo(-273.15, 10);
    expect(c('temperature', 32, 'f', 'k')).toBeCloseTo(273.15, 10);
  });
  it('converts reciprocal fuel economy', () => {
    expect(c('fuel', 10, 'l100', 'mpg')).toBeCloseTo(23.5215, 3);
    expect(c('fuel', 23.5215, 'mpg', 'l100')).toBeCloseTo(10, 3);
    expect(c('fuel', 30, 'mpg', 'mpguk')).toBeCloseTo(36.0285, 3);
  });
  it('converts data and rates', () => {
    expect(c('data', 1, 'GiB', 'GB')).toBeCloseTo(1.073741824, 12);
    expect(c('datarate', 100, 'mbps', 'MBps')).toBeCloseTo(12.5, 12);
  });
  it('round-trips every unit', () => {
    for (const q of QUANTITIES) for (const a of q.units) for (const z of q.units) {
      expect(convert(convert(7.25, a, z), z, a), `${q.id} ${a.id}>${z.id}`).toBeCloseTo(7.25, 6);
    }
  });
  it('describes rules', () => {
    const L = quantity('length')!;
    expect(rule(unitOf(L, 'cm')!, unitOf(L, 'in')!).text).toBe('divide by 2.54: in = cm ÷ 2.54');
    expect(rule(unitOf(L, 'in')!, unitOf(L, 'cm')!).text).toBe('multiply by 2.54: cm = in × 2.54');
    const F = quantity('fuel')!;
    expect(rule(unitOf(F, 'mpg')!, unitOf(F, 'l100')!).text).toMatch(/^divide 235\.215 by the value/);
    expect(rule(unitOf(F, 'l100')!, unitOf(F, 'mpg')!).text).toMatch(/^divide 235\.215 by the value/);
  });
  it('formats numbers', () => {
    expect(fmt(1234.56789)).toBe('1,234.57');
    expect(fmt(0.000000123)).toBe('1.23e-7');
    expect(fmt(1 / 0)).toBe('—');
    expect(feetInches(5.75)).toBe('5 ft 9 in');
    expect(feetInches(5.999)).toBe('6 ft 0 in');
  });
});
