import { describe, it, expect } from 'vitest';
import { EXTRA, isPrime, leadingQty, niceQty, pmt } from './extra';
import { CALCS, Incomplete, type Values } from './calcs';
import { MORE } from './more';

const defaults = (k: string): Values => Object.fromEntries(EXTRA[k].fields.map((f) => [f.key, f.def === 'today' ? '2026-12-11' : f.def]));
const run = (k: string, over: Values = {}) => EXTRA[k].compute({ ...defaults(k), ...over });
const val = (k: string, label: string, over: Values = {}) => run(k, over).find((o) => o.label.startsWith(label))?.value;

describe('plan 7 calculators', () => {
  it('has 100 new keys that do not clash with older ones', () => {
    expect(Object.keys(EXTRA).length).toBe(100);
    for (const k of Object.keys(EXTRA)) { expect(CALCS[k], k).toBeUndefined(); expect(MORE[k], k).toBeUndefined(); }
  });
  it('every calculator computes its defaults', () => {
    for (const k of Object.keys(EXTRA)) {
      let out;
      try { out = run(k); } catch (e) { if (e instanceof Incomplete) continue; throw new Error(`${k}: ${(e as Error).message}`); }
      expect(out.length, k).toBeGreaterThan(0);
      for (const o of out) expect(o.value, `${k} ${o.label}`).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
  it('empty required fields are incomplete, not errors', () => {
    for (const k of ['emi', 'sip', 'bac', 'tile', 'prime-checker', 'hours-worked', 'military-time']) {
      const f = EXTRA[k].fields.find((x) => !x.optional && x.type !== 'select')!;
      expect(() => run(k, { [f.key]: '' }), k).toThrow(Incomplete);
    }
  });

  it('India finance', () => {
    expect(pmt(1000000, 0.085 / 12, 240)).toBeCloseTo(8678.23, 2);
    expect(val('emi', 'Monthly EMI')).toBe('8,678.23');
    expect(val('emi', 'Monthly EMI', { r: '0', p: '120000', y: '1' })).toBe('10,000.00');
    expect(val('sip', 'Estimated value')).toBe('1,161,695.38'); // 5,000/month, 12%, 10 years
    expect(val('lumpsum', 'Estimated value')).toBe('310,584.82'); // 1,00,000 × 1.12^10
    expect(val('step-up-sip', 'Estimated value', { s: '0' })).toBe(val('sip', 'Estimated value'));
    expect(val('swp', 'Final value')).toBe('390,179.88');
    expect(val('swp', 'Money runs out', { w: '20000' })).toMatch(/^\d+ months/);
    expect(val('fd', 'Maturity')).toBe('141,477.82'); // 1,00,000 × (1 + 0.07/4)^20
    // RD closed form: M = R[(1+i)^n − 1] / (1 − (1+i)^(−1/3)), i = r/400, n = quarters
    const i = 0.06 / 4, M = (1000 * ((1 + i) ** 4 - 1)) / (1 - (1 + i) ** (-1 / 3));
    expect(val('rd', 'Maturity', { m: '1000', r: '6', n: '12' })).toBe(M.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    expect(val('ppf', 'Maturity value')).toBe('4,068,209.22'); // widely quoted ₹40,68,209
    expect(() => run('ppf', { p: '200000' })).toThrow(/1,50,000/);
    expect(val('hra', 'HRA exemption per year')).toBe('156,000.00');
    expect(val('hra', 'HRA exemption per year', { rent: '40000', metro: 'non' })).toBe('240,000.00');
    expect(val('gratuity', 'Gratuity')).toBe('317,307.69'); // 15 × 50,000 × 11 / 26
    expect(val('gratuity', 'Gratuity', { act: 'no' })).toBe('250,000.00'); // 15 × 50,000 × 10 / 30
    expect(val('gst', 'GST')).toBe('180.00');
    expect(val('gst', 'Amount before GST', { a: '1180', mode: 'remove' })).toBe('1,000.00');
  });

  it('general finance', () => {
    expect(val('apr-apy', 'APY')).toBe('5.1162%');
    expect(val('apr-apy', 'APR', { mode: 'apy', r: '5.1162', n: '12' })).toBe('5%');
    expect(val('apr-apy', 'APY', { n: 'c', r: '100' })).toBe('171.8282%'); // e − 1
    expect(val('dividend-yield', 'Dividend yield')).toBe('4%');
    expect(val('stock-profit', 'Profit')).toBe('1,500.00');
    expect(val('stock-profit', 'Loss', { sell: '40', bf: '10', sf: '10' })).toBe('1,020.00');
    expect(val('crypto-profit', 'Profit', { fee: '0' })).toBe('500.00');
    expect(val('net-worth', 'Net worth')).toBe('135,000.00');
    expect(val('net-worth', 'Net worth', { l: '' })).toBe('430,000.00');
    expect(val('retirement', 'Savings at retirement', { pv: '10000', c: '0', age: '35', ret: '65' })).toBe('81,164.97');
    expect(val('fire', 'FIRE number')).toBe('1,000,000.00');
    expect(val('paycheck', 'Gross pay per paycheck')).toBe('2,307.69');
    expect(val('rent-affordability', 'Rent at')).toBe('1,500.00 per month');
    expect(val('home-affordability', 'Principal and interest')).toBe('1,933.33');
    expect(val('home-affordability', 'Loan amount')).toBe('305,874.25');
    expect(val('annuity-payout', 'Monthly payout')).toBe('3,299.78');
    expect(val('cd', 'APY', { n: '12', r: '6' })).toBe('6.168%');
    expect(val('extra-payment', 'Regular monthly payment')).toBe('1,199.10');
    expect(val('extra-payment', 'Interest saved', { x: '0' })).toBe('0.00');
    expect(val('freelance-rate', 'Minimum hourly', { tax: '0' })).toBe('78.26');
    expect(val('refinance', 'Break-even')).toBe('16 months (1.3 years)');
    expect(val('original-price', 'Original price')).toBe('80.00');
    expect(val('rental-yield', 'Gross')).toBe('6%');
    expect(val('rental-yield', 'Net')).toBe('5%');
    expect(val('real-return', 'Real rate')).toBe('4.854%'); // 1.08 / 1.03 − 1
    expect(val('stock-average', 'Average buy price')).toBe('37.50');
    expect(() => run('stock-average', { q: '1, 2' })).toThrow(/3 prices and 2 quantities/);
  });

  it('health', () => {
    expect(val('macros', 'Protein')).toBe('150 g (600 kcal)');
    expect(val('macros', 'Fat')).toBe('67 g (600 kcal)');
    expect(() => run('macros', { plan: 'custom', pp: '50' })).toThrow(/total 100/);
    // Widmark: 42 g / (0.68 × 80,000 g) × 100 − 0.015 × 2 = 0.047%
    expect(val('bac', 'Estimated BAC', { sex: 'm', w: '80' })).toBe('0.047%');
    expect(val('pregnancy-week', 'How far along', { lmp: '2026-01-01', on: '2026-03-01' })).toBe('8 weeks 3 days');
    expect(val('pregnancy-week', 'Trimester', { lmp: '2026-01-01', on: '2026-03-01' })).toBe('First trimester');
    expect(val('conception-date', 'Estimated conception')).toBe('Thursday, January 15, 2026');
    expect(val('conception-date', 'Estimated conception', { from: 'lmp', d: '2026-01-01', cycle: '28' })).toBe('Thursday, January 15, 2026');
    expect(val('period', 'Next period', { lmp: '2026-01-01' })).toBe('Jan 29, 2026 – Feb 2, 2026');
    expect(val('waist-to-hip', 'Waist-to-hip')).toBe('0.8');
    expect(val('waist-to-hip', 'WHO', { sex: 'm', waist: '95', hip: '100' })).toMatch(/^At or above the 0.9/);
    expect(val('bsa', 'Body surface area', { w: '80', h: '180' })).toBe('2 m²'); // √(180 × 80 / 3600) = 2
    expect(val('steps-to-distance', 'Distance', { sex: 'm', h: '170' })).toBe('7.06 km · 4.38 miles');
    expect(val('race-time', 'Predicted time', { d1: '10', t1: '50:00', d2: '10' })).toBe('50:00');
    expect(val('race-time', 'Predicted time', { d1: '5', t1: '20:00', d2: '10' })).toBe('41:42'); // 1200 × 2^1.06
    expect(val('vo2max', 'Estimated VO2')).toBe('42.4 ml/kg/min');
    expect(val('vo2max', 'Estimated VO2', { m: 'hr', max: '190', rest: '60' })).toBe('48.5 ml/kg/min');
    expect(val('max-heart-rate', 'Tanaka', { age: '40' })).toBe('180 bpm');
    expect(val('weight-loss', 'Time to reach goal')).toBe('154 days (about 22 weeks)');
    expect(val('weight-loss', 'Estimated goal date', { start: '2026-01-01' })).toBe('Thursday, June 4, 2026');
    expect(val('ffmi', 'FFMI')).toBe('21');
    expect(val('harris-benedict', 'BMR (revised', { sex: 'm', age: '30', w: '80', h: '180' })).toBe('1,854 kcal/day');
    expect(val('pregnancy-weight-gain', 'Recommended total')).toBe('11.5 kg – 16 kg');
    expect(val('pregnancy-weight-gain', 'Recommended total', { n: '2', w: '75' })).toBe('14 kg – 23 kg');
    expect(val('ivf-due-date', 'Estimated due')).toBe('Monday, September 28, 2026');
    expect(val('ivf-due-date', 'Estimated due', { t: '3' })).toBe('Wednesday, September 30, 2026');
    expect(val('alcohol-units', 'UK units')).toBe('2.8'); // a pint of 5% beer
  });

  it('dates and time', () => {
    expect(val('hours-worked', 'Total hours')).toBe('37 h 30 min');
    expect(val('hours-worked', 'Total hours', { shifts: '22:00-06:00 30' })).toBe('7 h 30 min');
    expect(val('hours-worked', 'Pay', { shifts: '09:00-17:00', rate: '20' })).toBe('160.00');
    expect(() => run('hours-worked', { shifts: 'nine to five' })).toThrow(/not a shift/);
    expect(val('add-time', 'Result', { t: '22:00', h: '3', m: '0' })).toBe('1:00 AM (01:00)');
    expect(val('add-time', 'Day', { t: '22:00', h: '3', m: '0' })).toBe('1 day later');
    expect(val('time-zone', 'Converted')).toBe('10:30 PM (22:30)');
    expect(val('time-zone', 'Day')).toBe('Previous day');
    expect(val('age-difference', 'Age difference')).toBe('5 years, 3 months, 10 days');
    expect(val('half-birthday', 'Half birthday')).toBe('July 15');
    expect(val('half-birthday', 'Half birthday', { b: '2000-08-31' })).toBe('February 28');
    expect(val('retirement-date', 'Retirement date')).toBe('Saturday, June 15, 2030');
    expect(val('military-time', 'Military')).toBe('1430 hours');
    expect(val('military-time', '24-hour', { t: '12:15 am' })).toBe('00:15');
    expect(val('military-time', '12-hour', { t: '0000' })).toBe('12:00 AM');
    expect(val('time-to-decimal', 'Decimal')).toBe('7.75');
    expect(val('time-to-decimal', 'Hours and minutes', { t: '7.75' })).toBe('7:45:00 (h:mm:ss)');
    expect(val('day-of-year', 'Day of the year', { d: '2024-12-31' })).toBe('366 of 366');
    expect(val('hours-between', 'Total hours')).toBe('26.5 hours');
    expect(val('date-from-week', 'Week starts')).toBe('Monday, December 29, 2025');
    expect(val('date-from-week', 'Week starts', { y: '2027', w: '1' })).toBe('Monday, January 4, 2027');
    expect(() => run('date-from-week', { y: '2027', w: '53' })).toThrow(/52 ISO weeks/);
    expect(val('zodiac', 'Sun sign')).toBe('Leo');
    expect(val('zodiac', 'Sun sign', { b: '2000-12-25' })).toBe('Capricorn');
    expect(val('zodiac', 'Sun sign', { b: '2000-01-19' })).toBe('Capricorn');
    expect(val('zodiac', 'Sun sign', { b: '2000-03-21' })).toBe('Aries');
    expect(val('zodiac', 'Chinese', { b: '2024-06-01' })).toBe('Dragon');
    expect(val('reading-time', 'Reading time', { words: '2380' })).toBe('10 min 00 s');
    expect(val('moon-phase', 'Moon phase', { d: '2026-01-03' })).toBe('Full Moon'); // full moon 3 Jan 2026
    expect(val('moon-phase', 'Moon phase', { d: '2026-01-18' })).toBe('New Moon'); // new moon 18 Jan 2026
  });

  it('maths', () => {
    expect([2, 3, 5, 97, 7919].every(isPrime)).toBe(true);
    expect([0, 1, 4, 91, 7917].some(isPrime)).toBe(false);
    expect(val('prime-checker', 'Smallest factor', { n: '91' })).toBe('7 (7 × 13)');
    expect(val('prime-checker', 'Next prime', { n: '1' })).toBe('2');
    expect(val('sig-figs', 'Rounded')).toBe('0.00457');
    expect(val('sig-figs', 'Rounded', { x: '1.2', n: '3' })).toBe('1.20');
    expect(val('sig-figs', 'Rounded', { x: '123456', n: '2' })).toBe('120000');
    expect(val('sig-figs', 'Significant figures in', { x: '0.004560' })).toBe('4');
    expect(val('sig-figs', 'Significant figures in', { x: '1200' })).toBe('2');
    expect(val('sig-figs', 'Significant figures in', { x: '1200.' })).toBe('4');
    expect(val('proportion', 'is to X')).toBe('12');
    expect(val('add-percent', 'Result', { op: 'dec' })).toBe('170');
    expect(val('reverse-percent', 'Original', { x: '85', op: 'dec' })).toBe('100');
    expect(val('cumulative-gpa', 'New cumulative')).toBe('3.32');
    expect(val('cumulative-gpa', 'Term GPA needed', { target: '3.3' })).toBe('3.7');
    expect(val('linear-system', 'x')).toBe('1');
    expect(val('linear-system', 'y')).toBe('2');
    expect(val('linear-system', 'Solution', { a2: '4', b2: '6', c2: '16' })).toMatch(/Infinitely/);
    expect(val('linear-system', 'Solution', { a2: '4', b2: '6', c2: '1' })).toMatch(/No solution/);
    expect(val('binomial', 'P(X = 3)')).toBe('0.1171875'); // 120/1024
    expect(val('binomial', 'P(X ≤ 3)')).toBe('0.171875'); // 176/1024
    expect(val('odds', 'Implied')).toBe('40%');
    expect(val('odds', 'American')).toBe('+150');
    expect(val('odds', 'Implied', { f: 'us', x: '-200' })).toBe('66.67%');
    expect(val('odds', 'Decimal', { f: 'frac', x: '5/1' })).toBe('6');
    expect(val('arithmetic-sequence', 'Sum')).toBe('210');
    expect(val('geometric-sequence', 'Sum of the first')).toBe('242');
    expect(val('geometric-sequence', 'Sum to infinity', { a: '1', r: '0.5' })).toBe('2');
    expect(val('arc-length', 'Arc length', { r: '1', a: '180' })).toBe(String(Number(Math.PI.toPrecision(8))));
    expect(val('surface-area', 'Surface area', { shape: 'sphere', a: '1' })).toBe(String(Number((4 * Math.PI).toPrecision(8))));
    expect(val('surface-area', 'Surface area', { shape: 'box', a: '2', b: '3', h: '4' })).toBe('52');
    expect(val('polygon', 'Interior angle')).toBe('120°');
    expect(val('polygon', 'Circumradius')).toBe('5');
    expect(val('percentile', '90th')).toBe('9.1'); // Excel PERCENTILE.INC
    expect(val('percentile', 'Percentile rank', { x: '5' })).toBe('45%');
    expect(val('confidence-interval', 'Margin')).toBe('1.959964');
    expect(val('sample-size', 'Sample size needed')).toBe('385');
    expect(val('sample-size', 'Sample size needed', { pop: '1000' })).toBe('278');
    expect(val('factors', 'Factors')).toBe('1, 2, 4, 7, 14, 28');
    expect(val('factors', 'Type')).toBe('Perfect');
    expect(val('factors', 'Type', { n: '13' })).toBe('Deficient, prime');
    expect(val('at-least-once', 'Chance of at least once')).toBe('64.15%');
    expect(val('at-least-once', 'Tries', { p: '50' })).toBe('1 / 4 / 5');
    expect(val('linear-regression', 'Regression line')).toBe('y = 0.6x + 2.2');
    expect(val('linear-regression', 'R²')).toBe('0.6');
    expect(val('right-triangle', 'Side a')).toBe('5');
    expect(val('right-triangle', 'Hypotenuse', { A: '45', k: 'a', s: '1' })).toBe(String(Number(Math.SQRT2.toPrecision(8))));
  });

  it('home, garden and kitchen', () => {
    expect(val('tile', 'Tiles to buy')).toBe('147');
    expect(val('tile', 'Boxes', { box: '10' })).toBe('15');
    expect(val('tile', 'Tiles to buy', { sys: 'us', l: '10', w: '10', tl: '12', tw: '12', waste: '0' })).toBe('100');
    expect(val('mulch', 'Volume')).toBe('0.93 cubic yards (25 cu ft)');
    expect(val('mulch', 'Bags needed')).toBe('13');
    expect(val('mulch', 'Volume', { sys: 'metric', l: '10', w: '5', d: '7.5' })).toBe('3.75 m³ (3,750 liters)');
    expect(val('wallpaper', 'Rolls needed')).toBe('7');
    expect(val('drywall', 'Sheets needed')).toBe('12');
    expect(val('fence', 'Posts')).toBe('14');
    expect(val('fence', 'Posts', { runs: '40, 40, 40, 40', s: '8', loop: 'closed' })).toBe('20');
    expect(val('roof-pitch', 'Angle')).toBe('26.57°');
    expect(val('roof-pitch', 'Roofing squares', { area: '1500' })).toBe('16.77');
    expect(val('stairs', 'Number of risers')).toBe('14');
    expect(val('stairs', 'Riser height')).toBe('7.71 in');
    expect(leadingQty('1 1/2 cups milk')).toEqual([1.5, 'cups milk']);
    expect(leadingQty('½ tsp salt')).toEqual([0.5, 'tsp salt']);
    expect(leadingQty('salt to taste')).toBeNull();
    expect(niceQty(1.125)).toBe('1 1/8');
    expect(niceQty(0.6667)).toBe('2/3');
    expect(niceQty(187.5)).toBe('187.5');
    expect(val('recipe-scaler', '2 cups flour')).toBe('3 cups flour');
    expect(val('recipe-scaler', '125 g butter')).toBe('187.5 g butter');
    expect(val('oven-temp', 'Fahrenheit')).toBe('356 °F');
    expect(val('oven-temp', 'Gas mark')).toBe('4');
    expect(val('oven-temp', 'Celsius', { t: '6', u: 'gas' })).toBe('204 °C'); // 400 °F
    expect(val('pizza', 'Better value')).toBe('Pizza 2 (15.6% cheaper per area)');
    expect(val('turkey', 'Roast')).toBe('3 h 00 min to 3 h 45 min'); // USDA, 12–14 lb unstuffed
    expect(val('turkey', 'Roast', { w: '20', st: 'yes' })).toBe('4 h 15 min to 4 h 45 min');
    expect(val('abv', 'ABV (standard')).toBe('5.25%');
    expect(val('pool-volume', 'Volume')).toBe('22,980');
    expect(val('pool-volume', 'Liters', { shape: 'round', sys: 'metric', l: '4', s: '1', d: '1' })).toBe(Math.round(Math.PI * 4 * 1000).toLocaleString('en-US'));
    expect(val('ac-btu', 'Air conditioner')).toBe('9,000 BTU/h');
    expect(val('ac-btu', 'Air conditioner', { a: '200', ppl: '4', kit: 'yes' })).toBe('11,200 BTU/h');
    expect(val('board-feet', 'Total board feet')).toBe('80');
    expect(val('gas-mileage', 'Liters per 100 km')).toBe('7.84');
    expect(val('gas-mileage', 'Liters per 100 km', { sys: 'metric', d: '500', f: '40' })).toBe('8');
    expect(val('coffee-ratio', 'Coffee')).toBe('31.3 g (1.1 oz)');
    expect(val('coffee-ratio', 'Water', { m: 'coffee', x: '20' })).toBe('320 ml (10.8 fl oz)');
    expect(val('dough-hydration', 'Hydration')).toBe('70%');
    expect(val('dough-hydration', 'Water for', { target: '75' })).toBe('375 g (add 25 g)');
  });
});
