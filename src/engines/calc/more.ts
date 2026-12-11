/** Plan 6 calculators: finance, health, maths, home and dates. Same contract as calcs.ts. */
import {
  DAY, Incomplete, N, addMonths, iso, list, longDate, money, num, opt, parseDate, pct, plural, pos, round, weekdaysBetween,
  type Calc, type Field, type Out, type Values,
} from './calcs';

const sel = (key: string, label: string, def: string, options: [string, string][], extra: Partial<Field> = {}): Field => ({ key, label, type: 'select', def, options, ...extra });
const UNITS = sel('sys', 'Units', 'metric', [['metric', 'Metric (kg, cm)'], ['us', 'US (lb, in)']]);
const SEX = sel('sex', 'Sex', 'f', [['f', 'Female'], ['m', 'Male']]);
const int = (v: Values, k: string, what: string) => { const n = num(v, k); if (!Number.isInteger(n) || n < 0) throw new Error(`${what} must be a whole number of 0 or more.`); return n; };
const sig = (n: number, s = 10) => (Number.isFinite(n) ? String(Number(n.toPrecision(s))) : '—');
const big = (n: bigint) => n.toLocaleString('en-US');
/** Monthly payment for principal P, monthly rate r, n months. */
const pmt = (P: number, r: number, n: number) => (r === 0 ? P / n : (P * r) / (1 - (1 + r) ** -n));
const hm = (mins: number) => `${Math.floor(mins / 60)} h ${Math.round(mins % 60)} min`;
const clock = (mins: number) => { const m = ((Math.round(mins) % 1440) + 1440) % 1440; const h = Math.floor(m / 60); return `${(h % 12) || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const time = (s: string | undefined) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s?.trim() ?? ''); if (!m) throw new Incomplete('t'); return +m[1] * 60 + +m[2]; };
const paceStr = (secs: number) => { const s = Math.round(secs); return `${Math.floor(s / 3600) ? `${Math.floor(s / 3600)}:` : ''}${String(Math.floor((s % 3600) / 60)).padStart(Math.floor(s / 3600) ? 2 : 1, '0')}:${String(s % 60).padStart(2, '0')}`; };
/** "1:23:45", "23:45" or "45" (minutes) -> seconds */
export function dur(s: string | undefined): number {
  if (!s?.trim()) throw new Incomplete('dur');
  const p = s.trim().split(':').map(Number);
  if (p.some((x) => !Number.isFinite(x) || x < 0) || p.length > 3) throw new Error('Enter time as h:mm:ss, mm:ss or minutes.');
  return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : p[0] * 60;
}
const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));
export function parseFrac(s: string | undefined): [bigint, bigint] {
  const t = s?.trim() ?? '';
  if (!t) throw new Incomplete('f');
  const m = /^(-)?(?:(\d+)\s+)?(\d+)(?:\/(\d+))?$/.exec(t);
  if (!m) throw new Error(`"${t}" is not a fraction. Use forms like 3/4, 1 1/2 or 5.`);
  const den = BigInt(m[4] ?? '1');
  if (den === 0n) throw new Error('The bottom of a fraction cannot be zero.');
  let n = BigInt(m[3]) + BigInt(m[2] ?? '0') * den;
  if (m[2] && !m[4]) throw new Error(`"${t}" is not a fraction.`);
  if (m[1]) n = -n;
  return [n, den];
}
export function fracText([n, d]: [bigint, bigint]): string {
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d) || 1n;
  n /= g; d /= g;
  if (d === 1n) return String(n);
  const whole = n / d, rest = (n < 0n ? -n : n) % d;
  return whole !== 0n ? `${n}/${d} (${whole} ${rest}/${d})` : `${n}/${d}`;
}
export function factorize(n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) out.push([p, e]); }
  if (n > 1) out.push([n, 1]);
  return out;
}
const fact = (n: number) => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return r; };
const nPr = (n: number, r: number) => { let x = 1n; for (let i = 0; i < r; i++) x *= BigInt(n - i); return x; };
const LETTER: [string, number][] = [['A+', 4.0], ['A', 4.0], ['A-', 3.7], ['B+', 3.3], ['B', 3.0], ['B-', 2.7], ['C+', 2.3], ['C', 2.0], ['C-', 1.7], ['D+', 1.3], ['D', 1.0], ['D-', 0.7], ['F', 0]];
const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
const ROMAN: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export const toRoman = (n: number) => ROMAN.reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
export function fromRoman(s: string): number {
  const t = s.trim().toUpperCase();
  if (!/^[MDCLXVI]+$/.test(t)) throw new Error('Roman numerals use only the letters I, V, X, L, C, D and M.');
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let n = 0;
  for (let i = 0; i < t.length; i++) n += map[t[i]] < (map[t[i + 1]] ?? 0) ? -map[t[i]] : map[t[i]];
  if (toRoman(n) !== t) throw new Error(`"${t}" is not a valid Roman numeral. Did you mean ${toRoman(n)}?`);
  return n;
}
/** ISO 8601 week number and week-year. */
export function isoWeek(d: Date): [number, number] {
  const t = new Date(d.getTime());
  const day = (t.getUTCDay() + 6) % 7;
  t.setUTCDate(t.getUTCDate() - day + 3);
  const y = t.getUTCFullYear();
  const first = new Date(Date.UTC(y, 0, 4));
  return [1 + Math.round(((t.getTime() - first.getTime()) / DAY - 3 + ((first.getUTCDay() + 6) % 7)) / 7), y];
}
const lbs = (v: Values, k: string) => (v.sys === 'us' ? num(v, k) * 0.45359237 : num(v, k)); // -> kg
const cms = (v: Values, k: string) => (v.sys === 'us' ? num(v, k) * 2.54 : num(v, k)); // -> cm
const wUnit = (v: Values) => (v.sys === 'us' ? 'lb' : 'kg');
const toW = (v: Values, kg: number) => (v.sys === 'us' ? kg / 0.45359237 : kg);

export const MORE: Record<string, Calc> = {
  // ---------------- finance ----------------
  'salary-to-hourly': {
    fields: [N('sal', 'Annual salary', '52000'), N('hpw', 'Hours per week', '40'), N('wks', 'Weeks worked per year', '52')],
    compute: (v) => {
      const s = num(v, 'sal'), h = pos(num(v, 'hpw'), 'Hours per week'), w = pos(num(v, 'wks'), 'Weeks');
      return [{ label: 'Hourly rate', value: money(s / (h * w)) }, { label: 'Daily (5-day week)', value: money(s / w / 5) }, { label: 'Weekly', value: money(s / w) }, { label: 'Monthly', value: money(s / 12) }, { label: 'Bi-weekly', value: money((s / w) * 2) }];
    },
  },
  'hourly-to-salary': {
    fields: [N('rate', 'Hourly rate', '25'), N('hpw', 'Hours per week', '40'), N('wks', 'Weeks worked per year', '52')],
    compute: (v) => {
      const r = num(v, 'rate'), h = pos(num(v, 'hpw'), 'Hours per week'), w = pos(num(v, 'wks'), 'Weeks');
      return [{ label: 'Annual salary', value: money(r * h * w) }, { label: 'Monthly', value: money((r * h * w) / 12) }, { label: 'Weekly', value: money(r * h) }, { label: 'Daily (8 hours)', value: money(r * 8) }];
    },
  },
  'overtime-pay': {
    fields: [N('rate', 'Hourly rate', '20'), N('reg', 'Regular hours', '40'), N('ot', 'Overtime hours', '6'), N('mult', 'Overtime multiplier', '1.5', { suffix: '×' })],
    compute: (v) => {
      const r = num(v, 'rate'), reg = num(v, 'reg'), ot = num(v, 'ot'), m = pos(num(v, 'mult'), 'Multiplier');
      return [{ label: 'Total pay', value: money(r * reg + r * m * ot) }, { label: 'Regular pay', value: money(r * reg) }, { label: 'Overtime pay', value: money(r * m * ot) }, { label: 'Overtime rate', value: `${money(r * m)} per hour` }];
    },
  },
  'inflation': {
    fields: [N('amt', 'Amount', '100'), N('rate', 'Average inflation rate', '3', { suffix: '% per year' }), N('yrs', 'Number of years', '10')],
    compute: (v) => {
      const a = num(v, 'amt'), r = num(v, 'rate') / 100, y = num(v, 'yrs');
      const f = (1 + r) ** y;
      return [{ label: 'Future cost of the same goods', value: money(a * f) }, { label: 'Buying power of today\'s amount then', value: money(a / f) }, { label: 'Cumulative price rise', value: pct((f - 1) * 100) }];
    },
  },
  'future-value': {
    fields: [N('pv', 'Starting amount', '10000'), N('pmt', 'Monthly contribution', '200', { optional: true }), N('rate', 'Annual return', '7', { suffix: '%' }), N('yrs', 'Years', '20')],
    compute: (v) => {
      const p = num(v, 'pv'), c = opt(v, 'pmt') ?? 0, r = num(v, 'rate') / 100 / 12, n = Math.round(num(v, 'yrs') * 12);
      const g = (1 + r) ** n;
      const fv = p * g + (r === 0 ? c * n : (c * (g - 1)) / r);
      const paid = p + c * n;
      return [{ label: 'Future value', value: money(fv) }, { label: 'Total contributed', value: money(paid) }, { label: 'Investment growth', value: money(fv - paid) }];
    },
  },
  'present-value': {
    fields: [N('fv', 'Future amount', '50000'), N('rate', 'Annual discount rate', '5', { suffix: '%' }), N('yrs', 'Years', '10')],
    compute: (v) => {
      const f = num(v, 'fv'), r = num(v, 'rate') / 100, y = num(v, 'yrs');
      const pv = f / (1 + r) ** y;
      return [{ label: 'Present value', value: money(pv) }, { label: 'Discount', value: money(f - pv) }];
    },
  },
  'savings-goal': {
    fields: [N('goal', 'Savings goal', '20000'), N('have', 'Already saved', '2000', { optional: true }), N('yrs', 'Years to reach it', '5'), N('rate', 'Annual interest', '4', { suffix: '%', optional: true })],
    compute: (v) => {
      const g = num(v, 'goal'), h = opt(v, 'have') ?? 0, n = Math.round(pos(num(v, 'yrs'), 'Years') * 12), r = (opt(v, 'rate') ?? 0) / 100 / 12;
      const grow = (1 + r) ** n;
      const need = g - h * grow;
      if (need <= 0) return [{ label: 'Monthly saving needed', value: money(0) }, { label: 'Note', value: 'Your current savings reach the goal with interest alone.' }];
      const m = r === 0 ? need / n : (need * r) / (grow - 1);
      return [{ label: 'Monthly saving needed', value: money(m) }, { label: 'Weekly equivalent', value: money((m * 12) / 52) }, { label: 'Total you pay in', value: money(m * n) }, { label: 'Interest earned', value: money(g - h - m * n) }];
    },
  },
  'rule-of-72': {
    fields: [N('rate', 'Annual return', '8', { suffix: '%' })],
    compute: (v) => {
      const r = pos(num(v, 'rate'), 'Rate');
      return [{ label: 'Years to double (rule of 72)', value: round(72 / r, 1) }, { label: 'Exact years to double', value: round(Math.log(2) / Math.log(1 + r / 100), 2) }, { label: 'Years to triple', value: round(Math.log(3) / Math.log(1 + r / 100), 2) }];
    },
  },
  'break-even': {
    fields: [N('fixed', 'Fixed costs', '5000'), N('price', 'Price per unit', '25'), N('var', 'Variable cost per unit', '10')],
    compute: (v) => {
      const f = num(v, 'fixed'), p = num(v, 'price'), c = num(v, 'var');
      if (p <= c) throw new Error('The price must be higher than the variable cost per unit, or you can never break even.');
      const units = f / (p - c);
      return [{ label: 'Break-even units', value: round(Math.ceil(units), 0) }, { label: 'Break-even revenue', value: money(Math.ceil(units) * p) }, { label: 'Contribution margin per unit', value: money(p - c) }, { label: 'Contribution margin ratio', value: pct(((p - c) / p) * 100) }];
    },
  },
  'markup': {
    fields: [N('cost', 'Cost', '40'), N('mk', 'Markup', '50', { suffix: '%' })],
    compute: (v) => {
      const c = num(v, 'cost'), m = num(v, 'mk');
      const price = c * (1 + m / 100);
      return [{ label: 'Selling price', value: money(price) }, { label: 'Profit', value: money(price - c) }, { label: 'Gross margin', value: price ? pct(((price - c) / price) * 100) : '—' }];
    },
  },
  'commission': {
    fields: [N('sales', 'Sales amount', '12000'), N('rate', 'Commission rate', '5', { suffix: '%' }), N('base', 'Base pay', '0', { optional: true })],
    compute: (v) => {
      const c = (num(v, 'sales') * num(v, 'rate')) / 100;
      return [{ label: 'Commission', value: money(c) }, { label: 'Total earnings', value: money(c + (opt(v, 'base') ?? 0)) }];
    },
  },
  'car-loan': {
    fields: [N('price', 'Car price', '30000'), N('down', 'Down payment', '5000', { optional: true }), N('trade', 'Trade-in value', '0', { optional: true }), N('tax', 'Sales tax', '0', { suffix: '%', optional: true }), N('rate', 'Interest rate (APR)', '6.5', { suffix: '%' }), N('term', 'Loan term', '60', { suffix: 'months' })],
    compute: (v) => {
      const price = num(v, 'price'), taxAmt = (price * (opt(v, 'tax') ?? 0)) / 100;
      const P = price + taxAmt - (opt(v, 'down') ?? 0) - (opt(v, 'trade') ?? 0);
      if (P <= 0) return [{ label: 'Amount financed', value: money(0) }];
      const n = Math.round(pos(num(v, 'term'), 'Term')), m = pmt(P, num(v, 'rate') / 100 / 12, n);
      return [{ label: 'Monthly payment', value: money(m) }, { label: 'Amount financed', value: money(P) }, { label: 'Total interest', value: money(m * n - P) }, { label: 'Total cost of car', value: money(m * n + price + taxAmt - P) }];
    },
  },
  'credit-card-payoff': {
    fields: [N('bal', 'Card balance', '5000'), N('apr', 'APR', '22', { suffix: '%' }), N('pay', 'Monthly payment', '200')],
    compute: (v) => {
      const b = pos(num(v, 'bal'), 'Balance'), r = num(v, 'apr') / 100 / 12, p = pos(num(v, 'pay'), 'Payment');
      if (p <= b * r) throw new Error(`The payment must be more than the monthly interest of ${money(b * r)}, or the balance never goes down.`);
      const n = r === 0 ? b / p : -Math.log(1 - (r * b) / p) / Math.log(1 + r);
      const months = Math.ceil(n);
      return [{ label: 'Time to pay off', value: `${plural(Math.floor(months / 12), 'year')}, ${plural(months % 12, 'month')}` }, { label: 'Total interest', value: money(p * n - b) }, { label: 'Total paid', value: money(p * n) }];
    },
  },
  'debt-to-income': {
    fields: [N('debt', 'Monthly debt payments', '1500'), N('inc', 'Gross monthly income', '5000')],
    compute: (v) => {
      const r = (num(v, 'debt') / pos(num(v, 'inc'), 'Income')) * 100;
      const verdict = r <= 20 ? 'Excellent: lenders see this as low risk.' : r <= 36 ? 'Good: within most lenders\' limits.' : r <= 43 ? 'High: near the 43% limit many mortgage lenders use.' : 'Very high: most lenders will see this as risky.';
      return [{ label: 'Debt-to-income ratio', value: pct(r, 1) }, { label: 'Assessment', value: verdict }];
    },
  },
  'split-bill': {
    fields: [N('bill', 'Bill total', '120'), N('tip', 'Tip', '15', { suffix: '%', optional: true }), N('people', 'Number of people', '4')],
    compute: (v) => {
      const b = num(v, 'bill'), t = (b * (opt(v, 'tip') ?? 0)) / 100, p = pos(num(v, 'people'), 'People');
      return [{ label: 'Each person pays', value: money((b + t) / p) }, { label: 'Tip amount', value: money(t) }, { label: 'Total with tip', value: money(b + t) }];
    },
  },
  'electricity-cost': {
    fields: [N('w', 'Power use', '1500', { suffix: 'watts' }), N('h', 'Hours used per day', '3'), N('price', 'Price per kWh', '0.17')],
    compute: (v) => {
      const kwh = (num(v, 'w') / 1000) * num(v, 'h'), p = num(v, 'price');
      return [{ label: 'Cost per day', value: money(kwh * p) }, { label: 'Cost per month (30 days)', value: money(kwh * p * 30) }, { label: 'Cost per year', value: money(kwh * p * 365) }, { label: 'Energy per day', value: `${round(kwh, 3)} kWh` }];
    },
  },
  'payback-period': {
    fields: [N('cost', 'Initial investment', '10000'), N('flow', 'Yearly cash inflow (or savings)', '2500')],
    compute: (v) => {
      const y = num(v, 'cost') / pos(num(v, 'flow'), 'Cash inflow');
      return [{ label: 'Payback period', value: `${round(y, 2)} years` }, { label: 'In years and months', value: `${plural(Math.floor(y), 'year')}, ${plural(Math.round((y % 1) * 12) % 12, 'month')}` }];
    },
  },
  'npv': {
    fields: [N('rate', 'Discount rate', '8', { suffix: '%' }), N('init', 'Initial investment', '10000'), { key: 'flows', label: 'Cash flows for year 1, 2, 3… (separate with commas or new lines)', type: 'list', def: '3000, 4000, 4000, 3000' }],
    compute: (v) => {
      const r = num(v, 'rate') / 100, cf = list(v.flows);
      const pvs = cf.reduce((s, c, i) => s + c / (1 + r) ** (i + 1), 0);
      const npv = pvs - num(v, 'init');
      return [{ label: 'Net present value', value: money(npv) }, { label: 'Present value of inflows', value: money(pvs) }, { label: 'Decision', value: npv >= 0 ? 'Positive NPV: the project beats the discount rate.' : 'Negative NPV: the project earns less than the discount rate.' }];
    },
  },
  'irr': {
    fields: [N('init', 'Initial investment', '10000'), { key: 'flows', label: 'Cash flows for year 1, 2, 3… (separate with commas or new lines)', type: 'list', def: '3000, 4000, 4000, 3000' }],
    compute: (v) => {
      const c0 = pos(num(v, 'init'), 'Initial investment'), cf = list(v.flows);
      const npv = (r: number) => cf.reduce((s, c, i) => s + c / (1 + r) ** (i + 1), -c0);
      let lo = -0.99, hi = 10;
      if (npv(lo) * npv(hi) > 0) throw new Error('No IRR found: the cash flows never break even for any rate between −99% and 1000%.');
      for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (npv(lo) * npv(mid) <= 0) hi = mid; else lo = mid; }
      return [{ label: 'Internal rate of return', value: pct(((lo + hi) / 2) * 100) }, { label: 'Total inflows', value: money(cf.reduce((s, c) => s + c, 0)) }];
    },
  },
  'price-per-square-foot': {
    fields: [N('price', 'Price or rent', '350000'), N('area', 'Area', '1800'), sel('u', 'Area unit', 'ft2', [['ft2', 'square feet'], ['m2', 'square meters']])],
    compute: (v) => {
      const p = num(v, 'price'), a = pos(num(v, 'area'), 'Area');
      const ft = v.u === 'm2' ? a * 10.7639104 : a;
      return [{ label: 'Price per square foot', value: money(p / ft) }, { label: 'Price per square meter', value: money(p / (ft / 10.7639104)) }];
    },
  },
  // ---------------- health ----------------
  'body-fat': {
    fields: [UNITS, SEX, N('h', 'Height', '170'), N('neck', 'Neck circumference', '36'), N('waist', 'Waist circumference', '80'), N('hip', 'Hip circumference', '98', { when: (v) => v.sex === 'f' })],
    compute: (v) => {
      const h = cms(v, 'h'), n = cms(v, 'neck'), w = cms(v, 'waist');
      const bf = v.sex === 'm'
        ? 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450
        : 495 / (1.29579 - 0.35004 * Math.log10(w + cms(v, 'hip') - n) + 0.221 * Math.log10(h)) - 450;
      if (!Number.isFinite(bf) || bf <= 0 || bf > 70) throw new Error('These measurements give an impossible result. Check that the waist is larger than the neck and the units are right.');
      const cat = v.sex === 'm' ? (bf < 6 ? 'Essential fat' : bf < 14 ? 'Athletes' : bf < 18 ? 'Fitness' : bf < 25 ? 'Average' : 'Obese') : (bf < 14 ? 'Essential fat' : bf < 21 ? 'Athletes' : bf < 25 ? 'Fitness' : bf < 32 ? 'Average' : 'Obese');
      return [{ label: 'Body fat (US Navy method)', value: pct(bf, 1) }, { label: 'Category (ACE)', value: cat }];
    },
  },
  'ideal-weight': {
    fields: [UNITS, SEX, N('h', 'Height', '170')],
    compute: (v) => {
      const inOver = Math.max(0, cms(v, 'h') / 2.54 - 60), m = v.sex === 'm';
      const f = (a: number, b: number) => `${round(toW(v, a + b * inOver), 1)} ${wUnit(v)}`;
      const hm2 = (cms(v, 'h') / 100) ** 2;
      return [{ label: 'Devine formula', value: m ? f(50, 2.3) : f(45.5, 2.3) }, { label: 'Robinson formula', value: m ? f(52, 1.9) : f(49, 1.7) }, { label: 'Miller formula', value: m ? f(56.2, 1.41) : f(53.1, 1.36) }, { label: 'Hamwi formula', value: m ? f(48, 2.7) : f(45.5, 2.2) }, { label: 'Healthy BMI range (18.5–24.9)', value: `${round(toW(v, 18.5 * hm2), 1)} – ${round(toW(v, 24.9 * hm2), 1)} ${wUnit(v)}` }];
    },
  },
  'water-intake': {
    fields: [UNITS, N('w', 'Body weight', '70'), N('ex', 'Exercise per day', '30', { suffix: 'minutes', optional: true })],
    compute: (v) => {
      const kg = lbs(v, 'w'), ml = kg * 33 + ((opt(v, 'ex') ?? 0) / 30) * 350;
      return [{ label: 'Daily water', value: `${round(ml / 1000, 1)} liters` }, { label: 'In US fluid ounces', value: `${round(ml / 29.5735, 0)} fl oz` }, { label: 'In 250 ml glasses', value: round(ml / 250, 0) }];
    },
  },
  'due-date': {
    fields: [{ key: 'lmp', label: 'First day of last period', type: 'date', def: 'today' }, N('cycle', 'Cycle length', '28', { suffix: 'days' })],
    compute: (v) => {
      const lmp = parseDate(v.lmp), c = num(v, 'cycle');
      if (c < 20 || c > 45) throw new Error('Cycle length is usually between 20 and 45 days.');
      const due = new Date(lmp.getTime() + (280 + c - 28) * DAY);
      const conc = new Date(lmp.getTime() + (c - 14) * DAY);
      const days = Math.floor((Date.now() - lmp.getTime()) / DAY);
      const out: Out[] = [{ label: 'Estimated due date', value: longDate(due) }, { label: 'Estimated conception', value: longDate(conc) }];
      if (days >= 0 && days < 300) out.push({ label: 'Pregnancy today', value: `${Math.floor(days / 7)} weeks ${days % 7} days` });
      return out;
    },
  },
  'ovulation': {
    fields: [{ key: 'lmp', label: 'First day of last period', type: 'date', def: 'today' }, N('cycle', 'Cycle length', '28', { suffix: 'days' })],
    compute: (v) => {
      const lmp = parseDate(v.lmp), c = num(v, 'cycle');
      if (c < 20 || c > 45) throw new Error('Cycle length is usually between 20 and 45 days.');
      const ov = new Date(lmp.getTime() + (c - 14) * DAY);
      const d = (n: number) => longDate(new Date(ov.getTime() + n * DAY));
      return [{ label: 'Estimated ovulation', value: d(0) }, { label: 'Fertile window', value: `${d(-5)} to ${d(1)}` }, { label: 'Next period', value: longDate(new Date(lmp.getTime() + c * DAY)) }];
    },
  },
  'heart-rate-zones': {
    fields: [N('age', 'Age', '35', { suffix: 'years' }), N('rest', 'Resting heart rate', '', { suffix: 'bpm', optional: true })],
    compute: (v) => {
      const max = 220 - num(v, 'age'), rest = opt(v, 'rest');
      const z = (lo: number, hi: number) => rest ? `${Math.round(rest + (max - rest) * lo)}–${Math.round(rest + (max - rest) * hi)} bpm` : `${Math.round(max * lo)}–${Math.round(max * hi)} bpm`;
      return [{ label: 'Maximum heart rate', value: `${max} bpm` }, { label: 'Zone 1 (50–60%, very light)', value: z(0.5, 0.6) }, { label: 'Zone 2 (60–70%, fat burn)', value: z(0.6, 0.7) }, { label: 'Zone 3 (70–80%, aerobic)', value: z(0.7, 0.8) }, { label: 'Zone 4 (80–90%, threshold)', value: z(0.8, 0.9) }, { label: 'Zone 5 (90–100%, maximum)', value: z(0.9, 1) }];
    },
  },
  'pace': {
    fields: [N('dist', 'Distance', '10'), sel('u', 'Unit', 'km', [['km', 'kilometers'], ['mi', 'miles']]), { key: 't', label: 'Finish time (h:mm:ss)', def: '0:55:00', type: 'text' }],
    compute: (v) => {
      const d = pos(num(v, 'dist'), 'Distance'), s = dur(v.t);
      const km = v.u === 'mi' ? d * 1.609344 : d;
      return [{ label: 'Pace per km', value: `${paceStr(s / km)} /km` }, { label: 'Pace per mile', value: `${paceStr((s / km) * 1.609344)} /mi` }, { label: 'Speed', value: `${round(km / (s / 3600), 2)} km/h (${round(km / 1.609344 / (s / 3600), 2)} mph)` }];
    },
  },
  'protein-intake': {
    fields: [UNITS, N('w', 'Body weight', '70'), sel('goal', 'Activity and goal', '1.2', [['0.8', 'Sedentary adult (0.8 g/kg)'], ['1.2', 'Active (1.2 g/kg)'], ['1.6', 'Building muscle (1.6 g/kg)'], ['2.0', 'Cutting while lifting (2.0 g/kg)']])],
    compute: (v) => {
      const g = lbs(v, 'w') * Number(v.goal);
      return [{ label: 'Protein per day', value: `${round(g, 0)} g` }, { label: 'Per meal (3 meals)', value: `${round(g / 3, 0)} g` }, { label: 'Calories from protein', value: `${round(g * 4, 0)} kcal` }];
    },
  },
  'one-rep-max': {
    fields: [N('w', 'Weight lifted', '80'), N('reps', 'Repetitions', '5')],
    compute: (v) => {
      const w = num(v, 'w'), r = num(v, 'reps');
      if (r < 1 || r > 12) throw new Error('Use a set of 1 to 12 reps. Estimates get unreliable above 12.');
      const epley = r === 1 ? w : w * (1 + r / 30), brzycki = w * (36 / (37 - r));
      const orm = (epley + brzycki) / 2;
      return [{ label: 'Estimated one-rep max', value: round(orm, 1) }, { label: 'Epley formula', value: round(epley, 1) }, { label: 'Brzycki formula', value: round(brzycki, 1) }, { label: '90% / 80% / 70%', value: `${round(orm * 0.9, 1)} / ${round(orm * 0.8, 1)} / ${round(orm * 0.7, 1)}` }];
    },
  },
  'sleep': {
    fields: [sel('mode', 'I want to', 'wake', [['wake', 'Wake up at a set time'], ['bed', 'Go to bed now or at a set time']]), { key: 't', label: 'Time', type: 'time', def: '07:00' }],
    compute: (v) => {
      const t = time(v.t), fall = 15;
      const times = [6, 5, 4, 3].map((c) => (v.mode === 'wake' ? clock(t - c * 90 - fall) : clock(t + fall + c * 90)));
      return [{ label: v.mode === 'wake' ? 'Go to bed at' : 'Wake up at', value: times.join(', ') }, { label: 'Based on', value: '90-minute sleep cycles (6, 5, 4 or 3 cycles) plus 15 minutes to fall asleep' }];
    },
  },
  'waist-to-height': {
    fields: [UNITS, N('waist', 'Waist circumference', '80'), N('h', 'Height', '170')],
    compute: (v) => {
      const r = cms(v, 'waist') / pos(cms(v, 'h'), 'Height');
      return [{ label: 'Waist-to-height ratio', value: round(r, 3) }, { label: 'Assessment', value: r < 0.4 ? 'Below 0.4: possibly underweight' : r < 0.5 ? 'Healthy: below 0.5' : r < 0.6 ? 'Increased risk: 0.5 to 0.6' : 'High risk: 0.6 or above' }];
    },
  },
  'lean-body-mass': {
    fields: [UNITS, SEX, N('w', 'Weight', '70'), N('h', 'Height', '175')],
    compute: (v) => {
      const kg = lbs(v, 'w'), h = cms(v, 'h'), m = v.sex === 'm';
      const boer = m ? 0.407 * kg + 0.267 * h - 19.2 : 0.252 * kg + 0.473 * h - 48.3;
      const james = m ? 1.1 * kg - 128 * (kg / h) ** 2 : 1.07 * kg - 148 * (kg / h) ** 2;
      return [{ label: 'Lean body mass (Boer)', value: `${round(toW(v, boer), 1)} ${wUnit(v)}` }, { label: 'Lean body mass (James)', value: `${round(toW(v, james), 1)} ${wUnit(v)}` }, { label: 'Estimated body fat', value: pct((1 - boer / kg) * 100, 1) }];
    },
  },
  'calories-burned': {
    fields: [UNITS, N('w', 'Body weight', '70'), sel('act', 'Activity', '9.8', [['3.5', 'Walking, moderate (3.5 MET)'], ['5', 'Walking, brisk (5 MET)'], ['7', 'Jogging (7 MET)'], ['9.8', 'Running 6 mph / 9.7 km/h (9.8 MET)'], ['11.5', 'Running 7.5 mph / 12 km/h (11.5 MET)'], ['7.5', 'Cycling, moderate (7.5 MET)'], ['6', 'Swimming, leisure (6 MET)'], ['8', 'Swimming, laps (8 MET)'], ['5', 'Weight training (5 MET)'], ['7', 'Dancing, aerobic (7 MET)'], ['8.8', 'Jump rope, moderate (8.8 MET)'], ['3', 'Yoga, hatha (3 MET)'], ['4', 'Gardening (4 MET)']]), N('min', 'Duration', '30', { suffix: 'minutes' })],
    compute: (v) => {
      const kcal = (Number(v.act) * 3.5 * lbs(v, 'w') * num(v, 'min')) / 200;
      return [{ label: 'Calories burned', value: `${round(kcal, 0)} kcal` }, { label: 'Per hour', value: `${round((kcal / num(v, 'min')) * 60, 0)} kcal` }];
    },
  },
  // ---------------- maths ----------------
  'fraction': {
    fields: [{ key: 'a', label: 'First fraction', type: 'text', def: '1/2' }, sel('op', 'Operation', '+', [['+', 'Add (+)'], ['-', 'Subtract (−)'], ['*', 'Multiply (×)'], ['/', 'Divide (÷)']]), { key: 'b', label: 'Second fraction', type: 'text', def: '1/3' }],
    compute: (v) => {
      const [a, b] = parseFrac(v.a), [c, d] = parseFrac(v.b);
      let r: [bigint, bigint];
      if (v.op === '+') r = [a * d + c * b, b * d];
      else if (v.op === '-') r = [a * d - c * b, b * d];
      else if (v.op === '*') r = [a * c, b * d];
      else { if (c === 0n) throw new Error('You cannot divide by zero.'); r = [a * d, b * c]; }
      return [{ label: 'Result', value: fracText(r) }, { label: 'Decimal', value: sig(Number(r[0]) / Number(r[1])) }];
    },
  },
  'ratio': {
    fields: [N('a', 'A', '3'), N('b', 'B', '4'), N('c', 'C', '9'), { key: 'note', label: 'Solves A : B = C : X', type: 'select', def: 'x', options: [['x', 'Find X']] }],
    compute: (v) => {
      const a = num(v, 'a'), b = num(v, 'b'), c = num(v, 'c');
      if (a === 0) throw new Error('A cannot be zero.');
      const x = (b * c) / a;
      return [{ label: 'X', value: sig(x) }, { label: 'Ratio', value: `${sig(a)} : ${sig(b)} = ${sig(c)} : ${sig(x)}` }, { label: 'Simplified A : B', value: Number.isInteger(a) && Number.isInteger(b) ? (() => { const g = Number(gcd(BigInt(a), BigInt(b))); return `${a / g} : ${b / g}`; })() : `1 : ${sig(b / a)}` }];
    },
  },
  'quadratic': {
    fields: [N('a', 'a', '1'), N('b', 'b', '-3'), N('c', 'c', '2')],
    compute: (v) => {
      const a = num(v, 'a'), b = num(v, 'b'), c = num(v, 'c');
      if (a === 0) { if (b === 0) throw new Error('With a = 0 and b = 0 there is no x to solve for.'); return [{ label: 'x (linear equation)', value: sig(-c / b) }]; }
      const D = b * b - 4 * a * c;
      const vx = -b / (2 * a);
      const vertex = { label: 'Vertex', value: `(${sig(vx)}, ${sig(a * vx * vx + b * vx + c)})` };
      if (D > 0) return [{ label: 'x₁', value: sig((-b + Math.sqrt(D)) / (2 * a)) }, { label: 'x₂', value: sig((-b - Math.sqrt(D)) / (2 * a)) }, { label: 'Discriminant', value: sig(D) }, vertex];
      if (D === 0) return [{ label: 'x (double root)', value: sig(vx) }, { label: 'Discriminant', value: '0' }, vertex];
      const im = Math.sqrt(-D) / (2 * a);
      return [{ label: 'x₁', value: `${sig(vx)} + ${sig(Math.abs(im))}i` }, { label: 'x₂', value: `${sig(vx)} − ${sig(Math.abs(im))}i` }, { label: 'Discriminant', value: `${sig(D)} (no real roots)` }, vertex];
    },
  },
  'exponent': {
    fields: [N('b', 'Base', '2'), N('e', 'Exponent', '10')],
    compute: (v) => {
      const b = num(v, 'b'), e = num(v, 'e'), r = b ** e;
      if (Number.isNaN(r)) throw new Error('A negative base with a fractional exponent has no real answer.');
      const exact = Number.isInteger(b) && Number.isInteger(e) && e >= 0 && e <= 2000 ? big(BigInt(b) ** BigInt(e)) : null;
      if (!Number.isFinite(r) && !exact) throw new Error('The result is too large to show. Try a smaller exponent.');
      const digits = exact?.replace(/[^\d]/g, '');
      const sci = Number.isFinite(r) ? r.toExponential(8).replace(/\.?0+e/, 'e') : `${digits![0]}.${digits!.slice(1, 9)}e+${digits!.length - 1}`.replace(/\.?0+e/, 'e');
      return [{ label: 'Result', value: exact && exact.length < 400 ? exact : Number.isFinite(r) ? sig(r, 12) : `${digits!.length.toLocaleString('en-US')}-digit number` }, { label: 'Scientific notation', value: sci }];
    },
  },
  'root': {
    fields: [N('x', 'Number', '144'), N('n', 'Root (2 = square, 3 = cube)', '2')],
    compute: (v) => {
      const x = num(v, 'x'), n = num(v, 'n');
      if (n === 0) throw new Error('The root degree cannot be zero.');
      if (x < 0 && !(Number.isInteger(n) && n % 2 === 1)) throw new Error('Even roots of negative numbers are not real numbers.');
      const r = x < 0 ? -((-x) ** (1 / n)) : x ** (1 / n);
      return [{ label: 'Root', value: sig(r, 12) }, { label: 'Is it a whole number?', value: Number.isInteger(Number(r.toPrecision(12))) ? 'Yes, a perfect power' : 'No' }];
    },
  },
  'logarithm': {
    fields: [N('x', 'Number', '1000'), N('b', 'Base', '10')],
    compute: (v) => {
      const x = num(v, 'x'), b = num(v, 'b');
      if (x <= 0) throw new Error('Logarithms are only defined for positive numbers.');
      if (b <= 0 || b === 1) throw new Error('The base must be positive and not equal to 1.');
      return [{ label: `log base ${sig(b)}`, value: sig(Math.log(x) / Math.log(b), 12) }, { label: 'Natural log (ln)', value: sig(Math.log(x), 12) }, { label: 'log₁₀', value: sig(Math.log10(x), 12) }, { label: 'log₂', value: sig(Math.log2(x), 12) }];
    },
  },
  'factorial': {
    fields: [N('n', 'n', '20')],
    compute: (v) => {
      const n = int(v, 'n', 'n');
      if (n > 1000) throw new Error('Enter a number up to 1000.');
      const f = fact(n), s = f.toString();
      return [{ label: `${n}!`, value: s.length > 60 ? `${s.slice(0, 1)}.${s.slice(1, 12)} × 10^${s.length - 1}` : big(f) }, { label: 'Number of digits', value: String(s.length) }];
    },
  },
  'permutation-combination': {
    fields: [N('n', 'Total items (n)', '10'), N('r', 'Items chosen (r)', '3')],
    compute: (v) => {
      const n = int(v, 'n', 'n'), r = int(v, 'r', 'r');
      if (r > n) throw new Error('r cannot be larger than n.');
      if (n > 10000) throw new Error('Enter n up to 10,000.');
      const p = nPr(n, r), c = p / fact(r);
      const t = (x: bigint) => { const s = x.toString(); return s.length > 40 ? `${s[0]}.${s.slice(1, 10)} × 10^${s.length - 1}` : big(x); };
      return [{ label: 'Combinations C(n, r): order does not matter', value: t(c) }, { label: 'Permutations P(n, r): order matters', value: t(p) }, { label: 'With repetition (n^r)', value: t(BigInt(n) ** BigInt(r)) }];
    },
  },
  'prime-factorization': {
    fields: [N('n', 'Whole number', '360')],
    compute: (v) => {
      const n = int(v, 'n', 'The number');
      if (n < 2) throw new Error('Enter a whole number of 2 or more.');
      if (n > 9007199254740991) throw new Error('Enter a number up to 9,007,199,254,740,991.');
      const f = factorize(n);
      const divisors = f.reduce((s, [, e]) => s * (e + 1), 1);
      return [{ label: 'Prime?', value: f.length === 1 && f[0][1] === 1 ? 'Yes, it is prime' : 'No' }, { label: 'Prime factorization', value: f.map(([p, e]) => (e > 1 ? `${p}^${e}` : String(p))).join(' × ') }, { label: 'Number of divisors', value: String(divisors) }];
    },
  },
  'mean-median-mode': {
    fields: [{ key: 'list', label: 'Numbers (separate with commas, spaces or new lines)', type: 'list', def: '3, 7, 7, 2, 9, 10, 4' }],
    compute: (v) => {
      const a = list(v.list);
      const counts = new Map<number, number>();
      a.forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1));
      const top = Math.max(...counts.values());
      const modes = top === 1 ? 'No mode (every value appears once)' : [...counts].filter(([, c]) => c === top).map(([x]) => sig(x)).join(', ');
      return [{ label: 'Mean', value: sig(mean(a)) }, { label: 'Median', value: sig(median(a)) }, { label: 'Mode', value: modes }, { label: 'Range', value: sig(Math.max(...a) - Math.min(...a)) }, { label: 'Count / Sum', value: `${a.length} / ${sig(a.reduce((s, x) => s + x, 0))}` }];
    },
  },
  'weighted-average': {
    fields: [{ key: 'vals', label: 'Values', type: 'list', def: '85, 92, 78' }, { key: 'wts', label: 'Weights (same order)', type: 'list', def: '30, 50, 20' }],
    compute: (v) => {
      const x = list(v.vals), w = list(v.wts);
      if (x.length !== w.length) throw new Error(`You entered ${x.length} values but ${w.length} weights. They must match.`);
      const sw = w.reduce((s, y) => s + y, 0);
      if (sw === 0) throw new Error('The weights add up to zero.');
      return [{ label: 'Weighted average', value: sig(x.reduce((s, y, i) => s + y * w[i], 0) / sw) }, { label: 'Simple average', value: sig(mean(x)) }, { label: 'Total weight', value: sig(sw) }];
    },
  },
  'percent-error': {
    fields: [N('obs', 'Measured value', '9.6'), N('true', 'True (accepted) value', '9.81')],
    compute: (v) => {
      const o = num(v, 'obs'), t = num(v, 'true');
      if (t === 0) throw new Error('The true value cannot be zero.');
      return [{ label: 'Percent error', value: pct((Math.abs(o - t) / Math.abs(t)) * 100, 3) }, { label: 'Absolute error', value: sig(Math.abs(o - t)) }];
    },
  },
  'slope': {
    fields: [N('x1', 'x₁', '1'), N('y1', 'y₁', '2'), N('x2', 'x₂', '4'), N('y2', 'y₂', '8')],
    compute: (v) => {
      const x1 = num(v, 'x1'), y1 = num(v, 'y1'), x2 = num(v, 'x2'), y2 = num(v, 'y2');
      const dx = x2 - x1, dy = y2 - y1;
      const d = Math.hypot(dx, dy);
      const out: Out[] = dx === 0 ? [{ label: 'Slope', value: 'Undefined (vertical line)' }, { label: 'Equation', value: `x = ${sig(x1)}` }]
        : [{ label: 'Slope (m)', value: sig(dy / dx) }, { label: 'Equation', value: `y = ${sig(dy / dx)}x ${y1 - (dy / dx) * x1 < 0 ? '−' : '+'} ${sig(Math.abs(y1 - (dy / dx) * x1))}` }, { label: 'Angle', value: `${round((Math.atan2(dy, dx) * 180) / Math.PI, 3)}°` }];
      return [...out, { label: 'Distance between points', value: sig(d) }, { label: 'Midpoint', value: `(${sig((x1 + x2) / 2)}, ${sig((y1 + y2) / 2)})` }];
    },
  },
  'triangle-area': {
    fields: [N('a', 'Side a', '3'), N('b', 'Side b', '4'), N('c', 'Side c', '5')],
    compute: (v) => {
      const [a, b, c] = ['a', 'b', 'c'].map((k) => pos(num(v, k), 'Each side'));
      if (a + b <= c || a + c <= b || b + c <= a) throw new Error('These sides cannot form a triangle: each side must be shorter than the other two combined.');
      const s = (a + b + c) / 2, area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
      const ang = (x: number, y: number, z: number) => round((Math.acos((y * y + z * z - x * x) / (2 * y * z)) * 180) / Math.PI, 2);
      const sorted = [a, b, c].sort((x, y) => x - y);
      const kind = Math.abs(sorted[0] ** 2 + sorted[1] ** 2 - sorted[2] ** 2) < 1e-9 * sorted[2] ** 2 ? 'Right' : sorted[0] ** 2 + sorted[1] ** 2 > sorted[2] ** 2 ? 'Acute' : 'Obtuse';
      return [{ label: 'Area (Heron\'s formula)', value: sig(area) }, { label: 'Perimeter', value: sig(2 * s) }, { label: 'Angles A, B, C', value: `${ang(a, b, c)}°, ${ang(b, a, c)}°, ${ang(c, a, b)}°` }, { label: 'Type', value: `${kind}, ${a === b && b === c ? 'equilateral' : a === b || b === c || a === c ? 'isosceles' : 'scalene'}` }];
    },
  },
  'volume': {
    fields: [sel('shape', 'Shape', 'cylinder', [['box', 'Box (cuboid)'], ['cube', 'Cube'], ['cylinder', 'Cylinder'], ['sphere', 'Sphere'], ['cone', 'Cone'], ['pyramid', 'Square pyramid']]),
      N('a', 'Length / side / radius', '3'), N('b', 'Width', '4', { when: (v) => v.shape === 'box' }), N('h', 'Height', '10', { when: (v) => !['cube', 'sphere'].includes(v.shape) })],
    compute: (v) => {
      const a = pos(num(v, 'a'), 'Size'), h = ['cube', 'sphere'].includes(v.shape) ? 0 : pos(num(v, 'h'), 'Height');
      const [vol, surf] = v.shape === 'box' ? (() => { const b = pos(num(v, 'b'), 'Width'); return [a * b * h, 2 * (a * b + a * h + b * h)]; })()
        : v.shape === 'cube' ? [a ** 3, 6 * a * a]
        : v.shape === 'cylinder' ? [Math.PI * a * a * h, 2 * Math.PI * a * (a + h)]
        : v.shape === 'sphere' ? [(4 / 3) * Math.PI * a ** 3, 4 * Math.PI * a * a]
        : v.shape === 'cone' ? [(Math.PI * a * a * h) / 3, Math.PI * a * (a + Math.hypot(a, h))]
        : [(a * a * h) / 3, a * a + 2 * a * Math.hypot(a / 2, h)];
      return [{ label: 'Volume', value: sig(vol, 8) }, { label: 'Surface area', value: sig(surf, 8) }, { label: 'If units are cm: liters', value: sig(vol / 1000, 6) }];
    },
  },
  'area': {
    fields: [sel('shape', 'Shape', 'rectangle', [['rectangle', 'Rectangle'], ['square', 'Square'], ['triangle', 'Triangle (base × height)'], ['trapezoid', 'Trapezoid'], ['parallelogram', 'Parallelogram'], ['ellipse', 'Ellipse']]),
      N('a', 'Length / side / base / semi-axis a', '8'), N('b', 'Width / height / semi-axis b', '5', { when: (v) => v.shape !== 'square' }), N('c', 'Second base', '4', { when: (v) => v.shape === 'trapezoid' }), N('h', 'Height', '3', { when: (v) => v.shape === 'trapezoid' })],
    compute: (v) => {
      const a = pos(num(v, 'a'), 'Size');
      const area = v.shape === 'square' ? a * a : v.shape === 'rectangle' || v.shape === 'parallelogram' ? a * pos(num(v, 'b'), 'Size') : v.shape === 'triangle' ? (a * pos(num(v, 'b'), 'Height')) / 2
        : v.shape === 'ellipse' ? Math.PI * a * pos(num(v, 'b'), 'Size') : ((a + pos(num(v, 'c'), 'Second base')) / 2) * pos(num(v, 'h'), 'Height');
      return [{ label: 'Area', value: sig(area, 8) }];
    },
  },
  'z-score': {
    fields: [N('x', 'Value (x)', '85'), N('mu', 'Mean (μ)', '70'), N('sd', 'Standard deviation (σ)', '10')],
    compute: (v) => {
      const z = (num(v, 'x') - num(v, 'mu')) / pos(num(v, 'sd'), 'Standard deviation');
      // Normal CDF via the Abramowitz–Stegun erf approximation (error < 1.5e-7).
      const erf = (x: number) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
      const p = 0.5 * (1 + erf(z / Math.SQRT2));
      return [{ label: 'z-score', value: round(z, 4) }, { label: 'Percentile (below x)', value: pct(p * 100, 2) }, { label: 'Probability above x', value: round(1 - p, 4) }];
    },
  },
  'rounding': {
    fields: [N('x', 'Number', '3.14159'), N('dp', 'Decimal places', '2'), sel('mode', 'Rounding', 'half-up', [['half-up', 'Round half up'], ['half-even', 'Round half to even (banker\'s)'], ['up', 'Round up (ceiling)'], ['down', 'Round down (floor)'], ['trunc', 'Truncate (toward zero)']])],
    compute: (v) => {
      const x = num(v, 'x'), d = int(v, 'dp', 'Decimal places');
      if (d > 15) throw new Error('Use up to 15 decimal places.');
      const f = 10 ** d, y = Number((x * f).toPrecision(15));
      const r = v.mode === 'up' ? Math.ceil(y) : v.mode === 'down' ? Math.floor(y) : v.mode === 'trunc' ? Math.trunc(y)
        : v.mode === 'half-even' ? (Math.abs(y % 1) === 0.5 ? (Math.floor(y) % 2 === 0 ? Math.floor(y) : Math.ceil(y)) : Math.round(y)) : Math.sign(y) * Math.round(Math.abs(y));
      return [{ label: 'Rounded', value: (r / f).toFixed(d) }, { label: 'To nearest whole number', value: String(Math.round(x)) }];
    },
  },
  'scientific-notation': {
    fields: [N('x', 'Number', '0.000123')],
    compute: (v) => {
      const x = num(v, 'x');
      if (x === 0) return [{ label: 'Scientific notation', value: '0' }];
      const e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e;
      const eng = Math.floor(e / 3) * 3;
      return [{ label: 'Scientific notation', value: `${sig(m, 10)} × 10^${e}` }, { label: 'E notation', value: x.toExponential() }, { label: 'Engineering notation', value: `${sig(x / 10 ** eng, 10)} × 10^${eng}` }, { label: 'Decimal', value: x.toLocaleString('en-US', { maximumSignificantDigits: 21 }) }];
    },
  },
  'modulo': {
    fields: [N('a', 'Dividend (a)', '17'), N('b', 'Divisor (n)', '5')],
    compute: (v) => {
      const a = num(v, 'a'), b = num(v, 'b');
      if (b === 0) throw new Error('You cannot divide by zero.');
      return [{ label: 'a mod n', value: sig(((a % b) + b) % b) }, { label: 'Remainder (truncated, like JavaScript and C)', value: sig(a % b) }, { label: 'Quotient', value: sig(Math.floor(a / b)) }];
    },
  },
  'roman-numerals': {
    fields: [{ key: 'x', label: 'Number or Roman numeral', type: 'text', def: '2026' }],
    compute: (v) => {
      const t = v.x?.trim();
      if (!t) throw new Incomplete('x');
      if (/^\d+$/.test(t)) {
        const n = Number(t);
        if (n < 1 || n > 3999) throw new Error('Standard Roman numerals cover 1 to 3999.');
        return [{ label: 'Roman numeral', value: toRoman(n) }];
      }
      return [{ label: 'Number', value: String(fromRoman(t)) }];
    },
  },
  'probability': {
    fields: [N('pa', 'Probability of A', '0.5'), N('pb', 'Probability of B', '0.3')],
    compute: (v) => {
      const a = num(v, 'pa'), b = num(v, 'pb');
      if (a < 0 || a > 1 || b < 0 || b > 1) throw new Error('Probabilities are between 0 and 1. For percentages, divide by 100.');
      return [{ label: 'A and B (independent)', value: round(a * b, 6) }, { label: 'A or B', value: round(a + b - a * b, 6) }, { label: 'Not A', value: round(1 - a, 6) }, { label: 'Exactly one of A or B', value: round(a + b - 2 * a * b, 6) }, { label: 'Neither A nor B', value: round((1 - a) * (1 - b), 6) }];
    },
  },
  // ---------------- home and school ----------------
  'paint': {
    fields: [N('w', 'Total wall width (perimeter)', '14', { suffix: 'm or ft' }), N('h', 'Wall height', '2.5'), N('doors', 'Doors', '1', { optional: true }), N('wins', 'Windows', '2', { optional: true }), N('coats', 'Coats', '2'), sel('sys', 'Units', 'metric', [['metric', 'Metric (m, liters)'], ['us', 'US (ft, gallons)']])],
    compute: (v) => {
      const us = v.sys === 'us';
      const area = num(v, 'w') * num(v, 'h') - (opt(v, 'doors') ?? 0) * (us ? 21 : 1.9) - (opt(v, 'wins') ?? 0) * (us ? 15 : 1.4);
      if (area <= 0) throw new Error('The doors and windows take up more area than the walls.');
      const amt = (area * num(v, 'coats')) / (us ? 350 : 10);
      return [{ label: 'Paint needed', value: `${round(amt, 1)} ${us ? 'gallons' : 'liters'}` }, { label: 'Paintable area', value: `${round(area, 1)} ${us ? 'ft²' : 'm²'}` }, { label: 'Coverage assumed', value: us ? '350 ft² per gallon' : '10 m² per liter' }];
    },
  },
  'concrete': {
    fields: [sel('sys', 'Units', 'metric', [['metric', 'Metric (meters)'], ['us', 'US (feet)']]), N('l', 'Length', '3'), N('w', 'Width', '3'), N('d', 'Thickness', '0.1'), N('waste', 'Extra for waste', '10', { suffix: '%', optional: true })],
    compute: (v) => {
      const us = v.sys === 'us', vol = num(v, 'l') * num(v, 'w') * num(v, 'd') * (1 + (opt(v, 'waste') ?? 0) / 100);
      const m3 = us ? vol * 0.0283168 : vol;
      return [{ label: 'Concrete volume', value: us ? `${round(vol / 27, 2)} cubic yards` : `${round(m3, 3)} m³` }, { label: 'In the other unit', value: us ? `${round(m3, 3)} m³` : `${round(m3 * 1.30795, 2)} cubic yards` }, { label: '20 kg / 40 lb bags of premix', value: `${Math.ceil(m3 / 0.0094)} bags of 20 kg, or ${Math.ceil(m3 / 0.0084)} bags of 40 lb` }];
    },
  },
  'flooring': {
    fields: [N('l', 'Room length', '5'), N('w', 'Room width', '4'), N('box', 'Coverage per box', '2.2', { suffix: 'm² or ft²' }), N('waste', 'Extra for cuts and waste', '10', { suffix: '%' }), N('price', 'Price per box', '', { optional: true })],
    compute: (v) => {
      const area = num(v, 'l') * num(v, 'w'), need = area * (1 + num(v, 'waste') / 100), boxes = Math.ceil(need / pos(num(v, 'box'), 'Coverage'));
      const out: Out[] = [{ label: 'Boxes needed', value: String(boxes) }, { label: 'Floor area', value: round(area, 2) }, { label: 'Area with waste', value: round(need, 2) }];
      const p = opt(v, 'price');
      if (p !== null) out.push({ label: 'Total cost', value: money(boxes * p) });
      return out;
    },
  },
  'gpa': {
    fields: [{ key: 'grades', label: 'Letter grades (A, B+, C-…) or grade points', type: 'list', def: 'A, B+, A-, B' }, { key: 'credits', label: 'Credits for each course (same order)', type: 'list', def: '3, 4, 3, 2' }],
    compute: (v) => {
      const g = (v.grades ?? '').split(/[\s,;]+/).filter(Boolean);
      if (!g.length) throw new Incomplete('grades');
      const pts = g.map((x) => { const l = LETTER.find(([k]) => k === x.toUpperCase()); if (l) return l[1]; const n = Number(x); if (Number.isFinite(n) && n >= 0 && n <= 4.3) return n; throw new Error(`"${x}" is not a letter grade or a 0–4.3 grade point.`); });
      const cr = list(v.credits);
      if (cr.length !== pts.length) throw new Error(`You entered ${pts.length} grades and ${cr.length} credit values. They must match.`);
      const tc = cr.reduce((s, c) => s + c, 0);
      if (tc <= 0) throw new Error('Total credits must be more than zero.');
      return [{ label: 'GPA', value: round(pts.reduce((s, p, i) => s + p * cr[i], 0) / tc, 2) }, { label: 'Total credits', value: sig(tc) }, { label: 'Quality points', value: round(pts.reduce((s, p, i) => s + p * cr[i], 0), 2) }];
    },
  },
  'final-grade': {
    fields: [N('cur', 'Current grade', '82', { suffix: '%' }), N('want', 'Grade you want', '85', { suffix: '%' }), N('wt', 'Final exam weight', '30', { suffix: '%' })],
    compute: (v) => {
      const c = num(v, 'cur'), g = num(v, 'want'), w = num(v, 'wt') / 100;
      if (w <= 0 || w > 1) throw new Error('The final exam weight must be between 1 and 100 percent.');
      const need = (g - c * (1 - w)) / w;
      return [{ label: 'Score needed on the final', value: pct(need, 1) }, { label: 'Verdict', value: need > 100 ? 'Not reachable without extra credit.' : need <= 0 ? 'You already have it, even with a zero on the final.' : 'Reachable.' }];
    },
  },
  'dog-age': {
    fields: [N('age', 'Dog age', '5', { suffix: 'years' }), sel('size', 'Size', 'medium', [['small', 'Small (under 9 kg / 20 lb)'], ['medium', 'Medium (9–23 kg / 20–50 lb)'], ['large', 'Large (over 23 kg / 50 lb)']])],
    compute: (v) => {
      const a = num(v, 'age');
      if (a < 0 || a > 30) throw new Error('Enter an age between 0 and 30.');
      const per = { small: 4, medium: 5, large: 6 }[v.size as 'small'] ?? 5;
      const human = a <= 1 ? a * 15 : a <= 2 ? 15 + (a - 1) * 9 : 24 + (a - 2) * per;
      const dna = a > 0 ? 16 * Math.log(a) + 31 : 0;
      return [{ label: 'Human years (AVMA guideline)', value: round(human, 0) }, { label: 'Human years (DNA methylation study)', value: a >= 1 ? round(dna, 0) : 'Applies from age 1' }];
    },
  },
  // ---------------- dates ----------------
  'days-until': {
    fields: [{ key: 'to', label: 'Target date', type: 'date', def: 'today' }],
    compute: (v) => {
      const t = parseDate(v.to), now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      const d = Math.round((t.getTime() - today) / DAY);
      return [{ label: d >= 0 ? 'Days until' : 'Days since', value: plural(Math.abs(d), 'day') }, { label: 'Weeks', value: `${Math.floor(Math.abs(d) / 7)} weeks ${Math.abs(d) % 7} days` }, { label: 'Weekdays (Mon–Fri)', value: String(d >= 0 ? weekdaysBetween(new Date(today), t) : weekdaysBetween(t, new Date(today))) }, { label: 'Date', value: longDate(t) }];
    },
  },
  'day-of-week': {
    fields: [{ key: 'd', label: 'Date', type: 'date', def: 'today' }],
    compute: (v) => {
      const d = parseDate(v.d), [w, wy] = isoWeek(d), y = d.getUTCFullYear();
      const doy = Math.round((d.getTime() - Date.UTC(y, 0, 1)) / DAY) + 1;
      const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
      return [{ label: 'Day of the week', value: longDate(d).split(',')[0] }, { label: 'ISO week', value: `Week ${w} of ${wy}` }, { label: 'Day of the year', value: `${doy} of ${leap ? 366 : 365}` }, { label: 'Quarter', value: `Q${Math.floor(d.getUTCMonth() / 3) + 1}` }];
    },
  },
  'week-number': {
    fields: [{ key: 'd', label: 'Date', type: 'date', def: 'today' }],
    compute: (v) => {
      const d = parseDate(v.d), [w, wy] = isoWeek(d);
      const mon = new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * DAY);
      return [{ label: 'ISO week number', value: `Week ${w}` }, { label: 'Week-numbering year', value: String(wy) }, { label: 'Week runs', value: `${iso(mon)} to ${iso(new Date(mon.getTime() + 6 * DAY))}` }];
    },
  },
  'business-days': {
    fields: [{ key: 'a', label: 'Start date', type: 'date', def: 'today' }, N('n', 'Business days to add', '10')],
    compute: (v) => {
      let d = parseDate(v.a), n = int(v, 'n', 'Business days');
      if (n > 10000) throw new Error('Enter up to 10,000 days.');
      while (n > 0) { d = new Date(d.getTime() + DAY); if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) n--; }
      return [{ label: 'Result date', value: longDate(d) }, { label: 'Calendar days later', value: String(Math.round((d.getTime() - parseDate(v.a).getTime()) / DAY)) }, { label: 'Note', value: 'Skips Saturdays and Sundays. Public holidays are not excluded.' }];
    },
  },
  'leap-year': {
    fields: [N('y', 'Year', String(new Date().getFullYear()))],
    compute: (v) => {
      const y = int(v, 'y', 'The year');
      const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
      let next = y + 1;
      while (!((next % 4 === 0 && next % 100 !== 0) || next % 400 === 0)) next++;
      return [{ label: `Is ${y} a leap year?`, value: leap ? 'Yes, it has 366 days and February 29.' : 'No, it has 365 days.' }, { label: 'Next leap year', value: String(next) }];
    },
  },
  'months-between': {
    fields: [{ key: 'a', label: 'Start date', type: 'date', def: '2026-01-15' }, { key: 'b', label: 'End date', type: 'date', def: 'today' }],
    compute: (v) => {
      let a = parseDate(v.a), b = parseDate(v.b);
      if (a > b) [a, b] = [b, a];
      let m = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
      if (addMonths(a, m) > b) m--;
      const rest = Math.round((b.getTime() - addMonths(a, m).getTime()) / DAY);
      return [{ label: 'Whole months', value: String(m) }, { label: 'Months and days', value: `${plural(m, 'month')}, ${plural(rest, 'day')}` }, { label: 'Decimal months (approx.)', value: round((b.getTime() - a.getTime()) / DAY / 30.436875, 2) }];
    },
  },
};
