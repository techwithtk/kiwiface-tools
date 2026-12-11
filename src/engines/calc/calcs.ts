/** Pure calculator definitions. Inputs arrive as strings from the form. */

export interface Field {
  key: string;
  label: string;
  type?: 'number' | 'date' | 'time' | 'select' | 'list' | 'text';
  def: string; // 'today' is replaced with today's date by the UI
  options?: [string, string][];
  suffix?: string;
  optional?: boolean;
  when?: (v: Values) => boolean;
}
export interface Out { label: string; value: string }
export interface Calc { fields: Field[]; compute: (v: Values) => Out[] }
export type Values = Record<string, string>;

/** Thrown when a required input is still empty: the UI shows no result rather than an error. */
export class Incomplete extends Error {}

const blank = (s: string | undefined) => s === undefined || s.trim() === '';
export function num(v: Values, k: string): number {
  if (blank(v[k])) throw new Incomplete(k);
  const n = Number(v[k].replace(/,/g, '').trim());
  if (!Number.isFinite(n)) throw new Error('Enter numbers only, for example 12.5');
  return n;
}
export const opt = (v: Values, k: string): number | null => (blank(v[k]) ? null : num(v, k));
export const pos = (n: number, what: string) => { if (n <= 0) throw new Error(`${what} must be greater than zero.`); return n; };

/** Round half away from zero in decimal, so 3.525 -> 3.53 despite binary float error; never returns -0. */
export function roundTo(n: number, dp: number): number {
  const s = String(Math.abs(n));
  const r = s.includes('e') ? Number(Math.abs(n).toFixed(dp)) : Number(`${Math.round(Number(`${s}e${dp}`))}e-${dp}`);
  return (Math.sign(n) * r) || 0;
}
export function round(n: number, dp = 2): string {
  if (!Number.isFinite(n)) return '—';
  return roundTo(n, dp).toLocaleString('en-US', { maximumFractionDigits: dp });
}
export const money = (n: number) => (Number.isFinite(n) ? roundTo(n, 2).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—');
export const pct = (n: number, dp = 2) => `${round(n, dp)}%`;

export function list(s: string | undefined): number[] {
  if (blank(s)) throw new Incomplete('list');
  const parts = s!.split(/[\s,;]+/).filter(Boolean);
  const nums = parts.map(Number);
  const bad = parts.find((p, i) => !Number.isFinite(nums[i]));
  if (bad) throw new Error(`"${bad}" is not a number.`);
  return nums;
}

// ---------- dates (UTC, so daylight saving never shifts a day) ----------
export const DAY = 86400000;
export function parseDate(s: string | undefined): Date {
  if (blank(s)) throw new Incomplete('date');
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s!.trim());
  if (!m) throw new Error('Enter a date as YYYY-MM-DD.');
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) throw new Error(`${s!.trim()} is not a real date.`);
  return d;
}
export const iso = (d: Date) => d.toISOString().slice(0, 10);
const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const longDate = (d: Date) => `${WEEKDAY[d.getUTCDay()]}, ${d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}`;
export const plural = (n: number, w: string) => `${n.toLocaleString('en-US')} ${w}${n === 1 ? '' : 's'}`;

export function addMonths(d: Date, n: number): Date {
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + n, day = d.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(day, last)));
}

/** Calendar difference a -> b (a <= b) as years, months, days. */
export function ymd(a: Date, b: Date): { y: number; m: number; d: number } {
  let months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth());
  if (addMonths(a, months) > b) months--;
  const anchor = addMonths(a, months);
  return { y: Math.floor(months / 12), m: months % 12, d: Math.round((b.getTime() - anchor.getTime()) / DAY) };
}
export const ymdText = (x: { y: number; m: number; d: number }) => [plural(x.y, 'year'), plural(x.m, 'month'), plural(x.d, 'day')].join(', ');

export function weekdaysBetween(a: Date, b: Date): number {
  const days = Math.round((b.getTime() - a.getTime()) / DAY);
  let count = Math.floor(days / 7) * 5;
  for (let i = 0, d = a.getUTCDay(); i < days % 7; i++, d = (d + 1) % 7) if (d !== 0 && d !== 6) count++;
  return count;
}

// ---------- maths helpers ----------
const gcd2 = (a: bigint, b: bigint): bigint => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };

