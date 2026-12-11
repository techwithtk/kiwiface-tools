import { describe, it, expect } from 'vitest';
import { CALCS, Incomplete, exactFraction, fraction, parseDate, weekdaysBetween, ymd, type Values } from './calcs';

const run = (id: string, v: Values) => Object.fromEntries(CALCS[id].compute(v).map((o) => [o.label, o.value]));
const defaults = (id: string): Values => Object.fromEntries(CALCS[id].fields.map((f) => [f.key, f.def === 'today' ? '2026-12-11' : f.def]));

describe('calculators', () => {
  it('every calculator works with its default inputs', () => {
    for (const id of Object.keys(CALCS)) {
      try { expect(CALCS[id].compute(defaults(id)).length, id).toBeGreaterThan(0); }
      catch (e) { if (!(e instanceof Incomplete)) throw new Error(`${id}: ${(e as Error).message}`); }
    }
  });
  it('percentages', () => {
    expect(run('percent-of', { p: '20', n: '150' })['20% of 150']).toBe('30');
    expect(run('what-percent', { x: '30', y: '120' })['30 is this percent of 120']).toBe('25%');
    expect(run('percent-change', { a: '80', b: '100' })['Percentage increase']).toBe('25%');
    expect(run('percent-change', { a: '100', b: '80' })['Percentage decrease']).toBe('20%');
  });
  it('money', () => {
    expect(run('tip', { bill: '100', pct: '15', people: '2' })['Total per person']).toBe('57.50');
    expect(run('vat', { amount: '120', rate: '20', mode: 'remove' })['Net (without VAT)']).toBe('100.00');
    expect(run('loan', { a: '20000', r: '0', y: '5' })['Monthly payment']).toBe('333.33');
    expect(run('loan', { a: '100000', r: '6', y: '30' })['Monthly payment']).toBe('599.55');
    expect(run('compound-interest', { p: '1000', r: '12', t: '1', n: '12', c: '' })['Final balance']).toBe('1,126.83');
    expect(run('margin', { cost: '40', price: '50' })['Profit margin']).toBe('20%');
    expect(run('cagr', { a: '100', b: '200', y: '1' }).CAGR).toBe('100%');
  });
  it('health', () => {
    expect(run('bmi', { sys: 'metric', kg: '70', cm: '175' }).BMI).toBe('22.9');
    expect(run('bmi', { sys: 'us', lb: '160', ft: '5', in: '9' }).BMI).toBe('23.6');
  });
  it('dates', () => {
    expect(ymd(parseDate('2000-01-31'), parseDate('2000-03-01'))).toEqual({ y: 0, m: 1, d: 1 });
    expect(weekdaysBetween(parseDate('2026-12-07'), parseDate('2026-12-14'))).toBe(5);
    expect(run('age', { born: '2000-12-11', on: '2026-12-11' }).Age).toBe('26 years, 0 months, 0 days');
    expect(run('add-days', { d: '2026-01-31', n: '1', unit: 'm' })['ISO date']).toBe('2026-02-28');
    expect(run('add-days', { d: '2026-12-11', n: '1', unit: 'b' })['ISO date']).toBe('2026-12-14');
    expect(() => run('date-diff', { a: '2026-13-01', b: '2026-01-01' })).toThrow();
  });
  it('maths', () => {
    expect(run('average', { xs: '1 2 2 3' })).toMatchObject({ 'Average (mean)': '2', Median: '2', Mode: '2' });
    expect(run('stdev', { xs: '2,4,4,4,5,5,7,9' })['Population standard deviation (σ)']).toBe('2');
    expect(run('gcd-lcm', { xs: '12 18 30' })).toMatchObject({ 'Greatest common divisor (GCD)': '6', 'Least common multiple (LCM)': '180' });
    expect(exactFraction('0.375')).toEqual([3n, 8n]);
    expect(exactFraction('-2.5')).toEqual([-5n, 2n]);
    expect(fraction(0.3333, 100)).toEqual([1, 3]);
    expect(run('decimal-to-fraction', { x: '1.75' })['Mixed number']).toBe('1 3/4');
    expect(run('aspect-ratio', { w: '1920', h: '1080', nw: '1280' })).toMatchObject({ 'Aspect ratio': '16:9', 'Height for width 1,280': '720' });
    expect(run('pythagorean', { a: '3', b: '4', c: '' })['a, b, c']).toBe('3, 4, 5');
    expect(run('ohms', { v: '12', i: '', r: '6' }).Current).toBe('2 A');
    expect(() => run('ohms', { v: '1', i: '1', r: '1' })).toThrow(/exactly two/);
    expect(run('time-duration', { a: '22:00', b: '06:00', brk: '' }).Duration).toBe('8 h 0 min');
  });
  it('blank required inputs are incomplete, not errors', () => {
    expect(() => run('percent-of', { p: '', n: '5' })).toThrow(Incomplete);
  });
});
