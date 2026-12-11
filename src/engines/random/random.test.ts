import { describe, it, expect } from 'vitest';
import { cards, coins, cryptoRng, dates, dice, ips, letters, lotto, numbers, pick, pins, shuffle, strings, teams, uniqueInts } from './random';

const r = cryptoRng;
describe('random', () => {
  it('cryptoRng is in range and roughly uniform', () => {
    const c = [0, 0, 0];
    for (let i = 0; i < 30000; i++) c[r(3)]++;
    for (const x of c) expect(x).toBeGreaterThan(9000);
  });
  it('numbers', () => {
    const a = numbers(r, { min: 1, max: 10, count: 1000 });
    expect(Math.min(...a)).toBe(1); expect(Math.max(...a)).toBe(10);
    expect(new Set(numbers(r, { min: 1, max: 5, count: 5, unique: true })).size).toBe(5);
    expect(() => numbers(r, { min: 1, max: 3, count: 4, unique: true })).toThrow(/range of only 3/);
    expect(() => numbers(r, { min: 5, max: 1, count: 1 })).toThrow(/minimum/);
    const big = numbers(r, { min: 0, max: 1e12, count: 50 });
    expect(big.every((x) => x >= 0 && x <= 1e12 && Number.isInteger(x))).toBe(true);
    expect(uniqueInts(r, 1, 1e9, 3)).toHaveLength(3);
  });
  it('dice, coins, letters, cards, lotto', () => {
    expect(dice(r, 50, 6).every((x) => x >= 1 && x <= 6)).toBe(true);
    expect(coins(r, 10).every((x) => x === 'Heads' || x === 'Tails')).toBe(true);
    expect(letters(r, 20, 'vowels').every((x) => 'AEIOU'.includes(x))).toBe(true);
    expect(new Set(cards(r, 52)).size).toBe(52);
    const l = lotto(r, '5-50+12');
    expect(l.main).toHaveLength(5); expect(l.bonus).toHaveLength(2);
    expect(l.bonus!.every((x) => x <= 12)).toBe(true);
  });
  it('pick and teams', () => {
    expect(pick(r, 'a\nb\nc', 2)).toHaveLength(2);
    expect(() => pick(r, '', 1)).toThrow();
    const t = teams(r, 'a,b,c,d,e', 2);
    expect(t.map((x) => x.length).sort()).toEqual([2, 3]);
    expect(t.flat().sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(shuffle([1, 2, 3], r).sort()).toEqual([1, 2, 3]);
  });
  it('dates, strings, pins, ips', () => {
    const d = dates(r, '2026-01-01', '2026-01-03', 100);
    expect(new Set(d)).toEqual(new Set(['2026-01-01', '2026-01-02', '2026-01-03']));
    expect(strings(r, 3, 12, 'hex').every((s) => /^[0-9a-f]{12}$/.test(s))).toBe(true);
    const p = pins(r, 200, 4);
    expect(p.every((x) => /^\d{4}$/.test(x) && x !== '1234' && x !== '0000')).toBe(true);
    for (const ip of ips(r, 200, 'v4')) {
      const [a, b] = ip.split('.').map(Number);
      expect(a === 10 || a === 127 || (a === 192 && b === 168) || a >= 224).toBe(false);
    }
    expect(ips(r, 1, 'v6')[0]).toMatch(/^2001:db8(:[0-9a-f]{1,4}){6}$/);
  });
});