export function fraction(x: number, maxDen: number): [number, number] {
  // Best rational approximation via continued fractions (Stern-Brocot bounds).
  let [h0, h1, k0, k1] = [0, 1, 1, 0];
  let r = x;
  for (let i = 0; i < 64; i++) {
    const a = Math.floor(r);
    const [h2, k2] = [a * h1 + h0, a * k1 + k0];
    if (k2 > maxDen) break;
    [h0, h1, k0, k1] = [h1, h2, k1, k2];
    if (Math.abs(r - a) < 1e-12) break;
    r = 1 / (r - a);
  }
  return [h1, k1];
}

export function exactFraction(s: string): [bigint, bigint] {
  const m = /^\s*(-)?(\d*)(?:\.(\d+))?\s*$/.exec(s);
  if (!m || (!m[2] && !m[3])) throw new Error('Enter a decimal number such as 0.375');
  const dec = m[3] ?? '';
  let n = BigInt((m[2] || '0') + dec);
  let d = 10n ** BigInt(dec.length);
  const g = gcd2(n, d) || 1n;
  n /= g; d /= g;
  return [m[1] ? -n : n, d];
}

function mixed(n: number, d: number): string {
  if (d === 1) return String(n);
  const sign = n < 0 ? '-' : '';
  const a = Math.abs(n), w = Math.floor(a / d), r = a % d;
  return w ? `${sign}${w} ${r}/${d}` : `${sign}${r}/${d}`;
}

function amortize(principal: number, annualRate: number, months: number): number {
  const r = annualRate / 100 / 12;
  return r === 0 ? principal / months : (principal * r) / (1 - (1 + r) ** -months);
}

export const hhmm = (s: string | undefined): number => {
  if (blank(s)) throw new Incomplete('time');
  const m = /^(\d{1,2}):(\d{2})/.exec(s!);
  if (!m || +m[1] > 23 || +m[2] > 59) throw new Error('Enter a time as HH:MM.');
  return +m[1] * 60 + +m[2];
};

// ---------- the calculators ----------
export const N = (key: string, label: string, def = '', extra: Partial<Field> = {}): Field => ({ key, label, def, type: 'number', ...extra });

