import { describe, it, expect } from 'vitest';
import { MORE, dur, factorize, fracText, fromRoman, isoWeek, parseFrac, toRoman } from './more';
import { Incomplete, type Values } from './calcs';

const defaults = (k: string): Values => Object.fromEntries(MORE[k].fields.map((f) => [f.key, f.def === 'today' ? '2026-12-11' : f.def]));
const run = (k: string, over: Values = {}) => MORE[k].compute({ ...defaults(k), ...over });
const val = (k: string, label: string, over: Values = {}) => run(k, over).find((o) => o.label.startsWith(label))?.value;

describe('plan 6 calculators', () => {
  it('every calculator computes its defaults', () => {
    for (const k of Object.keys(MORE)) {
      let out;
      try { out = run(k); } catch (e) { if (e instanceof Incomplete) continue; throw new Error(`${k}: ${(e as Error).message}`); }
      expect(out.length, k).toBeGreaterThan(0);
      for (const o of out) expect(o.value, `${k} ${o.label}`).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
  it('finance', () => {
    expect(val('salary-to-hourly', 'Hourly')).toBe('25.00');
    expect(val('hourly-to-salary', 'Annual')).toBe('52,000.00');
    expect(val('overtime-pay', 'Total')).toBe('980.00');
    expect(val('rule-of-72', 'Years to double (rule')).toBe('9');
    expect(val('break-even', 'Break-even units')).toBe('334');
    expect(val('markup', 'Gross margin')).toBe('33.33%');
    expect(val('future-value', 'Future value', { pmt: '', pv: '1000', rate: '12', yrs: '1' })).toBe('1,126.83');
    expect(val('present-value', 'Present value', { fv: '1100', rate: '10', yrs: '1' })).toBe('1,000.00');
    expect(val('irr', 'Internal', { init: '100', flows: '110' })).toBe('10%');
    expect(val('npv', 'Net', { rate: '10', init: '100', flows: '110' })).toBe('0.00');
    expect(() => run('credit-card-payoff', { pay: '50' })).toThrow(/interest/);
  });
  it('health', () => {
    expect(val('body-fat', 'Body fat', { sex: 'm', h: '178', neck: '38', waist: '85' })).toBe('16.4%');
    expect(val('ideal-weight', 'Devine', { sex: 'm', h: '182.88' })).toBe('77.6 kg');
    expect(val('due-date', 'Estimated due', { lmp: '2026-01-01' })).toBe('Thursday, October 8, 2026');
    expect(val('pace', 'Pace per km', { dist: '10', t: '50:00' })).toBe('5:00 /km');
    expect(val('heart-rate-zones', 'Maximum', { age: '40' })).toBe('180 bpm');
    expect(val('sleep', 'Go to bed', { t: '07:00' })).toBe('9:45 PM, 11:15 PM, 12:45 AM, 2:15 AM');
  });
  it('maths', () => {
    expect(val('fraction', 'Result')).toBe('5/6');
    expect(val('fraction', 'Result', { a: '1 1/2', op: '*', b: '2/3' })).toBe('1');
    expect(val('fraction', 'Result', { a: '7/4', op: '+', b: '0' })).toBe('7/4 (1 3/4)');
    expect(val('quadratic', 'x₁')).toBe('2');
    expect(val('quadratic', 'x₁', { a: '1', b: '0', c: '1' })).toBe('0 + 1i');
    expect(val('exponent', 'Result')).toBe('1,024');
    expect(val('root', 'Root', { x: '-27', n: '3' })).toBe('-3');
    expect(val('logarithm', 'log base')).toBe('3');
    expect(val('factorial', '20!')).toBe('2,432,902,008,176,640,000');
    expect(val('permutation-combination', 'Combinations')).toBe('120');
    expect(val('prime-factorization', 'Prime factorization')).toBe('2^3 × 3^2 × 5');
    expect(val('mean-median-mode', 'Mode')).toBe('7');
    expect(val('weighted-average', 'Weighted')).toBe('87.1');
    expect(val('triangle-area', 'Type')).toBe('Right, scalene');
    expect(val('z-score', 'Percentile', { x: '70' })).toBe('50%');
    expect(val('rounding', 'Rounded', { x: '2.5', dp: '0', mode: 'half-even' })).toBe('2');
    expect(val('modulo', 'a mod n', { a: '-7', b: '3' })).toBe('2');
    expect(val('scientific-notation', 'Scientific')).toBe('1.23 × 10^-4');
    expect(val('roman-numerals', 'Roman')).toBe('MMXXVI');
    expect(val('roman-numerals', 'Number', { x: 'xiv' })).toBe('14');
    expect(() => fromRoman('IIII')).toThrow(/IV/);
    expect(val('slope', 'Slope')).toBe('2');
  });
  it('dates and home', () => {
    expect(val('week-number', 'ISO week number', { d: '2026-01-01' })).toBe('Week 1');
    expect(isoWeek(new Date(Date.UTC(2027, 0, 1)))).toEqual([53, 2026]);
    expect(val('day-of-week', 'Day of the week', { d: '2026-12-11' })).toBe('Friday');
    expect(val('business-days', 'Result date', { a: '2026-12-11', n: '1' })).toBe('Monday, December 14, 2026');
    expect(val('leap-year', 'Is', { y: '1900' })).toMatch(/^No/);
    expect(val('gpa', 'GPA')).toBe('3.53');
    expect(val('final-grade', 'Score')).toBe('92%');
    expect(val('months-between', 'Whole months', { a: '2026-01-31', b: '2026-03-01' })).toBe('1');
  });
  it('helpers', () => {
    expect(dur('1:02:03')).toBe(3723);
    expect(parseFrac('-1 1/2')).toEqual([-3n, 2n]);
    expect(fracText([6n, -4n])).toBe('-3/2 (-1 1/2)');
    expect(factorize(97)).toEqual([[97, 1]]);
    expect(toRoman(3999)).toBe('MMMCMXCIX');
  });
});