export const CALCS: Record<string, Calc> = {
  'percent-of': {
    fields: [N('p', 'Percentage', '20', { suffix: '%' }), N('n', 'Of number', '150')],
    compute: (v) => { const p = num(v, 'p'), n = num(v, 'n'); return [{ label: `${round(p, 6)}% of ${round(n, 6)}`, value: round((p / 100) * n, 6) }]; },
  },
  'what-percent': {
    fields: [N('x', 'Value', '30'), N('y', 'Is what percent of', '120')],
    compute: (v) => { const x = num(v, 'x'), y = num(v, 'y'); if (y === 0) throw new Error('The second number cannot be zero.'); return [{ label: `${round(x, 6)} is this percent of ${round(y, 6)}`, value: pct((x / y) * 100, 4) }]; },
  },
  'percent-change': {
    fields: [N('a', 'From (old value)', '80'), N('b', 'To (new value)', '100')],
    compute: (v) => {
      const a = num(v, 'a'), b = num(v, 'b');
      if (a === 0) throw new Error('The old value cannot be zero: a change from zero has no percentage.');
      const c = ((b - a) / Math.abs(a)) * 100;
      return [{ label: c >= 0 ? 'Percentage increase' : 'Percentage decrease', value: pct(Math.abs(c), 4) }, { label: 'Difference', value: round(b - a, 6) }];
    },
  },
  discount: {
    fields: [N('price', 'Original price', '80'), N('off', 'Discount', '25', { suffix: '%' })],
    compute: (v) => { const p = num(v, 'price'), d = num(v, 'off'); return [{ label: 'Price after discount', value: money(p * (1 - d / 100)) }, { label: 'You save', value: money((p * d) / 100) }]; },
  },
  tip: {
    fields: [N('bill', 'Bill amount', '64.50'), N('pct', 'Tip', '15', { suffix: '%' }), N('people', 'Split between', '1', { suffix: 'people' })],
    compute: (v) => {
      const b = num(v, 'bill'), t = num(v, 'pct'), p = pos(Math.floor(num(v, 'people')), 'Number of people');
      const tip = (b * t) / 100;
      return [{ label: 'Total per person', value: money((b + tip) / p) }, { label: 'Tip', value: money(tip) }, { label: 'Total', value: money(b + tip) }, { label: 'Tip per person', value: money(tip / p) }];
    },
  },
  'sales-tax': {
    fields: [N('price', 'Price before tax', '49.99'), N('rate', 'Sales tax rate', '8.25', { suffix: '%' })],
    compute: (v) => { const p = num(v, 'price'), r = num(v, 'rate'); return [{ label: 'Total with tax', value: money(p * (1 + r / 100)) }, { label: 'Tax', value: money((p * r) / 100) }]; },
  },
  vat: {
    fields: [N('amount', 'Amount', '100'), N('rate', 'VAT rate', '20', { suffix: '%' }),
      { key: 'mode', label: 'The amount', type: 'select', def: 'add', options: [['add', 'excludes VAT (add VAT)'], ['remove', 'includes VAT (remove VAT)']] }],
    compute: (v) => {
      const a = num(v, 'amount'), r = num(v, 'rate') / 100;
      const net = v.mode === 'remove' ? a / (1 + r) : a;
      return [{ label: 'Gross (with VAT)', value: money(net * (1 + r)) }, { label: 'Net (without VAT)', value: money(net) }, { label: 'VAT', value: money(net * r) }];
    },
  },
  bmi: {
    fields: [
      { key: 'sys', label: 'Units', type: 'select', def: 'metric', options: [['metric', 'Metric (kg, cm)'], ['us', 'US (lb, ft, in)']] },
      N('kg', 'Weight', '70', { suffix: 'kg', when: (v) => v.sys !== 'us' }),
      N('cm', 'Height', '175', { suffix: 'cm', when: (v) => v.sys !== 'us' }),
      N('lb', 'Weight', '160', { suffix: 'lb', when: (v) => v.sys === 'us' }),
      N('ft', 'Height', '5', { suffix: 'ft', when: (v) => v.sys === 'us' }),
      N('in', 'and', '9', { suffix: 'in', when: (v) => v.sys === 'us', optional: true }),
    ],
    compute: (v) => {
      const us = v.sys === 'us';
      const kg = pos(us ? num(v, 'lb') * 0.45359237 : num(v, 'kg'), 'Weight');
      const m = pos(us ? (num(v, 'ft') * 12 + (opt(v, 'in') ?? 0)) * 0.0254 : num(v, 'cm') / 100, 'Height');
      const bmi = kg / (m * m);
      const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy weight' : bmi < 30 ? 'Overweight' : 'Obesity';
      const [lo, hi] = [18.5 * m * m, 24.9 * m * m];
      const range = us ? `${round(lo / 0.45359237, 0)}–${round(hi / 0.45359237, 0)} lb` : `${round(lo, 1)}–${round(hi, 1)} kg`;
      return [{ label: 'BMI', value: round(bmi, 1) }, { label: 'Category', value: cat }, { label: 'Healthy weight for your height', value: range }];
    },
  },
  bmr: {
    fields: [
      { key: 'sex', label: 'Sex', type: 'select', def: 'female', options: [['female', 'Female'], ['male', 'Male']] },
      N('age', 'Age', '30', { suffix: 'years' }), N('kg', 'Weight', '70', { suffix: 'kg' }), N('cm', 'Height', '170', { suffix: 'cm' }),
      { key: 'act', label: 'Activity', type: 'select', def: '1.375', options: [['1.2', 'Sedentary (little exercise)'], ['1.375', 'Light (1–3 days/week)'], ['1.55', 'Moderate (3–5 days/week)'], ['1.725', 'Very active (6–7 days/week)'], ['1.9', 'Extra active (physical job)']] },
    ],
    compute: (v) => {
      const bmr = 10 * pos(num(v, 'kg'), 'Weight') + 6.25 * pos(num(v, 'cm'), 'Height') - 5 * num(v, 'age') + (v.sex === 'male' ? 5 : -161);
      const tdee = bmr * Number(v.act || 1.2);
      return [{ label: 'Calories to maintain weight', value: `${round(tdee, 0)} kcal/day` }, { label: 'BMR (at complete rest)', value: `${round(bmr, 0)} kcal/day` }, { label: 'To lose about 0.5 kg (1 lb) a week', value: `${round(tdee - 500, 0)} kcal/day` }];
    },
  },
  age: {
    fields: [{ key: 'born', label: 'Date of birth', type: 'date', def: '2000-01-01' }, { key: 'on', label: 'Age on', type: 'date', def: 'today' }],
    compute: (v) => {
      const a = parseDate(v.born), b = parseDate(v.on);
      if (b < a) throw new Error('The date of birth must be before the second date.');
      const x = ymd(a, b);
      const days = Math.round((b.getTime() - a.getTime()) / DAY);
      let next = new Date(Date.UTC(b.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate()));
      if (a.getUTCMonth() === 1 && a.getUTCDate() === 29 && next.getUTCMonth() !== 1) next = new Date(Date.UTC(b.getUTCFullYear(), 1, 28));
      if (next < b) next = addMonths(a, (b.getUTCFullYear() + 1 - a.getUTCFullYear()) * 12);
      const until = Math.round((next.getTime() - b.getTime()) / DAY);
      return [
        { label: 'Age', value: ymdText(x) },
        { label: 'Total', value: `${plural(days, 'day')} (${plural(Math.floor(days / 7), 'week')})` },
        { label: 'Next birthday', value: until === 0 ? 'Today! 🎂' : `in ${plural(until, 'day')}, on ${longDate(next)}` },
        { label: 'Born on a', value: WEEKDAY[a.getUTCDay()] },
      ];
    },
  },
  'date-diff': {
    fields: [{ key: 'a', label: 'Start date', type: 'date', def: 'today' }, { key: 'b', label: 'End date', type: 'date', def: '2027-12-31' }],
    compute: (v) => {
      let a = parseDate(v.a), b = parseDate(v.b);
      const neg = b < a;
      if (neg) [a, b] = [b, a];
      const days = Math.round((b.getTime() - a.getTime()) / DAY);
      return [
        { label: 'Days between', value: plural(days, 'day') + (neg ? ' (end is before start)' : '') },
        { label: 'In weeks', value: `${plural(Math.floor(days / 7), 'week')} and ${plural(days % 7, 'day')}` },
        { label: 'In years, months, days', value: ymdText(ymd(a, b)) },
        { label: 'Weekdays (Mon–Fri)', value: plural(weekdaysBetween(a, b), 'day') },
      ];
    },
  },
  'add-days': {
    fields: [{ key: 'd', label: 'Start date', type: 'date', def: 'today' }, N('n', 'Add (use a minus sign to subtract)', '30'),
      { key: 'unit', label: 'Unit', type: 'select', def: 'd', options: [['d', 'Days'], ['w', 'Weeks'], ['m', 'Months'], ['y', 'Years'], ['b', 'Business days (Mon–Fri)']] }],
    compute: (v) => {
      const d = parseDate(v.d), n = Math.trunc(num(v, 'n'));
      let out: Date;
      if (v.unit === 'm' || v.unit === 'y') out = addMonths(d, v.unit === 'y' ? n * 12 : n);
      else if (v.unit === 'b') {
        out = new Date(d);
        const step = n < 0 ? -1 : 1;
        for (let left = Math.abs(n); left > 0;) { out = new Date(out.getTime() + step * DAY); if (out.getUTCDay() % 6 !== 0) left--; }
      } else out = new Date(d.getTime() + n * (v.unit === 'w' ? 7 : 1) * DAY);
      return [{ label: 'Result', value: longDate(out) }, { label: 'ISO date', value: iso(out) }];
    },
  },
  'simple-interest': {
    fields: [N('p', 'Principal', '10000'), N('r', 'Annual interest rate', '5', { suffix: '%' }), N('t', 'Time', '3', { suffix: 'years' })],
    compute: (v) => { const p = num(v, 'p'), r = num(v, 'r'), t = num(v, 't'); const i = (p * r * t) / 100; return [{ label: 'Total amount', value: money(p + i) }, { label: 'Interest', value: money(i) }]; },
  },
  'compound-interest': {
    fields: [N('p', 'Initial deposit', '10000'), N('r', 'Annual interest rate', '6', { suffix: '%' }), N('t', 'Years', '10'),
      { key: 'n', label: 'Compounding', type: 'select', def: '12', options: [['1', 'Yearly'], ['2', 'Half-yearly'], ['4', 'Quarterly'], ['12', 'Monthly'], ['365', 'Daily']] },
      N('c', 'Monthly contribution', '0', { optional: true })],
    compute: (v) => {
      const p = num(v, 'p'), r = num(v, 'r') / 100, years = num(v, 't'), n = Number(v.n || 12), c = opt(v, 'c') ?? 0;
      if (years < 0 || years > 200) throw new Error('Enter between 0 and 200 years.');
      const monthly = (1 + r / n) ** (n / 12) - 1;
      let bal = p;
      const months = Math.round(years * 12);
      for (let i = 0; i < months; i++) bal = bal * (1 + monthly) + c;
      const paid = p + c * months;
      return [{ label: 'Final balance', value: money(bal) }, { label: 'Total deposited', value: money(paid) }, { label: 'Interest earned', value: money(bal - paid) }];
    },
  },
  loan: {
    fields: [N('a', 'Loan amount', '20000'), N('r', 'Annual interest rate', '7.5', { suffix: '%' }), N('y', 'Term', '5', { suffix: 'years' })],
    compute: (v) => {
      const a = pos(num(v, 'a'), 'Loan amount'), months = Math.round(pos(num(v, 'y'), 'Term') * 12);
      const m = amortize(a, num(v, 'r'), months);
      return [{ label: 'Monthly payment', value: money(m) }, { label: 'Total paid', value: money(m * months) }, { label: 'Total interest', value: money(m * months - a) }];
    },
  },
  mortgage: {
    fields: [N('price', 'Home price', '350000'), N('down', 'Down payment', '20', { suffix: '%' }), N('r', 'Interest rate', '6.5', { suffix: '%' }),
      N('y', 'Term', '30', { suffix: 'years' }), N('tax', 'Property tax per year', '0', { optional: true }), N('ins', 'Home insurance per year', '0', { optional: true })],
    compute: (v) => {
      const loan = pos(num(v, 'price') * (1 - num(v, 'down') / 100), 'Loan amount');
      const months = Math.round(pos(num(v, 'y'), 'Term') * 12);
      const pi = amortize(loan, num(v, 'r'), months);
      const extra = ((opt(v, 'tax') ?? 0) + (opt(v, 'ins') ?? 0)) / 12;
      return [{ label: 'Monthly payment', value: money(pi + extra) }, { label: 'Principal and interest', value: money(pi) }, { label: 'Loan amount', value: money(loan) }, { label: 'Total interest over the term', value: money(pi * months - loan) }];
    },
  },
  average: {
    fields: [{ key: 'xs', label: 'Numbers (separated by commas, spaces or new lines)', type: 'list', def: '4, 8, 15, 16, 23, 42' }],
    compute: (v) => {
      const xs = list(v.xs), s = [...xs].sort((a, b) => a - b), n = xs.length, sum = xs.reduce((a, b) => a + b, 0);
      const median = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
      const counts = new Map<number, number>();
      xs.forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1));
      const top = Math.max(...counts.values());
      const modes = [...counts].filter(([, c]) => c === top).map(([x]) => x);
      return [
        { label: 'Average (mean)', value: round(sum / n, 6) }, { label: 'Median', value: round(median, 6) },
        { label: 'Mode', value: top === 1 ? 'none (every value appears once)' : modes.map((m) => round(m, 6)).join(', ') },
        { label: 'Sum', value: round(sum, 6) }, { label: 'Count', value: String(n) },
        { label: 'Minimum / maximum', value: `${round(s[0], 6)} / ${round(s[n - 1], 6)}` }, { label: 'Range', value: round(s[n - 1] - s[0], 6) },
      ];
    },
  },
  stdev: {
    fields: [{ key: 'xs', label: 'Data set (separated by commas, spaces or new lines)', type: 'list', def: '2, 4, 4, 4, 5, 5, 7, 9' }],
    compute: (v) => {
      const xs = list(v.xs), n = xs.length, mean = xs.reduce((a, b) => a + b, 0) / n;
      const ss = xs.reduce((a, x) => a + (x - mean) ** 2, 0);
      return [
        { label: 'Sample standard deviation (s)', value: n > 1 ? round(Math.sqrt(ss / (n - 1)), 6) : 'needs 2 or more values' },
        { label: 'Population standard deviation (σ)', value: round(Math.sqrt(ss / n), 6) },
        { label: 'Sample variance (s²)', value: n > 1 ? round(ss / (n - 1), 6) : '—' },
        { label: 'Population variance (σ²)', value: round(ss / n, 6) },
        { label: 'Mean', value: round(mean, 6) }, { label: 'Count', value: String(n) },
      ];
    },
  },
  'gcd-lcm': {
    fields: [{ key: 'xs', label: 'Whole numbers (separated by commas or spaces)', type: 'list', def: '12, 18, 30' }],
    compute: (v) => {
      const xs = list(v.xs);
      if (xs.some((x) => !Number.isInteger(x))) throw new Error('Use whole numbers only.');
      if (xs.length < 2) throw new Error('Enter at least two numbers.');
      const big = xs.map((x) => BigInt(Math.abs(x)));
      const g = big.reduce(gcd2);
      const l = big.reduce((a, b) => (a === 0n || b === 0n ? 0n : (a / gcd2(a, b)) * b));
      return [{ label: 'Greatest common divisor (GCD)', value: g.toString() }, { label: 'Least common multiple (LCM)', value: l.toString() }];
    },
  },
  'decimal-to-fraction': {
    fields: [{ key: 'x', label: 'Decimal number', type: 'number', def: '0.375' }],
    compute: (v) => {
      if (blank(v.x)) throw new Incomplete('x');
      const [n, d] = exactFraction(v.x);
      const x = Number(v.x);
      const [an, ad] = fraction(Math.abs(x), 100);
      const approx = `${x < 0 ? '-' : ''}${an}/${ad}`;
      const exact = d === 1n ? n.toString() : `${n}/${d}`;
      const out: Out[] = [{ label: 'Fraction (simplified)', value: exact }];
      if (d !== 1n && Number(d) < 1e15) out.push({ label: 'Mixed number', value: mixed(Number(n), Number(d)) });
      if (`${approx}` !== exact && Math.abs(an / ad - Math.abs(x)) < 0.005) out.push({ label: 'Closest simple fraction (denominator ≤ 100)', value: `${approx} = ${round(an / ad * (x < 0 ? -1 : 1), 6)}` });
      return out;
    },
  },
  'fraction-to-decimal': {
    fields: [N('n', 'Numerator (top)', '3'), N('d', 'Denominator (bottom)', '8')],
    compute: (v) => {
      const n = num(v, 'n'), d = num(v, 'd');
      if (d === 0) throw new Error('The denominator cannot be zero.');
      return [{ label: 'Decimal', value: String(Number((n / d).toPrecision(12))) }, { label: 'Percent', value: pct((n / d) * 100, 6) }];
    },
  },
  'aspect-ratio': {
    fields: [N('w', 'Width', '1920', { suffix: 'px' }), N('h', 'Height', '1080', { suffix: 'px' }), N('nw', 'New width (optional)', '', { suffix: 'px', optional: true })],
    compute: (v) => {
      const w = pos(num(v, 'w'), 'Width'), h = pos(num(v, 'h'), 'Height');
      const out: Out[] = [];
      if (Number.isInteger(w) && Number.isInteger(h)) { const g = Number(gcd2(BigInt(w), BigInt(h))); out.push({ label: 'Aspect ratio', value: `${w / g}:${h / g}` }); }
      out.push({ label: 'As a decimal', value: `${round(w / h, 4)}:1` });
      const nw = opt(v, 'nw');
      if (nw) out.push({ label: `Height for width ${round(nw, 2)}`, value: round((nw * h) / w, 2) });
      return out;
    },
  },
  margin: {
    fields: [N('cost', 'Cost', '40'), N('price', 'Selling price', '65')],
    compute: (v) => {
      const c = num(v, 'cost'), p = pos(num(v, 'price'), 'Selling price');
      return [{ label: 'Profit', value: money(p - c) }, { label: 'Profit margin', value: pct(((p - c) / p) * 100) }, { label: 'Markup', value: c ? pct(((p - c) / c) * 100) : '—' }];
    },
  },
  roi: {
    fields: [N('a', 'Amount invested', '5000'), N('b', 'Amount returned (final value)', '7200'), N('y', 'Over how many years (optional)', '3', { optional: true })],
    compute: (v) => {
      const a = pos(num(v, 'a'), 'Amount invested'), b = num(v, 'b'), y = opt(v, 'y');
      const out: Out[] = [{ label: 'Return on investment (ROI)', value: pct(((b - a) / a) * 100) }, { label: b >= a ? 'Gain' : 'Loss', value: money(Math.abs(b - a)) }];
      if (y && y > 0 && b > 0) out.push({ label: 'Annualized return', value: pct(((b / a) ** (1 / y) - 1) * 100) });
      return out;
    },
  },
  cagr: {
    fields: [N('a', 'Starting value', '10000'), N('b', 'Ending value', '19000'), N('y', 'Number of years', '5')],
    compute: (v) => {
      const a = pos(num(v, 'a'), 'Starting value'), b = pos(num(v, 'b'), 'Ending value'), y = pos(num(v, 'y'), 'Years');
      return [{ label: 'CAGR', value: pct(((b / a) ** (1 / y) - 1) * 100) }, { label: 'Total growth', value: pct((b / a - 1) * 100) }];
    },
  },
  'average-speed': {
    fields: [N('dist', 'Distance', '42.195'), { key: 'u', label: 'Unit', type: 'select', def: 'km', options: [['km', 'Kilometers'], ['mi', 'Miles']] },
      N('h', 'Hours', '3'), N('m', 'Minutes', '30', { optional: true }), N('s', 'Seconds', '0', { optional: true })],
    compute: (v) => {
      const km = pos(num(v, 'dist'), 'Distance') * (v.u === 'mi' ? 1.609344 : 1);
      const hours = pos(num(v, 'h') + (opt(v, 'm') ?? 0) / 60 + (opt(v, 's') ?? 0) / 3600, 'Time');
      const pace = (perKm: number) => { const sec = Math.round(perKm * 3600); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
      return [{ label: 'Average speed', value: `${round(km / hours, 2)} km/h · ${round(km / 1.609344 / hours, 2)} mph` },
        { label: 'Pace', value: `${pace(hours / km)} min/km · ${pace(hours / (km / 1.609344))} min/mile` }];
    },
  },
  ohms: {
    fields: [N('v', 'Voltage (V)', '12', { optional: true, suffix: 'volts' }), N('i', 'Current (I)', '', { optional: true, suffix: 'amps' }), N('r', 'Resistance (R)', '6', { optional: true, suffix: 'ohms' })],
    compute: (v) => {
      let V = opt(v, 'v'), I = opt(v, 'i'), R = opt(v, 'r');
      const known = [V, I, R].filter((x) => x !== null).length;
      if (known < 2) throw new Incomplete('two values');
      if (known === 3) throw new Error('Fill in exactly two values and leave the one you want to find empty.');
      if (V === null) V = I! * R!;
      else if (I === null) { if (!R) throw new Error('Resistance cannot be zero.'); I = V / R!; }
      else { if (!I) throw new Error('Current cannot be zero.'); R = V / I; }
      return [{ label: 'Voltage', value: `${round(V, 6)} V` }, { label: 'Current', value: `${round(I!, 6)} A` }, { label: 'Resistance', value: `${round(R!, 6)} Ω` }, { label: 'Power', value: `${round(V * I!, 6)} W` }];
    },
  },
  pythagorean: {
    fields: [N('a', 'Side a', '3', { optional: true }), N('b', 'Side b', '4', { optional: true }), N('c', 'Hypotenuse c', '', { optional: true })],
    compute: (v) => {
      let a = opt(v, 'a'), b = opt(v, 'b'), c = opt(v, 'c');
      const known = [a, b, c].filter((x) => x !== null).length;
      if (known < 2) throw new Incomplete('two sides');
      if (known === 3) throw new Error('Fill in exactly two sides and leave the missing one empty.');
      if ([a, b, c].some((x) => x !== null && x <= 0)) throw new Error('Sides must be greater than zero.');
      if (c === null) c = Math.hypot(a!, b!);
      else { if (c <= (a ?? b)!) throw new Error('The hypotenuse must be the longest side.'); if (a === null) a = Math.sqrt(c * c - b! * b!); else b = Math.sqrt(c * c - a * a); }
      const deg = (x: number) => (x * 180) / Math.PI;
      return [{ label: 'a, b, c', value: `${round(a!, 6)}, ${round(b!, 6)}, ${round(c, 6)}` }, { label: 'Area', value: round((a! * b!) / 2, 6) }, { label: 'Angles', value: `${round(deg(Math.atan(a! / b!)), 4)}°, ${round(deg(Math.atan(b! / a!)), 4)}°, 90°` }];
    },
  },
  circle: {
    fields: [{ key: 'k', label: 'I know the', type: 'select', def: 'r', options: [['r', 'Radius'], ['d', 'Diameter'], ['c', 'Circumference'], ['a', 'Area']] }, N('x', 'Value', '5')],
    compute: (v) => {
      const x = pos(num(v, 'x'), 'Value');
      const r = v.k === 'd' ? x / 2 : v.k === 'c' ? x / (2 * Math.PI) : v.k === 'a' ? Math.sqrt(x / Math.PI) : x;
      return [{ label: 'Radius', value: round(r, 6) }, { label: 'Diameter', value: round(2 * r, 6) }, { label: 'Circumference', value: round(2 * Math.PI * r, 6) }, { label: 'Area', value: round(Math.PI * r * r, 6) }];
    },
  },
  grade: {
    fields: [N('s', 'Points scored', '43'), N('t', 'Points possible', '50')],
    compute: (v) => {
      const p = (num(v, 's') / pos(num(v, 't'), 'Points possible')) * 100;
      const L = p >= 97 ? 'A+' : p >= 93 ? 'A' : p >= 90 ? 'A−' : p >= 87 ? 'B+' : p >= 83 ? 'B' : p >= 80 ? 'B−' : p >= 77 ? 'C+' : p >= 73 ? 'C' : p >= 70 ? 'C−' : p >= 67 ? 'D+' : p >= 63 ? 'D' : p >= 60 ? 'D−' : 'F';
      return [{ label: 'Percentage', value: pct(p) }, { label: 'Letter grade (US scale)', value: L }];
    },
  },
  'fuel-cost': {
    fields: [{ key: 'sys', label: 'Units', type: 'select', def: 'metric', options: [['metric', 'Metric (km, L/100 km, per liter)'], ['us', 'US (miles, mpg, per gallon)']] },
      N('dist', 'Trip distance', '350'), N('eff', 'Fuel economy', '7'), N('price', 'Fuel price', '1.80')],
    compute: (v) => {
      const d = pos(num(v, 'dist'), 'Distance'), e = pos(num(v, 'eff'), 'Fuel economy'), p = num(v, 'price');
      const fuel = v.sys === 'us' ? d / e : (d * e) / 100;
      return [{ label: 'Trip cost', value: money(fuel * p) }, { label: 'Fuel needed', value: `${round(fuel, 2)} ${v.sys === 'us' ? 'gallons' : 'liters'}` }, { label: 'Round trip cost', value: money(2 * fuel * p) }];
    },
  },
  'unit-price': {
    fields: [N('pa', 'Item A price', '3.49'), N('qa', 'Item A quantity', '500'), N('pb', 'Item B price', '5.99'), N('qb', 'Item B quantity', '1000')],
    compute: (v) => {
      const a = num(v, 'pa') / pos(num(v, 'qa'), 'Quantity A'), b = num(v, 'pb') / pos(num(v, 'qb'), 'Quantity B');
      const best = a === b ? 'Same value' : a < b ? `Item A is ${pct((1 - a / b) * 100, 1)} cheaper per unit` : `Item B is ${pct((1 - b / a) * 100, 1)} cheaper per unit`;
      return [{ label: 'Better buy', value: best }, { label: 'Item A per unit', value: String(Number(a.toPrecision(4))) }, { label: 'Item B per unit', value: String(Number(b.toPrecision(4))) }];
    },
  },
  'time-duration': {
    fields: [{ key: 'a', label: 'Start time', type: 'time', def: '09:00' }, { key: 'b', label: 'End time', type: 'time', def: '17:30' }, N('brk', 'Unpaid break', '30', { suffix: 'minutes', optional: true })],
    compute: (v) => {
      let mins = hhmm(v.b) - hhmm(v.a);
      if (mins < 0) mins += 1440; // past midnight
      mins -= opt(v, 'brk') ?? 0;
      if (mins < 0) throw new Error('The break is longer than the time between start and end.');
      return [{ label: 'Duration', value: `${Math.floor(mins / 60)} h ${mins % 60} min` }, { label: 'Decimal hours', value: round(mins / 60, 2) }, { label: 'Minutes', value: String(mins) }];
    },
  },
};
