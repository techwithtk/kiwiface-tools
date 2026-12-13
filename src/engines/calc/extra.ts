/** Plan 7 calculators: 100 more finance, India finance, health, date, maths and home tools. Same contract as calcs.ts. */
import {
  DAY, Incomplete, N, addMonths, fraction, iso, list, longDate, money, num, opt, parseDate, pct, plural, pos, round, ymd, ymdText,
  type Calc, type Field, type Out, type Values,
} from './calcs';
import { dur, isoWeek } from './more';

const sel = (key: string, label: string, def: string, options: [string, string][], extra: Partial<Field> = {}): Field => ({ key, label, type: 'select', def, options, ...extra });
const D = (key: string, label: string, def = 'today'): Field => ({ key, label, type: 'date', def });
const T = (key: string, label: string, def: string): Field => ({ key, label, type: 'time', def });
const UNITS = sel('sys', 'Units', 'metric', [['metric', 'Metric (kg, cm)'], ['us', 'US (lb, in)']]);
const SEX = sel('sex', 'Sex', 'f', [['f', 'Female'], ['m', 'Male']]);
const us = (v: Values) => v.sys === 'us';
const kgOf = (v: Values, k = 'w') => pos(us(v) ? num(v, k) * 0.45359237 : num(v, k), 'Weight');
const cmOf = (v: Values, k = 'h') => pos(us(v) ? num(v, k) * 2.54 : num(v, k), 'Height');
const sig = (n: number, s = 10) => (Number.isFinite(n) ? String(Number(n.toPrecision(s))) : '—');
const whole = (v: Values, k: string, what: string) => { const n = num(v, k); if (!Number.isInteger(n) || n < 0) throw new Error(`${what} must be a whole number of 0 or more.`); return n; };
const nonneg = (n: number, what: string) => { if (n < 0) throw new Error(`${what} cannot be negative.`); return n; };
const rate = (v: Values, k: string) => nonneg(num(v, k), 'The interest rate') / 100;
const lakh = (n: number) => (Math.abs(n) >= 1e7 ? `${round(n / 1e7, 2)} crore` : `${round(n / 1e5, 2)} lakh`);
/** Monthly payment for principal P, periodic rate r, n periods. */
export const pmt = (P: number, r: number, n: number) => (r === 0 ? P / n : (P * r) / (1 - (1 + r) ** -n));
const days = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY);
const addD = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
const hm = (mins: number) => `${Math.floor(mins / 60)} h ${String(Math.round(mins % 60)).padStart(2, '0')} min`;
const clock12 = (mins: number) => { const m = ((Math.round(mins) % 1440) + 1440) % 1440; const h = Math.floor(m / 60); return `${(h % 12) || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const clock24 = (mins: number) => { const m = ((Math.round(mins) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
function hhmm(s: string | undefined): number {
  const t = s?.trim() ?? '';
  if (!t) throw new Incomplete('time');
  const m = /^(\d{1,2}):(\d{2})$/.exec(t);
  if (!m || +m[1] > 23 || +m[2] > 59) throw new Error('Enter a time as HH:MM, for example 09:30.');
  return +m[1] * 60 + +m[2];
}
const hms = (secs: number) => { const s = Math.round(secs), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(s % 60).padStart(2, '0')}`; };
const lnC = (n: number, k: number) => { let s = 0; for (let i = 1; i <= k; i++) s += Math.log(n - k + i) - Math.log(i); return s; };
export function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  if (n % 3 === 0) return n === 3;
  for (let i = 5; i * i <= n; i += 6) if (n % i === 0 || n % (i + 2) === 0) return false;
  return true;
}
/** Format a positive quantity as a kitchen-friendly mixed fraction when it is close to one. */
export function niceQty(x: number): string {
  if (x >= 10) return sig(roundN(x, 1));
  for (const d of [1, 2, 3, 4, 8]) {
    const n = Math.round(x * d);
    if (n > 0 && Math.abs(n / d - x) < 0.01) {
      const w = Math.floor(n / d), r = n % d;
      return r === 0 ? String(w) : w ? `${w} ${r}/${d}` : `${r}/${d}`;
    }
  }
  return sig(roundN(x, x < 10 ? 2 : 1));
}
const roundN = (x: number, dp: number) => Math.round(x * 10 ** dp) / 10 ** dp;
const UNI: Record<string, number> = { '½': 0.5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 0.25, '¾': 0.75, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };
/** Split a recipe line into its leading quantity and the rest. */
export function leadingQty(line: string): [number, string] | null {
  const t = line.trim();
  let m = /^(\d+)\s+(\d+)\/(\d+)\s*(.*)$/.exec(t);
  if (m && +m[3]) return [+m[1] + +m[2] / +m[3], m[4]];
  m = /^(\d+)\/(\d+)\s*(.*)$/.exec(t);
  if (m && +m[2]) return [+m[1] / +m[2], m[3]];
  m = /^(\d*)\s*([½⅓⅔¼¾⅛⅜⅝⅞])\s*(.*)$/.exec(t);
  if (m) return [(m[1] ? +m[1] : 0) + UNI[m[2]], m[3]];
  m = /^(\d+(?:\.\d+)?)\s*(.*)$/.exec(t);
  if (m) return [+m[1], m[2]];
  return null;
}
export const ZODIAC: [string, number, number, string][] = [ // sign, start month (1-12), start day, element
  ['Capricorn', 12, 22, 'Earth'], ['Aquarius', 1, 20, 'Air'], ['Pisces', 2, 19, 'Water'], ['Aries', 3, 21, 'Fire'], ['Taurus', 4, 20, 'Earth'], ['Gemini', 5, 21, 'Air'],
  ['Cancer', 6, 21, 'Water'], ['Leo', 7, 23, 'Fire'], ['Virgo', 8, 23, 'Earth'], ['Libra', 9, 23, 'Air'], ['Scorpio', 10, 23, 'Water'], ['Sagittarius', 11, 22, 'Fire'],
];
const ANIMALS = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
const SYNODIC = 29.530588853;
const NEW_MOON_2000 = Date.UTC(2000, 0, 6, 18, 14); // a well-documented new moon
const OFFSETS: [string, string][] = [-720, -660, -600, -570, -540, -480, -420, -360, -300, -240, -210, -180, -120, -60, 0, 60, 120, 180, 210, 240, 270, 300, 330, 345, 360, 390, 420, 480, 525, 540, 570, 600, 630, 660, 720, 765, 780, 840]
  .map((m) => [String(m), `UTC${m < 0 ? '−' : '+'}${Math.floor(Math.abs(m) / 60)}:${String(Math.abs(m) % 60).padStart(2, '0')}`]);
const offText = (m: number) => `${m < 0 ? '−' : '+'}${Math.floor(Math.abs(m) / 60)}:${String(Math.abs(m) % 60).padStart(2, '0')}`;
const ENERGY_STAR: [number, number][] = [[150, 5000], [250, 6000], [300, 7000], [350, 8000], [400, 9000], [450, 10000], [550, 12000], [700, 14000], [1000, 18000], [1200, 21000], [1400, 23000], [1500, 24000], [2000, 30000], [2500, 34000]];
// USDA roasting times at 325 °F, hours [min, max] for [upper weight lb, unstuffed, stuffed]
const TURKEY: [number, [number, number], [number, number]][] = [[12, [2.75, 3], [3, 3.5]], [14, [3, 3.75], [3.5, 4]], [18, [3.75, 4.25], [4, 4.25]], [20, [4.25, 4.5], [4.25, 4.75]], [24, [4.5, 5], [4.75, 5.25]]];
const Z: Record<string, number> = { '80': 1.2815515655, '90': 1.644853627, '95': 1.959963985, '98': 2.326347874, '99': 2.575829304 };
const CONF = sel('conf', 'Confidence level', '95', [['80', '80%'], ['90', '90%'], ['95', '95%'], ['98', '98%'], ['99', '99%']]);

export const EXTRA: Record<string, Calc> = {
  // ---------------- India finance ----------------
  'emi': {
    fields: [N('p', 'Loan amount', '1000000', { suffix: '₹' }), N('r', 'Interest rate', '8.5', { suffix: '% per year' }), N('y', 'Tenure', '20', { suffix: 'years' })],
    compute: (v) => {
      const P = pos(num(v, 'p'), 'Loan amount'), r = rate(v, 'r') / 12, n = Math.round(pos(num(v, 'y'), 'Tenure') * 12);
      const e = pmt(P, r, n), total = e * n;
      return [{ label: 'Monthly EMI', value: money(e) }, { label: 'Total interest', value: money(total - P) }, { label: 'Total payment (principal + interest)', value: money(total) },
        { label: 'Interest share of total', value: pct(((total - P) / total) * 100, 1) }, { label: 'Number of EMIs', value: String(n) }];
    },
  },
  'sip': {
    fields: [N('m', 'Monthly investment', '5000', { suffix: '₹' }), N('r', 'Expected return', '12', { suffix: '% per year' }), N('y', 'Time period', '10', { suffix: 'years' })],
    compute: (v) => {
      const P = pos(num(v, 'm'), 'Monthly investment'), i = rate(v, 'r') / 12, n = Math.round(pos(num(v, 'y'), 'Years') * 12);
      const fv = i === 0 ? P * n : P * (((1 + i) ** n - 1) / i) * (1 + i);
      return [{ label: 'Estimated value', value: money(fv) }, { label: 'Amount invested', value: money(P * n) }, { label: 'Estimated returns', value: money(fv - P * n) }, { label: 'Value in lakh / crore', value: lakh(fv) }];
    },
  },
  'lumpsum': {
    fields: [N('p', 'Amount invested', '100000', { suffix: '₹' }), N('r', 'Expected return', '12', { suffix: '% per year' }), N('y', 'Time period', '10', { suffix: 'years' })],
    compute: (v) => {
      const P = pos(num(v, 'p'), 'Amount'), fv = P * (1 + rate(v, 'r')) ** nonneg(num(v, 'y'), 'Years');
      return [{ label: 'Estimated value', value: money(fv) }, { label: 'Amount invested', value: money(P) }, { label: 'Estimated returns', value: money(fv - P) }, { label: 'Growth multiple', value: `${round(fv / P, 2)}×` }];
    },
  },
  'step-up-sip': {
    fields: [N('m', 'Starting monthly investment', '5000', { suffix: '₹' }), N('s', 'Annual step-up', '10', { suffix: '%' }), N('r', 'Expected return', '12', { suffix: '% per year' }), N('y', 'Time period', '10', { suffix: 'years' })],
    compute: (v) => {
      const P = pos(num(v, 'm'), 'Monthly investment'), s = nonneg(num(v, 's'), 'Step-up') / 100, i = rate(v, 'r') / 12, years = Math.round(pos(num(v, 'y'), 'Years'));
      if (years > 60) throw new Error('Use 60 years or fewer.');
      let bal = 0, paid = 0, amt = P;
      for (let y = 0; y < years; y++) { amt = P * (1 + s) ** y; for (let mo = 0; mo < 12; mo++) { bal = (bal + amt) * (1 + i); paid += amt; } }
      return [{ label: 'Estimated value', value: money(bal) }, { label: 'Amount invested', value: money(paid) }, { label: 'Estimated returns', value: money(bal - paid) }, { label: 'Monthly SIP in the final year', value: money(amt) }, { label: 'Value in lakh / crore', value: lakh(bal) }];
    },
  },
  'swp': {
    fields: [N('p', 'Total investment', '1000000', { suffix: '₹' }), N('w', 'Monthly withdrawal', '10000', { suffix: '₹' }), N('r', 'Expected return', '8', { suffix: '% per year' }), N('y', 'Time period', '10', { suffix: 'years' })],
    compute: (v) => {
      const P = pos(num(v, 'p'), 'Investment'), w = nonneg(num(v, 'w'), 'Withdrawal'), i = rate(v, 'r') / 12, n = Math.round(pos(num(v, 'y'), 'Years') * 12);
      let bal = P, months = 0;
      for (; months < n; months++) { const next = bal * (1 + i) - w; if (next < 0) break; bal = next; }
      const out: Out[] = [{ label: 'Final value', value: money(months === n ? bal : 0) }, { label: 'Total withdrawn', value: money(w * months) }];
      out.push(months < n ? { label: 'Money runs out after', value: `${plural(months, 'month')} (${round(months / 12, 1)} years)` } : { label: 'Money lasts', value: 'the whole period' });
      return out;
    },
  },
  'fd': {
    fields: [N('p', 'Deposit amount', '100000', { suffix: '₹' }), N('r', 'Interest rate', '7', { suffix: '% per year' }), N('y', 'Tenure', '5', { suffix: 'years' }),
      sel('n', 'Compounding', '4', [['4', 'Quarterly (most banks)'], ['12', 'Monthly'], ['2', 'Half-yearly'], ['1', 'Yearly']])],
    compute: (v) => {
      const P = pos(num(v, 'p'), 'Deposit'), r = rate(v, 'r'), t = pos(num(v, 'y'), 'Tenure'), n = Number(v.n || 4);
      const A = P * (1 + r / n) ** (n * t);
      return [{ label: 'Maturity amount', value: money(A) }, { label: 'Interest earned', value: money(A - P) }, { label: 'Effective annual yield', value: pct(((1 + r / n) ** n - 1) * 100) }];
    },
  },
  'rd': {
    fields: [N('m', 'Monthly deposit', '5000', { suffix: '₹' }), N('r', 'Interest rate', '7', { suffix: '% per year' }), N('n', 'Tenure', '12', { suffix: 'months' })],
    compute: (v) => {
      const P = pos(num(v, 'm'), 'Monthly deposit'), r = rate(v, 'r'), N_ = Math.round(pos(num(v, 'n'), 'Tenure'));
      if (N_ > 600) throw new Error('Use 600 months or fewer.');
      // each deposit compounds quarterly for the months it stays in the account
      let M = 0;
      for (let k = 1; k <= N_; k++) M += P * (1 + r / 4) ** (k / 3);
      return [{ label: 'Maturity amount', value: money(M) }, { label: 'Total deposited', value: money(P * N_) }, { label: 'Interest earned', value: money(M - P * N_) }];
    },
  },
  'ppf': {
    fields: [N('p', 'Yearly deposit', '150000', { suffix: '₹' }), N('r', 'Interest rate', '7.1', { suffix: '% per year' }), N('y', 'Years', '15')],
    compute: (v) => {
      const P = pos(num(v, 'p'), 'Yearly deposit'), i = rate(v, 'r'), n = Math.round(num(v, 'y'));
      if (P > 150000) throw new Error('PPF deposits are capped at ₹1,50,000 per financial year.');
      if (P < 500) throw new Error('The minimum PPF deposit is ₹500 a year.');
      if (n < 15 || n > 50) throw new Error('A PPF account runs for 15 years and can be extended in 5-year blocks. Enter 15 to 50 years.');
      const fv = i === 0 ? P * n : P * (((1 + i) ** n - 1) / i) * (1 + i);
      return [{ label: 'Maturity value', value: money(fv) }, { label: 'Total deposited', value: money(P * n) }, { label: 'Total interest (tax-free)', value: money(fv - P * n) }, { label: 'Maturity in lakh / crore', value: lakh(fv) }];
    },
  },
  'hra': {
    fields: [N('basic', 'Basic salary per month', '50000', { suffix: '₹' }), N('da', 'Dearness allowance per month', '0', { suffix: '₹', optional: true }),
      N('hra', 'HRA received per month', '20000', { suffix: '₹' }), N('rent', 'Rent paid per month', '18000', { suffix: '₹' }),
      sel('metro', 'City', 'metro', [['metro', 'Metro (50% of salary)'], ['non', 'Non-metro (40% of salary)']])],
    compute: (v) => {
      const sal = num(v, 'basic') + (opt(v, 'da') ?? 0), hra = nonneg(num(v, 'hra'), 'HRA'), rent = nonneg(num(v, 'rent'), 'Rent');
      const a = hra, b = Math.max(0, rent - 0.1 * sal), c = (v.metro === 'non' ? 0.4 : 0.5) * sal;
      const ex = Math.min(a, b, c);
      return [{ label: 'HRA exemption per year', value: money(ex * 12) }, { label: 'Taxable HRA per year', value: money((hra - ex) * 12) },
        { label: 'Exemption per month', value: money(ex) }, { label: '1. Actual HRA received', value: money(a * 12) },
        { label: '2. Rent minus 10% of salary', value: money(b * 12) }, { label: `3. ${v.metro === 'non' ? '40' : '50'}% of salary`, value: money(c * 12) }];
    },
  },
  'gratuity': {
    fields: [N('s', 'Last drawn monthly salary (basic + DA)', '50000', { suffix: '₹' }), N('y', 'Years of service', '10'), N('mo', 'Extra months', '7', { optional: true }),
      sel('act', 'Employer covered by the Gratuity Act?', 'yes', [['yes', 'Yes (15/26 formula)'], ['no', 'No (15/30 formula)']])],
    compute: (v) => {
      const s = pos(num(v, 's'), 'Salary'), y = whole(v, 'y', 'Years'), mo = opt(v, 'mo') ?? 0;
      if (mo < 0 || mo > 11) throw new Error('Extra months must be between 0 and 11.');
      const covered = v.act !== 'no';
      const yrs = covered ? y + (mo >= 6 ? 1 : 0) : y;
      const g = (15 * s * yrs) / (covered ? 26 : 30);
      const out: Out[] = [{ label: 'Gratuity', value: money(g) }, { label: 'Years counted', value: String(yrs) }, { label: 'Tax-free limit', value: g > 2000000 ? `₹20,00,000 (the ${money(g - 2000000)} above it is taxable)` : 'Fully within the ₹20 lakh limit' }];
      if (y + mo / 12 < 5) out.push({ label: 'Note', value: 'Permanent employees usually need 5 years of continuous service to qualify.' });
      return out;
    },
  },
  'gst': {
    fields: [N('a', 'Amount', '1000', { suffix: '₹' }), N('r', 'GST rate', '18', { suffix: '%' }),
      sel('mode', 'The amount', 'add', [['add', 'excludes GST (add GST)'], ['remove', 'includes GST (remove GST)']])],
    compute: (v) => {
      const a = num(v, 'a'), r = nonneg(num(v, 'r'), 'GST rate') / 100;
      const net = v.mode === 'remove' ? a / (1 + r) : a, gst = net * r;
      return [{ label: 'Total (with GST)', value: money(net + gst) }, { label: 'Amount before GST', value: money(net) }, { label: 'GST', value: money(gst) },
        { label: 'CGST + SGST (within a state)', value: `${money(gst / 2)} + ${money(gst / 2)}` }, { label: 'IGST (between states)', value: money(gst) }];
    },
  },
  // ---------------- general finance ----------------
  'apr-apy': {
    fields: [sel('mode', 'Convert', 'apr', [['apr', 'APR to APY'], ['apy', 'APY to APR']]), N('r', 'Rate', '5', { suffix: '%' }),
      sel('n', 'Compounding', '12', [['1', 'Yearly'], ['2', 'Half-yearly'], ['4', 'Quarterly'], ['12', 'Monthly'], ['52', 'Weekly'], ['365', 'Daily'], ['c', 'Continuous']])],
    compute: (v) => {
      const r = num(v, 'r') / 100, cont = v.n === 'c', n = Number(v.n || 12);
      if (v.mode === 'apy') {
        if (r <= -1) throw new Error('APY must be above −100%.');
        const apr = cont ? Math.log(1 + r) : n * ((1 + r) ** (1 / n) - 1);
        return [{ label: 'APR (nominal rate)', value: pct(apr * 100, 4) }, { label: 'APY (effective rate)', value: pct(r * 100, 4) }];
      }
      const apy = cont ? Math.exp(r) - 1 : (1 + r / n) ** n - 1;
      return [{ label: 'APY (effective rate)', value: pct(apy * 100, 4) }, { label: 'APR (nominal rate)', value: pct(r * 100, 4) }, { label: 'Extra from compounding', value: `${round((apy - r) * 100, 4)} percentage points` }];
    },
  },
  'dividend-yield': {
    fields: [N('d', 'Annual dividend per share', '2.40'), N('p', 'Share price', '60'), N('q', 'Shares owned', '100', { optional: true }),
      sel('f', 'Paid', '4', [['4', 'Quarterly'], ['12', 'Monthly'], ['2', 'Twice a year'], ['1', 'Once a year']])],
    compute: (v) => {
      const d = nonneg(num(v, 'd'), 'Dividend'), p = pos(num(v, 'p'), 'Share price'), q = opt(v, 'q'), f = Number(v.f || 4);
      const out: Out[] = [{ label: 'Dividend yield', value: pct((d / p) * 100) }];
      if (q) out.push({ label: 'Yearly dividend income', value: money(d * q) }, { label: 'Per payment', value: money((d * q) / f) }, { label: 'Value of holding', value: money(p * q) });
      return out;
    },
  },
  'stock-profit': {
    fields: [N('q', 'Number of shares', '100'), N('buy', 'Buy price per share', '50'), N('sell', 'Sell price per share', '65'),
      N('bf', 'Buy commission', '0', { optional: true }), N('sf', 'Sell commission', '0', { optional: true })],
    compute: (v) => {
      const q = pos(num(v, 'q'), 'Shares'), b = pos(num(v, 'buy'), 'Buy price'), s = nonneg(num(v, 'sell'), 'Sell price'), bf = opt(v, 'bf') ?? 0, sf = opt(v, 'sf') ?? 0;
      const cost = b * q + bf, proceeds = s * q - sf, profit = proceeds - cost;
      return [{ label: profit >= 0 ? 'Profit' : 'Loss', value: money(Math.abs(profit)) }, { label: 'Return on investment', value: pct((profit / cost) * 100) },
        { label: 'Total cost (with commission)', value: money(cost) }, { label: 'Sale proceeds (after commission)', value: money(proceeds) }, { label: 'Break-even sell price', value: money((cost + sf) / q) }];
    },
  },
  'crypto-profit': {
    fields: [N('inv', 'Amount invested', '1000'), N('buy', 'Buy price per coin', '20000'), N('sell', 'Sell price per coin', '30000'), N('fee', 'Exchange fee per trade', '0.5', { suffix: '%', optional: true })],
    compute: (v) => {
      const inv = pos(num(v, 'inv'), 'Investment'), b = pos(num(v, 'buy'), 'Buy price'), s = nonneg(num(v, 'sell'), 'Sell price'), f = nonneg(opt(v, 'fee') ?? 0, 'Fee') / 100;
      if (f >= 1) throw new Error('The fee must be under 100%.');
      const coins = (inv * (1 - f)) / b, gross = coins * s, out = gross * (1 - f), profit = out - inv;
      return [{ label: profit >= 0 ? 'Profit' : 'Loss', value: money(Math.abs(profit)) }, { label: 'Return', value: pct((profit / inv) * 100) },
        { label: 'Coins bought', value: sig(coins, 8) }, { label: 'Value when sold (after fees)', value: money(out) }, { label: 'Total fees', value: money(inv * f + gross * f) },
        { label: 'Break-even sell price', value: money(inv / (coins * (1 - f))) }];
    },
  },
  'net-worth': {
    fields: [{ key: 'a', label: 'Assets: savings, investments, home value, car… (separate with commas or lines)', type: 'list', def: '25000, 40000, 350000, 15000' },
      { key: 'l', label: 'Liabilities: mortgage, loans, card balances… (optional)', type: 'list', def: '280000, 12000, 3000', optional: true }],
    compute: (v) => {
      const a = list(v.a).reduce((s, x) => s + x, 0);
      const l = v.l?.trim() ? list(v.l).reduce((s, x) => s + x, 0) : 0;
      return [{ label: 'Net worth', value: money(a - l) }, { label: 'Total assets', value: money(a) }, { label: 'Total liabilities', value: money(l) }, { label: 'Debt-to-asset ratio', value: a ? pct((l / a) * 100, 1) : '—' }];
    },
  },
  'retirement': {
    fields: [N('age', 'Current age', '35'), N('ret', 'Retirement age', '65'), N('pv', 'Current retirement savings', '50000'), N('c', 'Monthly contribution', '500'),
      N('r', 'Expected annual return', '7', { suffix: '%' }), N('wr', 'Withdrawal rate in retirement', '4', { suffix: '%' })],
    compute: (v) => {
      const age = num(v, 'age'), ret = num(v, 'ret');
      if (ret <= age) throw new Error('Retirement age must be higher than your current age.');
      const p = nonneg(num(v, 'pv'), 'Savings'), c = nonneg(num(v, 'c'), 'Contribution'), i = num(v, 'r') / 100 / 12, n = Math.round((ret - age) * 12), wr = pos(num(v, 'wr'), 'Withdrawal rate') / 100;
      const g = (1 + i) ** n, fv = p * g + (i === 0 ? c * n : (c * (g - 1)) / i), paid = p + c * n;
      return [{ label: 'Savings at retirement', value: money(fv) }, { label: 'Total contributed', value: money(paid) }, { label: 'Investment growth', value: money(fv - paid) },
        { label: 'Yearly income at your withdrawal rate', value: money(fv * wr) }, { label: 'Monthly income', value: money((fv * wr) / 12) }, { label: 'Years until retirement', value: round(ret - age, 1) }];
    },
  },
  'fire': {
    fields: [N('exp', 'Yearly spending in retirement', '40000'), N('wr', 'Safe withdrawal rate', '4', { suffix: '%' }), N('pv', 'Current investments', '100000', { optional: true }),
      N('save', 'Amount you invest per year', '20000', { optional: true }), N('r', 'Expected annual return', '7', { suffix: '%', optional: true })],
    compute: (v) => {
      const e = pos(num(v, 'exp'), 'Spending'), wr = pos(num(v, 'wr'), 'Withdrawal rate') / 100, target = e / wr;
      const out: Out[] = [{ label: 'FIRE number', value: money(target) }, { label: 'Multiple of yearly spending', value: `${round(1 / wr, 1)}×` }];
      const p = opt(v, 'pv') ?? 0, s = opt(v, 'save') ?? 0, r = (opt(v, 'r') ?? 0) / 100;
      if (p > 0 || s > 0) {
        let bal = p, y = 0;
        while (bal < target && y < 100) { bal = bal * (1 + r) + s; y++; }
        out.push({ label: 'Years to reach it', value: bal >= target ? plural(y, 'year') : 'more than 100 years at these numbers' }, { label: 'Progress so far', value: pct(Math.min(100, (p / target) * 100), 1) });
      }
      return out;
    },
  },
  'paycheck': {
    fields: [N('sal', 'Annual gross salary', '60000'), sel('f', 'Pay frequency', '26', [['52', 'Weekly (52)'], ['26', 'Bi-weekly (26)'], ['24', 'Semi-monthly (24)'], ['12', 'Monthly (12)']]),
      N('ded', 'Estimated taxes and deductions', '22', { suffix: '%', optional: true })],
    compute: (v) => {
      const s = nonneg(num(v, 'sal'), 'Salary'), f = Number(v.f || 26), d = nonneg(opt(v, 'ded') ?? 0, 'Deductions') / 100;
      if (d >= 1) throw new Error('Deductions must be under 100%.');
      return [{ label: 'Gross pay per paycheck', value: money(s / f) }, { label: 'Estimated take-home per paycheck', value: money((s / f) * (1 - d)) },
        { label: 'Deductions per paycheck', value: money((s / f) * d) }, { label: 'Paychecks per year', value: String(f) }, { label: 'Estimated yearly take-home', value: money(s * (1 - d)) }];
    },
  },
  'rent-affordability': {
    fields: [N('inc', 'Annual gross income', '60000'), N('pctg', 'Share of income for rent', '30', { suffix: '%' }), N('debt', 'Monthly debt payments', '0', { optional: true })],
    compute: (v) => {
      const inc = pos(num(v, 'inc'), 'Income'), p = pos(num(v, 'pctg'), 'Share') / 100, debt = opt(v, 'debt') ?? 0, mo = inc / 12;
      const out: Out[] = [{ label: `Rent at ${round(p * 100, 1)}% of income`, value: `${money(mo * p)} per month` }, { label: 'Landlord 40× rule (income ≥ 40 × rent)', value: `${money(inc / 40)} per month` }, { label: 'Monthly gross income', value: money(mo) }];
      if (debt > 0) out.push({ label: 'Rent keeping all debts under 43% of income', value: `${money(Math.max(0, mo * 0.43 - debt))} per month` });
      return out;
    },
  },
  'home-affordability': {
    fields: [N('inc', 'Annual gross income', '100000'), N('debt', 'Monthly debt payments', '500', { optional: true }), N('down', 'Down payment', '60000'),
      N('r', 'Mortgage rate', '6.5', { suffix: '%' }), N('y', 'Loan term', '30', { suffix: 'years' }), N('ti', 'Property tax and insurance per month', '400', { optional: true })],
    compute: (v) => {
      const mo = pos(num(v, 'inc'), 'Income') / 12, debt = opt(v, 'debt') ?? 0, down = nonneg(num(v, 'down'), 'Down payment'), ti = opt(v, 'ti') ?? 0;
      const i = rate(v, 'r') / 12, n = Math.round(pos(num(v, 'y'), 'Term') * 12);
      const housing = Math.min(mo * 0.28, mo * 0.36 - debt), pi = housing - ti;
      if (pi <= 0) throw new Error('Your debts, taxes and insurance already use up the 28/36 limits, so no mortgage payment fits.');
      const loan = i === 0 ? pi * n : (pi * (1 - (1 + i) ** -n)) / i;
      return [{ label: 'Home price you can afford', value: money(loan + down) }, { label: 'Loan amount', value: money(loan) }, { label: 'Total monthly housing payment', value: money(housing) },
        { label: 'Principal and interest', value: money(pi) }, { label: 'Limited by', value: mo * 0.28 <= mo * 0.36 - debt ? '28% housing limit' : '36% total debt limit' }];
    },
  },
  'annuity-payout': {
    fields: [N('p', 'Starting balance', '500000'), N('r', 'Annual return', '5', { suffix: '%' }), N('y', 'Payout period', '20', { suffix: 'years' })],
    compute: (v) => {
      const P = pos(num(v, 'p'), 'Balance'), i = rate(v, 'r') / 12, n = Math.round(pos(num(v, 'y'), 'Years') * 12), m = pmt(P, i, n);
      return [{ label: 'Monthly payout', value: money(m) }, { label: 'Yearly payout', value: money(m * 12) }, { label: 'Total paid out', value: money(m * n) }, { label: 'Interest earned along the way', value: money(m * n - P) }];
    },
  },
  'cd': {
    fields: [N('p', 'Deposit', '10000'), N('r', 'Interest rate (APR)', '4.5', { suffix: '%' }), N('t', 'Term', '12', { suffix: 'months' }),
      sel('n', 'Compounding', '365', [['365', 'Daily'], ['12', 'Monthly'], ['4', 'Quarterly'], ['1', 'Yearly']])],
    compute: (v) => {
      const P = pos(num(v, 'p'), 'Deposit'), r = rate(v, 'r'), t = pos(num(v, 't'), 'Term') / 12, n = Number(v.n || 365);
      const A = P * (1 + r / n) ** (n * t);
      return [{ label: 'Balance at maturity', value: money(A) }, { label: 'Interest earned', value: money(A - P) }, { label: 'APY', value: pct(((1 + r / n) ** n - 1) * 100, 3) }];
    },
  },
  'extra-payment': {
    fields: [N('b', 'Loan balance', '200000'), N('r', 'Interest rate', '6', { suffix: '%' }), N('y', 'Years left', '30'), N('x', 'Extra payment per month', '200')],
    compute: (v) => {
      const B = pos(num(v, 'b'), 'Balance'), i = rate(v, 'r') / 12, n = Math.round(pos(num(v, 'y'), 'Years') * 12), x = nonneg(num(v, 'x'), 'Extra payment');
      const reg = pmt(B, i, n);
      let bal = B, months = 0, interest = 0;
      while (bal > 0.005 && months < n) { const int = bal * i; interest += int; bal = bal + int - Math.min(reg + x, bal + int); months++; }
      const base = reg * n - B, saved = n - months;
      return [{ label: 'Regular monthly payment', value: money(reg) }, { label: 'New payoff time', value: `${Math.floor(months / 12)} years ${months % 12} months` },
        { label: 'Time saved', value: `${Math.floor(saved / 12)} years ${saved % 12} months` }, { label: 'Interest saved', value: money(base - interest) }, { label: 'Total interest with extra payments', value: money(interest) }];
    },
  },
  'freelance-rate': {
    fields: [N('inc', 'Take-home income you want per year', '80000'), N('exp', 'Business expenses per year', '10000'), N('tax', 'Tax rate on your income', '25', { suffix: '%' }),
      N('h', 'Billable hours per week', '25'), N('wk', 'Working weeks per year', '46')],
    compute: (v) => {
      const inc = nonneg(num(v, 'inc'), 'Income'), exp = nonneg(num(v, 'exp'), 'Expenses'), t = nonneg(num(v, 'tax'), 'Tax') / 100;
      if (t >= 1) throw new Error('The tax rate must be under 100%.');
      const hours = pos(num(v, 'h'), 'Hours') * pos(num(v, 'wk'), 'Weeks'), gross = inc / (1 - t) + exp, hr = gross / hours;
      return [{ label: 'Minimum hourly rate', value: money(hr) }, { label: 'Day rate (8 billable hours)', value: money(hr * 8) }, { label: 'Revenue you need per year', value: money(gross) }, { label: 'Billable hours per year', value: round(hours, 0) }];
    },
  },
  'refinance': {
    fields: [N('cur', 'Current monthly payment', '1800'), N('new', 'New monthly payment', '1550'), N('cost', 'Closing costs', '4000')],
    compute: (v) => {
      const save = num(v, 'cur') - num(v, 'new'), c = nonneg(num(v, 'cost'), 'Closing costs');
      if (save <= 0) throw new Error('The new payment is not lower, so the refinance never pays back its costs through monthly savings.');
      const m = c / save;
      return [{ label: 'Break-even point', value: `${plural(Math.ceil(m), 'month')} (${round(m / 12, 1)} years)` }, { label: 'Monthly savings', value: money(save) }, { label: 'Yearly savings', value: money(save * 12) }, { label: 'Savings after 5 years, net of costs', value: money(save * 60 - c) }];
    },
  },
  'original-price': {
    fields: [N('s', 'Sale price', '60'), N('d', 'Discount', '25', { suffix: '%' })],
    compute: (v) => {
      const s = nonneg(num(v, 's'), 'Sale price'), d = num(v, 'd');
      if (d < 0 || d >= 100) throw new Error('The discount must be between 0 and 100%.');
      const o = s / (1 - d / 100);
      return [{ label: 'Original price', value: money(o) }, { label: 'You saved', value: money(o - s) }];
    },
  },
  'rental-yield': {
    fields: [N('price', 'Property price', '300000'), N('rent', 'Monthly rent', '1500'), N('cost', 'Yearly costs (maintenance, insurance, fees, tax)', '3000', { optional: true }), N('vac', 'Vacancy', '0', { suffix: '%', optional: true })],
    compute: (v) => {
      const p = pos(num(v, 'price'), 'Price'), rent = nonneg(num(v, 'rent'), 'Rent') * 12, c = opt(v, 'cost') ?? 0, vac = (opt(v, 'vac') ?? 0) / 100;
      const eff = rent * (1 - vac), noi = eff - c;
      return [{ label: 'Gross rental yield', value: pct((rent / p) * 100) }, { label: 'Net rental yield (cap rate)', value: pct((noi / p) * 100) }, { label: 'Yearly rent', value: money(rent) }, { label: 'Net yearly income', value: money(noi) }, { label: 'Price-to-rent ratio', value: round(p / rent, 1) }];
    },
  },
  'real-return': {
    fields: [N('n', 'Nominal return', '8', { suffix: '%' }), N('i', 'Inflation rate', '3', { suffix: '%' }), N('t', 'Tax on returns', '0', { suffix: '%', optional: true })],
    compute: (v) => {
      const n = num(v, 'n') / 100, i = num(v, 'i') / 100, t = (opt(v, 't') ?? 0) / 100;
      if (i <= -1) throw new Error('Inflation must be above −100%.');
      const after = n * (1 - t), real = (1 + after) / (1 + i) - 1;
      const out: Out[] = [{ label: 'Real rate of return', value: pct(real * 100, 3) }, { label: 'Quick estimate (nominal − inflation)', value: pct((after - i) * 100, 3) }];
      if (t) out.push({ label: 'Return after tax', value: pct(after * 100, 3) });
      return out;
    },
  },
  'stock-average': {
    fields: [{ key: 'p', label: 'Buy prices (one per purchase)', type: 'list', def: '50, 40, 30' }, { key: 'q', label: 'Shares bought (same order)', type: 'list', def: '10, 10, 20' },
      N('cur', 'Current price (optional)', '', { optional: true })],
    compute: (v) => {
      const p = list(v.p), q = list(v.q);
      if (p.length !== q.length) throw new Error(`You entered ${p.length} prices and ${q.length} quantities. Enter one quantity for each price.`);
      const shares = q.reduce((s, x) => s + x, 0), cost = p.reduce((s, x, k) => s + x * q[k], 0);
      if (shares <= 0) throw new Error('The total number of shares must be greater than zero.');
      const avg = cost / shares, cur = opt(v, 'cur');
      const out: Out[] = [{ label: 'Average buy price', value: money(avg) }, { label: 'Total shares', value: sig(shares) }, { label: 'Total invested', value: money(cost) }];
      if (cur !== null) out.push({ label: cur >= avg ? 'Unrealized profit' : 'Unrealized loss', value: `${money(Math.abs((cur - avg) * shares))} (${pct(((cur - avg) / avg) * 100)})` });
      return out;
    },
  },
  // ---------------- health ----------------
  'macros': {
    fields: [N('cal', 'Daily calories', '2000', { suffix: 'kcal' }),
      sel('plan', 'Split', 'bal', [['bal', 'Balanced (30% protein, 40% carbs, 30% fat)'], ['hp', 'High protein (40 / 30 / 30)'], ['lc', 'Low carb (40 / 20 / 40)'], ['keto', 'Keto (20 / 5 / 75)'], ['custom', 'Custom']]),
      N('pp', 'Protein', '30', { suffix: '%', when: (v) => v.plan === 'custom' }), N('cp', 'Carbs', '40', { suffix: '%', when: (v) => v.plan === 'custom' }), N('fp', 'Fat', '30', { suffix: '%', when: (v) => v.plan === 'custom' })],
    compute: (v) => {
      const cal = pos(num(v, 'cal'), 'Calories');
      const P: Record<string, [number, number, number]> = { bal: [30, 40, 30], hp: [40, 30, 30], lc: [40, 20, 40], keto: [20, 5, 75] };
      const [p, c, f] = v.plan === 'custom' ? [num(v, 'pp'), num(v, 'cp'), num(v, 'fp')] : P[v.plan] ?? P.bal;
      if (Math.abs(p + c + f - 100) > 0.01) throw new Error(`The percentages add up to ${round(p + c + f, 2)}%. Make them total 100%.`);
      const g = (share: number, kcal: number) => `${round((cal * share) / 100 / kcal, 0)} g (${round((cal * share) / 100, 0)} kcal)`;
      return [{ label: 'Protein', value: g(p, 4) }, { label: 'Carbohydrates', value: g(c, 4) }, { label: 'Fat', value: g(f, 9) }, { label: 'Per meal (3 meals): protein / carbs / fat', value: `${round((cal * p) / 1200, 0)} / ${round((cal * c) / 1200, 0)} / ${round((cal * f) / 2700, 0)} g` }];
    },
  },
  'bac': {
    fields: [UNITS, SEX, N('w', 'Body weight', '70'), N('dr', 'Number of drinks', '3'),
      sel('g', 'Standard drink size', '14', [['14', 'US standard drink (14 g alcohol)'], ['10', 'Australia / WHO standard drink (10 g)'], ['8', 'UK unit (8 g)']]), N('hrs', 'Hours since first drink', '2')],
    compute: (v) => {
      const kg = kgOf(v), A = nonneg(num(v, 'dr'), 'Drinks') * Number(v.g || 14), hrs = nonneg(num(v, 'hrs'), 'Hours');
      const r = v.sex === 'm' ? 0.68 : 0.55;
      const peak = (A / (r * kg * 1000)) * 100, bac = Math.max(0, peak - 0.015 * hrs);
      return [{ label: 'Estimated BAC now', value: `${round(bac, 3)}%` }, { label: 'In per mille (‰) / mg per 100 ml', value: `${round(bac * 10, 2)} ‰ / ${round(bac * 1000, 0)} mg` },
        { label: 'Hours until about zero', value: round(bac / 0.015, 1) }, { label: 'Alcohol consumed', value: `${round(A, 0)} g` },
        { label: 'Important', value: 'Rough Widmark estimate only. Never use it to decide whether you can drive.' }];
    },
  },
  'pregnancy-week': {
    fields: [D('lmp', 'First day of last period', '2026-06-01'), D('on', 'Check on date')],
    compute: (v) => {
      const lmp = parseDate(v.lmp), on = parseDate(v.on), d = days(lmp, on);
      if (d < 0) throw new Error('The last period date must be before the check date.');
      if (d > 310) throw new Error('That is more than 44 weeks after the last period. Check the dates.');
      const w = Math.floor(d / 7), tri = w < 14 ? 'First trimester' : w < 28 ? 'Second trimester' : 'Third trimester';
      const due = addD(lmp, 280), left = days(on, due);
      return [{ label: 'How far along', value: `${plural(w, 'week')} ${plural(d % 7, 'day')}` }, { label: 'Trimester', value: tri }, { label: 'Estimated due date', value: longDate(due) },
        { label: left >= 0 ? 'Days until due date' : 'Days past due date', value: plural(Math.abs(left), 'day') }, { label: 'Month of pregnancy', value: String(Math.min(10, Math.floor(d / 30.44) + 1)) }];
    },
  },
  'conception-date': {
    fields: [sel('from', 'Calculate from', 'due', [['due', 'Due date'], ['lmp', 'First day of last period']]), D('d', 'Date', '2026-10-08'), N('cycle', 'Cycle length', '28', { suffix: 'days', when: (v) => v.from === 'lmp' })],
    compute: (v) => {
      const d = parseDate(v.d);
      let conc: Date;
      if (v.from === 'lmp') { const c = num(v, 'cycle'); if (c < 20 || c > 45) throw new Error('Cycle length is usually between 20 and 45 days.'); conc = addD(d, c - 14); }
      else conc = addD(d, -266);
      return [{ label: 'Estimated conception date', value: longDate(conc) }, { label: 'Likely conception window', value: `${longDate(addD(conc, -3))} to ${longDate(addD(conc, 3))}` },
        { label: 'Fertile window (sex that could lead to it)', value: `${longDate(addD(conc, -5))} to ${longDate(conc)}` }, { label: 'Estimated due date', value: longDate(addD(conc, 266)) }];
    },
  },
  'period': {
    fields: [D('lmp', 'First day of last period', '2026-12-01'), N('cycle', 'Cycle length', '28', { suffix: 'days' }), N('len', 'Period length', '5', { suffix: 'days' })],
    compute: (v) => {
      const lmp = parseDate(v.lmp), c = Math.round(num(v, 'cycle')), len = Math.round(num(v, 'len'));
      if (c < 20 || c > 45) throw new Error('Cycle length is usually between 20 and 45 days.');
      if (len < 1 || len >= c) throw new Error('Period length must be at least 1 day and shorter than the cycle.');
      const f = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
      const out: Out[] = [1, 2, 3].map((k) => { const s = addD(lmp, k * c); return { label: k === 1 ? 'Next period' : `Period ${k}`, value: `${f(s)} – ${f(addD(s, len - 1))}` }; });
      const ov = addD(lmp, c - 14);
      out.push({ label: 'Estimated ovulation', value: longDate(ov) }, { label: 'Fertile window', value: `${f(addD(ov, -5))} – ${f(addD(ov, 1))}` });
      return out;
    },
  },
  'waist-to-hip': {
    fields: [SEX, N('waist', 'Waist circumference', '80'), N('hip', 'Hip circumference', '100')],
    compute: (v) => {
      const w = pos(num(v, 'waist'), 'Waist'), h = pos(num(v, 'hip'), 'Hip'), r = w / h, cut = v.sex === 'm' ? 0.9 : 0.85;
      return [{ label: 'Waist-to-hip ratio', value: round(r, 2) }, { label: 'WHO assessment', value: r >= cut ? `At or above the ${cut} cut-off: higher risk (abdominal obesity)` : `Below the ${cut} cut-off: lower risk` }, { label: 'Body shape', value: r >= cut ? 'Apple (more weight around the waist)' : 'Pear (more weight around the hips)' }];
    },
  },
  'bsa': {
    fields: [UNITS, N('w', 'Weight', '70'), N('h', 'Height', '170')],
    compute: (v) => {
      const kg = kgOf(v), cm = cmOf(v);
      const most = Math.sqrt((cm * kg) / 3600), dubois = 0.007184 * kg ** 0.425 * cm ** 0.725, hay = 0.024265 * kg ** 0.5378 * cm ** 0.3964;
      return [{ label: 'Body surface area (Mosteller)', value: `${round(most, 2)} m²` }, { label: 'Du Bois formula', value: `${round(dubois, 2)} m²` }, { label: 'Haycock formula', value: `${round(hay, 2)} m²` }];
    },
  },
  'steps-to-distance': {
    fields: [UNITS, SEX, N('steps', 'Steps', '10000'), N('h', 'Height', '170'), N('stride', 'Your measured stride (optional)', '', { suffix: 'cm or in', optional: true })],
    compute: (v) => {
      const steps = nonneg(num(v, 'steps'), 'Steps'), st = opt(v, 'stride');
      const strideCm = st ? (us(v) ? st * 2.54 : st) : cmOf(v) * (v.sex === 'm' ? 0.415 : 0.413);
      const km = (steps * strideCm) / 100000;
      return [{ label: 'Distance', value: `${round(km, 2)} km · ${round(km / 1.609344, 2)} miles` }, { label: 'Stride length used', value: `${round(strideCm, 1)} cm (${round(strideCm / 2.54, 1)} in)` },
        { label: 'Steps per km / per mile', value: `${round(100000 / strideCm, 0)} / ${round(160934.4 / strideCm, 0)}` }];
    },
  },
  'race-time': {
    fields: [N('d1', 'Recent race distance', '10'), sel('u', 'Unit', 'km', [['km', 'kilometers'], ['mi', 'miles']]), { key: 't1', label: 'Your time (h:mm:ss)', type: 'text', def: '50:00' },
      sel('d2', 'Predict for', '42.195', [['5', '5K'], ['10', '10K'], ['16.0934', '10 miles'], ['21.0975', 'Half marathon'], ['42.195', 'Marathon']])],
    compute: (v) => {
      const d1 = pos(num(v, 'd1'), 'Distance') * (v.u === 'mi' ? 1.609344 : 1), t1 = pos(dur(v.t1), 'Time'), d2 = Number(v.d2 || 42.195);
      const t2 = t1 * (d2 / d1) ** 1.06;
      return [{ label: 'Predicted time', value: hms(t2) }, { label: 'Pace', value: `${hms(t2 / d2)} /km · ${hms((t2 / d2) * 1.609344)} /mile` }, { label: 'Your current pace', value: `${hms(t1 / d1)} /km` }];
    },
  },
  'vo2max': {
    fields: [sel('m', 'Method', 'cooper', [['cooper', 'Cooper 12-minute run'], ['hr', 'Heart rate ratio (Uth)']]),
      N('d', 'Distance covered in 12 minutes', '2400', { suffix: 'meters', when: (v) => v.m !== 'hr' }),
      N('max', 'Maximum heart rate', '190', { suffix: 'bpm', when: (v) => v.m === 'hr' }), N('rest', 'Resting heart rate', '60', { suffix: 'bpm', when: (v) => v.m === 'hr' })],
    compute: (v) => {
      const vo = v.m === 'hr' ? 15.3 * (pos(num(v, 'max'), 'Maximum heart rate') / pos(num(v, 'rest'), 'Resting heart rate')) : (pos(num(v, 'd'), 'Distance') - 504.9) / 44.73;
      if (vo <= 0) throw new Error('That distance is too short for the Cooper formula (it needs more than 505 m).');
      return [{ label: 'Estimated VO2 max', value: `${round(vo, 1)} ml/kg/min` }, { label: 'Formula', value: v.m === 'hr' ? '15.3 × max HR ÷ resting HR' : '(meters − 504.9) ÷ 44.73' }];
    },
  },
  'max-heart-rate': {
    fields: [N('age', 'Age', '40', { suffix: 'years' })],
    compute: (v) => {
      const a = num(v, 'age');
      if (a < 10 || a > 100) throw new Error('Enter an age between 10 and 100.');
      return [{ label: 'Tanaka (208 − 0.7 × age)', value: `${round(208 - 0.7 * a, 0)} bpm` }, { label: 'Classic (220 − age)', value: `${round(220 - a, 0)} bpm` },
        { label: 'Gellish (207 − 0.7 × age)', value: `${round(207 - 0.7 * a, 0)} bpm` }, { label: 'Gulati, for women (206 − 0.88 × age)', value: `${round(206 - 0.88 * a, 0)} bpm` }];
    },
  },
  'weight-loss': {
    fields: [sel('sys', 'Units', 'metric', [['metric', 'kg'], ['us', 'lb']]), N('w', 'Current weight', '90'), N('goal', 'Goal weight', '80'), N('def', 'Daily calorie deficit', '500', { suffix: 'kcal' }), D('start', 'Start date')],
    compute: (v) => {
      const w = num(v, 'w'), g = num(v, 'goal'), d = pos(num(v, 'def'), 'Deficit'), per = us(v) ? 3500 : 7700, u = us(v) ? 'lb' : 'kg';
      if (g >= w) throw new Error('The goal weight must be below the current weight.');
      const dd = Math.ceil(((w - g) * per) / d);
      return [{ label: 'Time to reach goal', value: `${plural(dd, 'day')} (about ${round(dd / 7, 1)} weeks)` }, { label: 'Estimated goal date', value: longDate(addD(parseDate(v.start), dd)) },
        { label: 'Weekly loss', value: `${round((d * 7) / per, 2)} ${u}` }, { label: 'Calories to cut in total', value: `${round((w - g) * per, 0)} kcal` }];
    },
  },
  'ffmi': {
    fields: [UNITS, N('w', 'Weight', '80'), N('h', 'Height', '180'), N('bf', 'Body fat', '15', { suffix: '%' })],
    compute: (v) => {
      const kg = kgOf(v), m = cmOf(v) / 100, bf = num(v, 'bf');
      if (bf < 2 || bf > 60) throw new Error('Body fat must be between 2 and 60%.');
      const lean = kg * (1 - bf / 100), ffmi = lean / (m * m), norm = ffmi + 6.1 * (1.8 - m);
      return [{ label: 'FFMI', value: round(ffmi, 1) }, { label: 'Normalized FFMI (to 1.80 m)', value: round(norm, 1) }, { label: 'Lean (fat-free) mass', value: `${round(lean, 1)} kg (${round(lean / 0.45359237, 1)} lb)` }, { label: 'Fat mass', value: `${round(kg - lean, 1)} kg` }];
    },
  },
  'harris-benedict': {
    fields: [UNITS, SEX, N('age', 'Age', '30', { suffix: 'years' }), N('w', 'Weight', '70'), N('h', 'Height', '170'),
      sel('act', 'Activity', '1.375', [['1.2', 'Sedentary'], ['1.375', 'Light (1–3 days/week)'], ['1.55', 'Moderate (3–5 days/week)'], ['1.725', 'Very active (6–7 days/week)'], ['1.9', 'Extra active']])],
    compute: (v) => {
      const kg = kgOf(v), cm = cmOf(v), a = num(v, 'age'), m = v.sex === 'm';
      const rev = m ? 88.362 + 13.397 * kg + 4.799 * cm - 5.677 * a : 447.593 + 9.247 * kg + 3.098 * cm - 4.33 * a;
      const orig = m ? 66.473 + 13.7516 * kg + 5.0033 * cm - 6.755 * a : 655.0955 + 9.5634 * kg + 1.8496 * cm - 4.6756 * a;
      const act = Number(v.act || 1.2);
      return [{ label: 'BMR (revised Harris-Benedict, 1984)', value: `${round(rev, 0)} kcal/day` }, { label: 'Daily calories at your activity level', value: `${round(rev * act, 0)} kcal/day` }, { label: 'BMR (original 1919 equation)', value: `${round(orig, 0)} kcal/day` }];
    },
  },
  'pregnancy-weight-gain': {
    fields: [UNITS, N('w', 'Weight before pregnancy', '65'), N('h', 'Height', '165'), sel('n', 'Expecting', '1', [['1', 'One baby'], ['2', 'Twins']])],
    compute: (v) => {
      const kg = kgOf(v), m = cmOf(v) / 100, bmi = kg / (m * m), twins = v.n === '2';
      const [cat, single, tw]: [string, [number, number], [number, number] | null] = bmi < 18.5 ? ['Underweight', [12.5, 18], null] : bmi < 25 ? ['Normal weight', [11.5, 16], [17, 25]] : bmi < 30 ? ['Overweight', [7, 11.5], [14, 23]] : ['Obese', [5, 9], [11, 19]];
      const range = twins ? tw : single;
      const out: Out[] = [{ label: 'Pre-pregnancy BMI', value: `${round(bmi, 1)} (${cat})` }];
      if (!range) return [...out, { label: 'Recommended gain', value: 'The IOM has no twin guideline for underweight BMI. Ask your midwife or doctor.' }];
      const f = (x: number) => (us(v) ? `${round(x / 0.45359237, 0)} lb` : `${round(x, 1)} kg`);
      return [...out, { label: 'Recommended total gain (IOM 2009)', value: `${f(range[0])} – ${f(range[1])}` }, { label: 'Weight at delivery', value: `${f(kg + range[0])} – ${f(kg + range[1])}` }];
    },
  },
  'ivf-due-date': {
    fields: [D('d', 'Transfer date', '2026-01-10'), sel('t', 'Embryo', '5', [['5', 'Day 5 blastocyst transfer'], ['3', 'Day 3 embryo transfer'], ['6', 'Day 6 blastocyst transfer'], ['0', 'Egg retrieval / insemination date']])],
    compute: (v) => {
      const d = parseDate(v.d), age = Number(v.t || 5), due = addD(d, 266 - age);
      return [{ label: 'Estimated due date', value: longDate(due) }, { label: 'Equivalent last period date', value: longDate(addD(due, -280)) }, { label: 'Pregnancy on transfer day', value: `2 weeks ${plural(age, 'day')}` }];
    },
  },
  'alcohol-units': {
    fields: [N('ml', 'Drink volume', '568', { suffix: 'ml' }), N('abv', 'Strength (ABV)', '5', { suffix: '%' }), N('q', 'Number of drinks', '1')],
    compute: (v) => {
      const ml = pos(num(v, 'ml'), 'Volume') * nonneg(num(v, 'q'), 'Drinks'), abv = num(v, 'abv');
      if (abv < 0 || abv > 100) throw new Error('ABV must be between 0 and 100%.');
      const units = (ml * abv) / 1000, g = units * 10 * 0.789;
      return [{ label: 'UK units', value: round(units, 1) }, { label: 'Grams of pure alcohol', value: `${round(g, 1)} g` }, { label: 'US standard drinks (14 g)', value: round(g / 14, 1) }, { label: 'Share of the UK weekly guideline (14 units)', value: pct((units / 14) * 100, 0) }];
    },
  },
  // ---------------- dates and time ----------------
  'hours-worked': {
    fields: [{ key: 'shifts', label: 'Shifts, one per line: start-end and optional unpaid break minutes', type: 'list', def: '09:00-17:30 30\n09:00-17:00 30\n08:30-17:00 60\n09:00-18:00 30\n09:00-15:00' },
      N('rate', 'Hourly rate (optional)', '', { optional: true })],
    compute: (v) => {
      const lines = (v.shifts ?? '').split('\n').map((s) => s.trim()).filter(Boolean);
      if (!lines.length) throw new Incomplete('shifts');
      let total = 0;
      for (const ln of lines) {
        const m = /^(\d{1,2}):(\d{2})\s*(?:-|–|to)\s*(\d{1,2}):(\d{2})(?:\s+(\d+))?$/i.exec(ln);
        if (!m || +m[1] > 23 || +m[3] > 23 || +m[2] > 59 || +m[4] > 59) throw new Error(`"${ln}" is not a shift. Use the form 09:00-17:30 30.`);
        let mins = +m[3] * 60 + +m[4] - (+m[1] * 60 + +m[2]);
        if (mins <= 0) mins += 1440;
        mins -= +(m[5] ?? 0);
        if (mins < 0) throw new Error(`The break on "${ln}" is longer than the shift.`);
        total += mins;
      }
      const r = opt(v, 'rate');
      const out: Out[] = [{ label: 'Total hours', value: hm(total) }, { label: 'Decimal hours', value: round(total / 60, 2) }, { label: 'Shifts', value: String(lines.length) }, { label: 'Average per shift', value: hm(total / lines.length) }];
      if (r !== null) out.push({ label: 'Pay at your hourly rate', value: money((total / 60) * r) });
      return out;
    },
  },
  'add-time': {
    fields: [T('t', 'Start time', '09:30'), sel('op', 'Operation', 'add', [['add', 'Add'], ['sub', 'Subtract']]), N('h', 'Hours', '2'), N('m', 'Minutes', '45', { optional: true })],
    compute: (v) => {
      const t = hhmm(v.t), delta = (num(v, 'h') * 60 + (opt(v, 'm') ?? 0)) * (v.op === 'sub' ? -1 : 1), end = t + delta;
      const dayShift = Math.floor(end / 1440);
      return [{ label: 'Result', value: `${clock12(end)} (${clock24(end)})` }, { label: 'Day', value: dayShift === 0 ? 'Same day' : dayShift > 0 ? `${plural(dayShift, 'day')} later` : `${plural(-dayShift, 'day')} earlier` }, { label: 'Time added', value: hm(Math.abs(delta)) }];
    },
  },
  'time-zone': {
    fields: [T('t', 'Time', '09:00'), sel('from', 'From time zone', '330', OFFSETS), sel('to', 'To time zone', '-300', OFFSETS)],
    compute: (v) => {
      const t = hhmm(v.t), a = Number(v.from ?? 0), b = Number(v.to ?? 0), end = t - a + b, shift = Math.floor(end / 1440);
      return [{ label: 'Converted time', value: `${clock12(end)} (${clock24(end)})` }, { label: 'Day', value: shift === 0 ? 'Same day' : shift > 0 ? 'Next day' : 'Previous day' },
        { label: 'Time difference', value: `${b - a >= 0 ? '+' : '−'}${hm(Math.abs(b - a))}` }, { label: 'Same moment in UTC', value: clock24(t - a) }];
    },
  },
  'age-difference': {
    fields: [D('a', 'First person\'s birth date', '1990-05-10'), D('b', 'Second person\'s birth date', '1995-08-20')],
    compute: (v) => {
      let a = parseDate(v.a), b = parseDate(v.b);
      const firstOlder = a <= b;
      if (!firstOlder) [a, b] = [b, a];
      const d = days(a, b);
      return [{ label: 'Age difference', value: ymdText(ymd(a, b)) }, { label: 'In days', value: plural(d, 'day') }, { label: 'In weeks', value: `${plural(Math.floor(d / 7), 'week')} and ${plural(d % 7, 'day')}` }, { label: 'Older', value: d === 0 ? 'Same birthday' : firstOlder ? 'First person' : 'Second person' }];
    },
  },
  'half-birthday': {
    fields: [D('b', 'Birth date', '2000-01-15'), D('on', 'Today\'s date')],
    compute: (v) => {
      const b = parseDate(v.b), on = parseDate(v.on);
      const half = addMonths(b, 6);
      let next = addMonths(half, (on.getUTCFullYear() - half.getUTCFullYear()) * 12);
      if (next < on) next = addMonths(half, (on.getUTCFullYear() + 1 - half.getUTCFullYear()) * 12);
      const n = days(on, next);
      return [{ label: 'Half birthday', value: half.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }) }, { label: 'Next half birthday', value: longDate(next) }, { label: 'Days until then', value: n === 0 ? 'Today!' : plural(n, 'day') }];
    },
  },
  'retirement-date': {
    fields: [D('b', 'Date of birth', '1970-06-15'), N('age', 'Retirement age', '60', { suffix: 'years' }), N('mo', 'Extra months', '0', { optional: true }), D('on', 'Today\'s date')],
    compute: (v) => {
      const b = parseDate(v.b), on = parseDate(v.on), months = Math.round(num(v, 'age') * 12 + (opt(v, 'mo') ?? 0));
      if (months <= 0 || months > 1200) throw new Error('Enter a retirement age between 1 and 100.');
      const r = addMonths(b, months), eom = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0));
      const out: Out[] = [{ label: 'Retirement date', value: longDate(r) }, { label: 'Last day of that month', value: longDate(eom) }];
      out.push(r >= on ? { label: 'Time left', value: `${ymdText(ymd(on, r))} (${plural(days(on, r), 'day')})` } : { label: 'Time since', value: ymdText(ymd(r, on)) });
      if (on >= b) out.push({ label: 'Age today', value: ymdText(ymd(b, on)) });
      return out;
    },
  },
  'military-time': {
    fields: [{ key: 't', label: 'Time (e.g. 1430, 14:30 or 2:30 PM)', type: 'text', def: '1430' }],
    compute: (v) => {
      const s = (v.t ?? '').trim().toUpperCase();
      if (!s) throw new Incomplete('t');
      let mins: number;
      const ampm = /^(\d{1,2})(?::?(\d{2}))?\s*([AP])\.?M?\.?$/.exec(s);
      if (ampm) {
        const h = +ampm[1], m = +(ampm[2] ?? 0);
        if (h < 1 || h > 12 || m > 59) throw new Error('12-hour times run from 12:00 AM to 11:59 PM.');
        mins = (h % 12 + (ampm[3] === 'P' ? 12 : 0)) * 60 + m;
      } else {
        const m24 = /^(\d{1,2}):?(\d{2})$/.exec(s);
        if (!m24 || +m24[1] > 24 || +m24[2] > 59 || (+m24[1] === 24 && +m24[2] > 0)) throw new Error('Enter a time like 1430, 14:30 or 2:30 PM.');
        mins = (+m24[1] % 24) * 60 + +m24[2];
      }
      return [{ label: 'Military time', value: `${clock24(mins).replace(':', '')} hours` }, { label: '24-hour clock', value: clock24(mins) }, { label: '12-hour clock', value: clock12(mins) }];
    },
  },
  'time-to-decimal': {
    fields: [{ key: 't', label: 'Time as h:mm(:ss) or decimal hours', type: 'text', def: '7:45' }],
    compute: (v) => {
      const s = (v.t ?? '').trim();
      if (!s) throw new Incomplete('t');
      let secs: number;
      if (s.includes(':')) {
        const p = s.split(':').map(Number);
        if (p.length > 3 || p.some((x) => !Number.isFinite(x) || x < 0) || p.slice(1).some((x) => x >= 60)) throw new Error('Enter a time like 7:45 or 7:45:30.');
        secs = p[0] * 3600 + (p[1] ?? 0) * 60 + (p[2] ?? 0);
      } else {
        const h = Number(s);
        if (!Number.isFinite(h) || h < 0) throw new Error('Enter a time like 7:45 or decimal hours like 7.75.');
        secs = Math.round(h * 3600);
      }
      return [{ label: 'Decimal hours', value: round(secs / 3600, 4) }, { label: 'Hours and minutes', value: `${hms(secs)} (h:mm:ss)` }, { label: 'Total minutes', value: round(secs / 60, 2) }, { label: 'Total seconds', value: round(secs, 0) }];
    },
  },
  'day-of-year': {
    fields: [D('d', 'Date')],
    compute: (v) => {
      const d = parseDate(v.d), y = d.getUTCFullYear(), start = new Date(Date.UTC(y, 0, 1)), len = days(start, new Date(Date.UTC(y + 1, 0, 1)));
      const n = days(start, d) + 1, [w, wy] = isoWeek(d);
      return [{ label: 'Day of the year', value: `${n} of ${len}` }, { label: 'Days left in the year', value: plural(len - n, 'day') }, { label: 'Year complete', value: pct((n / len) * 100, 1) }, { label: 'ISO week', value: `Week ${w} of ${wy}` }, { label: 'Quarter', value: `Q${Math.floor(d.getUTCMonth() / 3) + 1}` }];
    },
  },
  'hours-between': {
    fields: [D('d1', 'Start date', '2026-01-01'), T('t1', 'Start time', '08:00'), D('d2', 'End date', '2026-01-02'), T('t2', 'End time', '10:30')],
    compute: (v) => {
      const a = parseDate(v.d1).getTime() / 60000 + hhmm(v.t1), b = parseDate(v.d2).getTime() / 60000 + hhmm(v.t2);
      const m = Math.abs(b - a);
      return [{ label: 'Total hours', value: `${round(m / 60, 2)} hours${b < a ? ' (end is before start)' : ''}` }, { label: 'Days, hours, minutes', value: `${plural(Math.floor(m / 1440), 'day')} ${plural(Math.floor((m % 1440) / 60), 'hour')} ${plural(m % 60, 'minute')}` },
        { label: 'Total minutes', value: m.toLocaleString('en-US') }, { label: 'Total seconds', value: (m * 60).toLocaleString('en-US') }];
    },
  },
  'date-from-week': {
    fields: [N('y', 'Year', '2026'), N('w', 'ISO week number', '1')],
    compute: (v) => {
      const y = whole(v, 'y', 'Year'), w = whole(v, 'w', 'Week');
      if (y < 1 || y > 9999) throw new Error('Enter a year between 1 and 9999.');
      const weeks = isoWeek(new Date(Date.UTC(y, 11, 28)))[0];
      if (w < 1 || w > weeks) throw new Error(`${y} has ${weeks} ISO weeks. Enter 1 to ${weeks}.`);
      const jan4 = new Date(Date.UTC(y, 0, 4)), mon = addD(jan4, -((jan4.getUTCDay() + 6) % 7) + (w - 1) * 7);
      return [{ label: 'Week starts (Monday)', value: longDate(mon) }, { label: 'Week ends (Sunday)', value: longDate(addD(mon, 6)) }, { label: 'ISO dates', value: `${iso(mon)} to ${iso(addD(mon, 6))}` }, { label: `ISO weeks in ${y}`, value: String(weeks) }];
    },
  },
  'zodiac': {
    fields: [D('b', 'Birth date', '1995-08-20')],
    compute: (v) => {
      const d = parseDate(v.b), m = d.getUTCMonth() + 1, day = d.getUTCDate(), y = d.getUTCFullYear();
      let sign = ZODIAC[0];
      for (const z of ZODIAC.slice(1)) if (m > z[1] || (m === z[1] && day >= z[2])) sign = z;
      if (m === 12 && day >= 22) sign = ZODIAC[0];
      const animal = ANIMALS[(((y - 4) % 12) + 12) % 12];
      return [{ label: 'Sun sign', value: sign[0] }, { label: 'Element', value: sign[3] }, { label: 'Chinese zodiac', value: m <= 2 ? `${animal} (if born on or after Lunar New Year, otherwise ${ANIMALS[(((y - 5) % 12) + 12) % 12]})` : animal }];
    },
  },
  'reading-time': {
    fields: [N('words', 'Number of words', '1500'), N('rwpm', 'Reading speed', '238', { suffix: 'words per minute' }), N('swpm', 'Speaking speed', '140', { suffix: 'words per minute' })],
    compute: (v) => {
      const w = nonneg(num(v, 'words'), 'Words'), r = pos(num(v, 'rwpm'), 'Reading speed'), s = pos(num(v, 'swpm'), 'Speaking speed');
      const t = (min: number) => (min < 1 ? `${round(min * 60, 0)} seconds` : hms(min * 60).replace(/^(\d+):(\d+)$/, '$1 min $2 s').replace(/^(\d+):(\d+):(\d+)$/, '$1 h $2 min $3 s'));
      return [{ label: 'Reading time', value: t(w / r) }, { label: 'Speaking time (speech or video)', value: t(w / s) }, { label: 'Pages (single-spaced, ~500 words)', value: round(w / 500, 1) }, { label: 'Pages (double-spaced, ~250 words)', value: round(w / 250, 1) }];
    },
  },
  'moon-phase': {
    fields: [D('d', 'Date')],
    compute: (v) => {
      const t = parseDate(v.d).getTime() + 12 * 3600000; // noon UTC
      const age = ((((t - NEW_MOON_2000) / DAY) % SYNODIC) + SYNODIC) % SYNODIC;
      const illum = (1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2;
      const names = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'];
      const name = names[Math.floor((age / SYNODIC) * 8 + 0.5) % 8];
      const toFull = ((SYNODIC / 2 - age) % SYNODIC + SYNODIC) % SYNODIC, toNew = SYNODIC - age;
      const f = (dd: number) => longDate(new Date(Math.floor((t + dd * DAY) / DAY) * DAY));
      return [{ label: 'Moon phase', value: name }, { label: 'Illuminated', value: pct(illum * 100, 0) }, { label: 'Moon age', value: `${round(age, 1)} days` }, { label: 'Next full moon (approx.)', value: f(toFull) }, { label: 'Next new moon (approx.)', value: f(toNew) }];
    },
  },
  // ---------------- maths and school ----------------
  'prime-checker': {
    fields: [N('n', 'Whole number', '97')],
    compute: (v) => {
      const n = whole(v, 'n', 'The number');
      if (n > 1e14) throw new Error('Enter a number up to 100,000,000,000,000.');
      const prime = isPrime(n);
      let f = 0;
      if (!prime && n > 3) { if (n % 2 === 0) f = 2; else for (let i = 3; i * i <= n; i += 2) if (n % i === 0) { f = i; break; } }
      let p = n - 1; while (p >= 2 && !isPrime(p)) p--;
      let q = n + 1; while (!isPrime(q)) q++;
      return [{ label: `Is ${n.toLocaleString('en-US')} prime?`, value: prime ? 'Yes, it is prime' : n < 2 ? 'No (0 and 1 are not prime)' : 'No, it is composite' },
        ...(f ? [{ label: 'Smallest factor', value: `${f.toLocaleString('en-US')} (${f.toLocaleString('en-US')} × ${(n / f).toLocaleString('en-US')})` }] : []),
        { label: 'Previous prime', value: p >= 2 ? p.toLocaleString('en-US') : 'none' }, { label: 'Next prime', value: q.toLocaleString('en-US') }];
    },
  },
  'sig-figs': {
    fields: [{ key: 'x', label: 'Number', type: 'text', def: '0.0045678' }, N('n', 'Round to significant figures', '3')],
    compute: (v) => {
      const s = (v.x ?? '').trim().replace(/,/g, '');
      if (!s) throw new Incomplete('x');
      const m = /^[-+]?(\d*)(?:\.(\d*))?(?:[eE][-+]?\d+)?$/.exec(s);
      if (!m || (!m[1] && !m[2])) throw new Error('Enter a number such as 0.004560 or 1.23e5.');
      const digits = (m[1] ?? '') + (m[2] ?? ''), hasDot = s.includes('.');
      const trimmed = digits.replace(/^0+/, '');
      let count = hasDot ? trimmed.length : trimmed.replace(/0+$/, '').length;
      if (!trimmed) count = hasDot ? Math.max(1, (m[2] ?? '').length) : 1;
      const x = Number(s), n = whole(v, 'n', 'Significant figures');
      if (n < 1 || n > 21) throw new Error('Choose between 1 and 21 significant figures.');
      const r = Number(x.toPrecision(n));
      const dp = r === 0 ? n - 1 : Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(r))));
      const plain = Math.abs(r) >= 1e21 || dp > 20 ? r.toExponential(n - 1) : r.toFixed(dp);
      const out: Out[] = [{ label: `Rounded to ${n} significant figures`, value: plain }, { label: 'Scientific notation', value: x.toExponential(n - 1).replace('e+', ' × 10^').replace('e-', ' × 10^-') },
        { label: 'Significant figures in your number', value: String(count) }];
      if (!hasDot && /0$/.test(trimmed)) out.push({ label: 'Note', value: 'Trailing zeros in a whole number without a decimal point are ambiguous and are not counted.' });
      return out;
    },
  },
  'proportion': {
    fields: [N('a', 'A', '3'), N('b', 'is to B', '4'), N('c', 'as C', '9')],
    compute: (v) => {
      const a = num(v, 'a'), b = num(v, 'b'), c = num(v, 'c');
      if (a === 0) throw new Error('A cannot be zero.');
      const x = (b * c) / a;
      return [{ label: 'is to X', value: sig(x) }, { label: 'Proportion', value: `${sig(a)} : ${sig(b)} = ${sig(c)} : ${sig(x)}` }, { label: 'Cross-multiplication', value: `X = ${sig(b)} × ${sig(c)} ÷ ${sig(a)}` }];
    },
  },
  'add-percent': {
    fields: [N('x', 'Number', '200'), sel('op', 'Operation', 'inc', [['inc', 'Increase by'], ['dec', 'Decrease by']]), N('p', 'Percentage', '15', { suffix: '%' })],
    compute: (v) => {
      const x = num(v, 'x'), p = num(v, 'p') * (v.op === 'dec' ? -1 : 1), r = x * (1 + p / 100);
      return [{ label: 'Result', value: sig(r) }, { label: 'Change', value: `${r - x >= 0 ? '+' : '−'}${sig(Math.abs(r - x))}` }, { label: 'Multiplier', value: `× ${sig(1 + p / 100)}` }];
    },
  },
  'reverse-percent': {
    fields: [N('x', 'Final value', '115'), sel('op', 'After a', 'inc', [['inc', 'Percentage increase of'], ['dec', 'Percentage decrease of']]), N('p', 'Percentage', '15', { suffix: '%' })],
    compute: (v) => {
      const x = num(v, 'x'), p = num(v, 'p') * (v.op === 'dec' ? -1 : 1);
      if (p <= -100) throw new Error('A decrease of 100% or more leaves nothing to reverse.');
      const o = x / (1 + p / 100);
      return [{ label: 'Original value', value: sig(o) }, { label: 'Amount of the change', value: sig(Math.abs(x - o)) }, { label: 'Check', value: `${sig(o)} × ${sig(1 + p / 100)} = ${sig(x)}` }];
    },
  },
  'cumulative-gpa': {
    fields: [N('g', 'Current cumulative GPA', '3.2'), N('c', 'Credits completed', '60'), N('ng', 'This term\'s GPA', '3.8'), N('nc', 'This term\'s credits', '15'), N('target', 'Target GPA (optional)', '', { optional: true })],
    compute: (v) => {
      const g = num(v, 'g'), c = nonneg(num(v, 'c'), 'Credits'), ng = num(v, 'ng'), nc = pos(num(v, 'nc'), 'Term credits');
      if ([g, ng].some((x) => x < 0 || x > 5)) throw new Error('GPA values should be between 0 and 5.');
      const cum = (g * c + ng * nc) / (c + nc), t = opt(v, 'target');
      const out: Out[] = [{ label: 'New cumulative GPA', value: round(cum, 3) }, { label: 'Total credits', value: sig(c + nc) }, { label: 'Total grade points', value: round(g * c + ng * nc, 2) }];
      if (t !== null) { const need = (t * (c + nc) - g * c) / nc; out.push({ label: `Term GPA needed for ${t}`, value: need > 4 ? `${round(need, 2)} (above 4.0, not reachable in one term)` : need < 0 ? 'Already reached' : round(need, 2) }); }
      return out;
    },
  },
  'linear-system': {
    fields: [N('a1', 'Equation 1: a₁ (x)', '2'), N('b1', 'b₁ (y)', '3'), N('c1', '= c₁', '8'), N('a2', 'Equation 2: a₂ (x)', '1'), N('b2', 'b₂ (y)', '-1'), N('c2', '= c₂', '-1')],
    compute: (v) => {
      const [a1, b1, c1, a2, b2, c2] = ['a1', 'b1', 'c1', 'a2', 'b2', 'c2'].map((k) => num(v, k));
      const det = a1 * b2 - a2 * b1;
      if (Math.abs(det) < 1e-12) {
        const consistent = Math.abs(a1 * c2 - a2 * c1) < 1e-12 && Math.abs(b1 * c2 - b2 * c1) < 1e-12;
        return [{ label: 'Solution', value: consistent ? 'Infinitely many solutions (the lines are the same)' : 'No solution (the lines are parallel)' }, { label: 'Determinant', value: '0' }];
      }
      const x = (c1 * b2 - c2 * b1) / det, y = (a1 * c2 - a2 * c1) / det;
      return [{ label: 'x', value: sig(x) }, { label: 'y', value: sig(y) }, { label: 'Determinant (a₁b₂ − a₂b₁)', value: sig(det) }];
    },
  },
  'binomial': {
    fields: [N('n', 'Number of trials (n)', '10'), N('p', 'Probability of success (p)', '0.5'), N('k', 'Number of successes (k)', '3')],
    compute: (v) => {
      const n = whole(v, 'n', 'Trials'), k = whole(v, 'k', 'Successes'), p = num(v, 'p');
      if (n > 100000) throw new Error('Use 100,000 trials or fewer.');
      if (p < 0 || p > 1) throw new Error('p is a probability between 0 and 1. For percentages, divide by 100.');
      if (k > n) throw new Error('Successes cannot exceed trials.');
      const pmf = (i: number) => (p === 0 ? (i === 0 ? 1 : 0) : p === 1 ? (i === n ? 1 : 0) : Math.exp(lnC(n, i) + i * Math.log(p) + (n - i) * Math.log(1 - p)));
      let le = 0; for (let i = 0; i <= k; i++) le += pmf(i);
      const eq = pmf(k), f = (x: number) => sig(Math.min(1, Math.max(0, x)), 8);
      return [{ label: `P(X = ${k})`, value: f(eq) }, { label: `P(X ≤ ${k})`, value: f(le) }, { label: `P(X < ${k})`, value: f(le - eq) }, { label: `P(X ≥ ${k})`, value: f(1 - le + eq) }, { label: `P(X > ${k})`, value: f(1 - le) },
        { label: 'Mean and standard deviation', value: `${sig(n * p)} and ${sig(Math.sqrt(n * p * (1 - p)), 6)}` }];
    },
  },
  'odds': {
    fields: [sel('f', 'I have', 'dec', [['dec', 'Decimal odds (e.g. 2.50)'], ['frac', 'Fractional odds (e.g. 3/2)'], ['us', 'American odds (e.g. +150 or −200)'], ['prob', 'Probability (%)']]), { key: 'x', label: 'Odds', type: 'text', def: '2.5' }],
    compute: (v) => {
      const s = (v.x ?? '').trim();
      if (!s) throw new Incomplete('x');
      let p: number;
      if (v.f === 'frac') { const m = /^(\d+(?:\.\d+)?)\s*[/:-]\s*(\d+(?:\.\d+)?)$/.exec(s); if (!m || !+m[2]) throw new Error('Enter fractional odds like 3/2 or 5/1.'); p = +m[2] / (+m[1] + +m[2]); }
      else {
        const x = Number(s.replace(/^\+/, ''));
        if (!Number.isFinite(x)) throw new Error('Enter a number.');
        if (v.f === 'us') { if (Math.abs(x) < 100) throw new Error('American odds are +100 or more, or −100 or less.'); p = x > 0 ? 100 / (x + 100) : -x / (-x + 100); }
        else if (v.f === 'prob') { if (x <= 0 || x >= 100) throw new Error('Enter a probability between 0 and 100%.'); p = x / 100; }
        else { if (x <= 1) throw new Error('Decimal odds are greater than 1.'); p = 1 / x; }
      }
      const dec = 1 / p, [fn, fd] = fraction(dec - 1, 100), am = dec >= 2 ? (dec - 1) * 100 : -100 / (dec - 1);
      return [{ label: 'Implied probability', value: pct(p * 100, 2) }, { label: 'Decimal odds', value: round(dec, 3) }, { label: 'Fractional odds', value: `${fn}/${fd}${Math.abs(fn / fd - (dec - 1)) > 1e-6 ? ' (nearest)' : ''}` },
        { label: 'American odds', value: `${am > 0 ? '+' : '−'}${round(Math.abs(am), 0)}` }, { label: 'Profit on a 10 stake', value: money(10 * (dec - 1)) }];
    },
  },
  'arithmetic-sequence': {
    fields: [N('a', 'First term (a₁)', '3'), N('d', 'Common difference (d)', '4'), N('n', 'Number of terms (n)', '10')],
    compute: (v) => {
      const a = num(v, 'a'), d = num(v, 'd'), n = whole(v, 'n', 'Number of terms');
      if (n < 1) throw new Error('n must be at least 1.');
      const an = a + (n - 1) * d;
      const first = Array.from({ length: Math.min(n, 8) }, (_, i) => sig(a + i * d)).join(', ') + (n > 8 ? ', …' : '');
      return [{ label: `Term ${n} (aₙ)`, value: sig(an) }, { label: `Sum of the first ${n} terms`, value: sig((n * (a + an)) / 2) }, { label: 'Sequence', value: first }, { label: 'Formula', value: `aₙ = ${sig(a)} + (n − 1) × ${sig(d)}` }];
    },
  },
  'geometric-sequence': {
    fields: [N('a', 'First term (a₁)', '2'), N('r', 'Common ratio (r)', '3'), N('n', 'Number of terms (n)', '5')],
    compute: (v) => {
      const a = num(v, 'a'), r = num(v, 'r'), n = whole(v, 'n', 'Number of terms');
      if (n < 1) throw new Error('n must be at least 1.');
      const an = a * r ** (n - 1), sum = r === 1 ? a * n : (a * (r ** n - 1)) / (r - 1);
      const first = Array.from({ length: Math.min(n, 8) }, (_, i) => sig(a * r ** i)).join(', ') + (n > 8 ? ', …' : '');
      return [{ label: `Term ${n} (aₙ)`, value: sig(an) }, { label: `Sum of the first ${n} terms`, value: sig(sum) }, { label: 'Sum to infinity', value: Math.abs(r) < 1 ? sig(a / (1 - r)) : 'does not converge (|r| ≥ 1)' }, { label: 'Sequence', value: first }];
    },
  },
  'arc-length': {
    fields: [N('r', 'Radius', '10'), N('a', 'Central angle', '90'), sel('u', 'Angle unit', 'deg', [['deg', 'Degrees'], ['rad', 'Radians']])],
    compute: (v) => {
      const r = pos(num(v, 'r'), 'Radius'), a = pos(num(v, 'a'), 'Angle'), th = v.u === 'rad' ? a : (a * Math.PI) / 180;
      return [{ label: 'Arc length', value: sig(r * th, 8) }, { label: 'Sector area', value: sig(0.5 * r * r * th, 8) }, { label: 'Chord length', value: sig(2 * r * Math.sin(Math.min(th, 2 * Math.PI) / 2), 8) }, { label: 'Angle', value: `${sig((th * 180) / Math.PI, 8)}° = ${sig(th, 8)} rad` }];
    },
  },
  'surface-area': {
    fields: [sel('shape', 'Shape', 'cylinder', [['cube', 'Cube'], ['box', 'Box (cuboid)'], ['sphere', 'Sphere'], ['cylinder', 'Cylinder'], ['cone', 'Cone'], ['hemisphere', 'Hemisphere']]),
      N('a', 'Side / length / radius', '3'), N('b', 'Width', '4', { when: (v) => v.shape === 'box' }), N('h', 'Height', '10', { when: (v) => ['box', 'cylinder', 'cone'].includes(v.shape) })],
    compute: (v) => {
      const a = pos(num(v, 'a'), 'Size'), P = Math.PI;
      switch (v.shape) {
        case 'cube': return [{ label: 'Surface area', value: sig(6 * a * a, 8) }, { label: 'One face', value: sig(a * a, 8) }];
        case 'box': { const b = pos(num(v, 'b'), 'Width'), h = pos(num(v, 'h'), 'Height'); return [{ label: 'Surface area', value: sig(2 * (a * b + a * h + b * h), 8) }, { label: 'Top and bottom', value: sig(2 * a * b, 8) }, { label: 'Four sides', value: sig(2 * h * (a + b), 8) }]; }
        case 'sphere': return [{ label: 'Surface area', value: sig(4 * P * a * a, 8) }];
        case 'hemisphere': return [{ label: 'Total surface area (with flat base)', value: sig(3 * P * a * a, 8) }, { label: 'Curved surface only', value: sig(2 * P * a * a, 8) }];
        case 'cone': { const h = pos(num(v, 'h'), 'Height'), s = Math.hypot(a, h); return [{ label: 'Surface area', value: sig(P * a * (a + s), 8) }, { label: 'Curved (lateral) area', value: sig(P * a * s, 8) }, { label: 'Base', value: sig(P * a * a, 8) }, { label: 'Slant height', value: sig(s, 8) }]; }
        default: { const h = pos(num(v, 'h'), 'Height'); return [{ label: 'Surface area', value: sig(2 * P * a * (a + h), 8) }, { label: 'Curved (lateral) area', value: sig(2 * P * a * h, 8) }, { label: 'Both ends', value: sig(2 * P * a * a, 8) }]; }
      }
    },
  },
  'polygon': {
    fields: [N('n', 'Number of sides', '6'), N('s', 'Side length', '5')],
    compute: (v) => {
      const n = whole(v, 'n', 'Number of sides'), s = pos(num(v, 's'), 'Side length');
      if (n < 3 || n > 10000) throw new Error('A polygon has at least 3 sides.');
      const t = Math.tan(Math.PI / n);
      return [{ label: 'Area', value: sig((n * s * s) / (4 * t), 8) }, { label: 'Perimeter', value: sig(n * s, 8) }, { label: 'Interior angle', value: `${sig(((n - 2) * 180) / n, 8)}°` },
        { label: 'Sum of interior angles', value: `${sig((n - 2) * 180)}°` }, { label: 'Exterior angle', value: `${sig(360 / n, 8)}°` }, { label: 'Apothem (inradius)', value: sig(s / (2 * t), 8) },
        { label: 'Circumradius', value: sig(s / (2 * Math.sin(Math.PI / n)), 8) }, { label: 'Diagonals', value: String((n * (n - 3)) / 2) }];
    },
  },
  'percentile': {
    fields: [{ key: 'xs', label: 'Data set (separated by commas, spaces or new lines)', type: 'list', def: '1, 2, 3, 4, 5, 6, 7, 8, 9, 10' }, N('p', 'Percentile', '90', { suffix: 'th' }), N('x', 'Percentile rank of value (optional)', '', { optional: true })],
    compute: (v) => {
      const s = [...list(v.xs)].sort((a, b) => a - b), n = s.length, p = num(v, 'p');
      if (p < 0 || p > 100) throw new Error('The percentile must be between 0 and 100.');
      const q = (pp: number) => { const r = (pp / 100) * (n - 1), lo = Math.floor(r); return lo + 1 < n ? s[lo] + (r - lo) * (s[lo + 1] - s[lo]) : s[lo]; };
      const out: Out[] = [{ label: `${sig(p)}th percentile`, value: sig(q(p)) }, { label: 'Quartiles Q1 / median / Q3', value: `${sig(q(25))} / ${sig(q(50))} / ${sig(q(75))}` }, { label: 'Interquartile range', value: sig(q(75) - q(25)) }];
      const x = opt(v, 'x');
      if (x !== null) { const below = s.filter((y) => y < x).length, eq = s.filter((y) => y === x).length; out.push({ label: `Percentile rank of ${sig(x)}`, value: pct(((below + 0.5 * eq) / n) * 100, 1) }); }
      return out;
    },
  },
  'confidence-interval': {
    fields: [N('m', 'Sample mean', '50'), N('sd', 'Standard deviation', '10'), N('n', 'Sample size', '100'), CONF],
    compute: (v) => {
      const m = num(v, 'm'), sd = nonneg(num(v, 'sd'), 'Standard deviation'), n = pos(num(v, 'n'), 'Sample size'), z = Z[v.conf ?? '95'] ?? Z['95'];
      const se = sd / Math.sqrt(n), e = z * se;
      return [{ label: `${v.conf ?? '95'}% confidence interval`, value: `${sig(m - e, 8)} to ${sig(m + e, 8)}` }, { label: 'Margin of error (±)', value: sig(e, 8) }, { label: 'Standard error', value: sig(se, 8) }, { label: 'z value used', value: sig(z, 6) }];
    },
  },
  'sample-size': {
    fields: [CONF, N('e', 'Margin of error', '5', { suffix: '%' }), N('p', 'Expected proportion', '50', { suffix: '%' }), N('pop', 'Population size (optional)', '', { optional: true })],
    compute: (v) => {
      const z = Z[v.conf ?? '95'] ?? Z['95'], e = pos(num(v, 'e'), 'Margin of error') / 100, p = num(v, 'p') / 100;
      if (p <= 0 || p >= 1) throw new Error('The proportion must be between 0 and 100%. Use 50% if unsure.');
      const n0 = (z * z * p * (1 - p)) / (e * e), N_ = opt(v, 'pop');
      const out: Out[] = [{ label: 'Sample size needed', value: String(Math.ceil(N_ ? n0 / (1 + (n0 - 1) / N_) : n0)) }, { label: 'For an unlimited population', value: String(Math.ceil(n0)) }];
      if (N_) out.push({ label: 'Share of the population', value: pct((Math.ceil(n0 / (1 + (n0 - 1) / N_)) / N_) * 100, 1) });
      return out;
    },
  },
  'factors': {
    fields: [N('n', 'Whole number', '28')],
    compute: (v) => {
      const n = whole(v, 'n', 'The number');
      if (n < 1 || n > 1e12) throw new Error('Enter a whole number from 1 to 1,000,000,000,000.');
      const lo: number[] = [], hi: number[] = [];
      for (let i = 1; i * i <= n; i++) if (n % i === 0) { lo.push(i); if (i * i !== n) hi.unshift(n / i); }
      const all = [...lo, ...hi], sum = all.reduce((s, x) => s + x, 0), proper = sum - n;
      const kind = n === 1 ? 'Deficient' : proper === n ? 'Perfect' : proper > n ? 'Abundant' : 'Deficient';
      const shown = all.length > 200 ? `${all.slice(0, 200).join(', ')}, … (first 200 shown)` : all.join(', ');
      return [{ label: 'Factors', value: shown }, { label: 'Number of factors', value: String(all.length) }, { label: 'Factor pairs', value: lo.slice(0, 50).map((x) => `${x} × ${n / x}`).join(', ') + (lo.length > 50 ? ', …' : '') },
        { label: 'Sum of factors', value: sum.toLocaleString('en-US') }, { label: 'Type', value: `${kind}${all.length === 2 ? ', prime' : ''}` }];
    },
  },
  'at-least-once': {
    fields: [N('p', 'Chance of the event on one try', '5', { suffix: '%' }), N('n', 'Number of tries', '20')],
    compute: (v) => {
      const p = num(v, 'p') / 100, n = whole(v, 'n', 'Number of tries');
      if (p <= 0 || p >= 1) throw new Error('The chance must be between 0 and 100% (exclusive).');
      const need = (t: number) => Math.ceil(Math.log(1 - t) / Math.log(1 - p));
      return [{ label: 'Chance of at least once', value: pct((1 - (1 - p) ** n) * 100, 2) }, { label: 'Chance of never', value: pct((1 - p) ** n * 100, 2) }, { label: 'Expected number of times', value: sig(n * p, 6) },
        { label: 'Tries for a 50% / 90% / 95% chance', value: `${need(0.5)} / ${need(0.9)} / ${need(0.95)}` }];
    },
  },
  'linear-regression': {
    fields: [{ key: 'x', label: 'X values', type: 'list', def: '1, 2, 3, 4, 5' }, { key: 'y', label: 'Y values (same order)', type: 'list', def: '2, 4, 5, 4, 5' }, N('px', 'Predict Y for X = (optional)', '', { optional: true })],
    compute: (v) => {
      const x = list(v.x), y = list(v.y), n = x.length;
      if (n !== y.length) throw new Error(`You entered ${n} X values and ${y.length} Y values. They must match.`);
      if (n < 2) throw new Error('Enter at least two points.');
      const mx = x.reduce((s, a) => s + a, 0) / n, my = y.reduce((s, a) => s + a, 0) / n;
      let sxx = 0, sxy = 0, syy = 0;
      for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }
      if (sxx === 0) throw new Error('All X values are the same, so no line can be fitted.');
      const b = sxy / sxx, a = my - b * mx, r = syy === 0 ? 1 : sxy / Math.sqrt(sxx * syy), px = opt(v, 'px');
      const out: Out[] = [{ label: 'Regression line', value: `y = ${sig(b, 6)}x ${a < 0 ? '−' : '+'} ${sig(Math.abs(a), 6)}` }, { label: 'Slope', value: sig(b, 8) }, { label: 'Intercept', value: sig(a, 8) },
        { label: 'Correlation (r)', value: sig(r, 6) }, { label: 'R²', value: sig(r * r, 6) }];
      if (px !== null) out.push({ label: `Predicted Y at X = ${sig(px)}`, value: sig(a + b * px, 8) });
      return out;
    },
  },
  'right-triangle': {
    fields: [N('A', 'Angle A', '30', { suffix: 'degrees' }), sel('k', 'Known side', 'c', [['a', 'Side a (opposite angle A)'], ['b', 'Side b (adjacent to angle A)'], ['c', 'Hypotenuse c']]), N('s', 'Length of that side', '10')],
    compute: (v) => {
      const A = num(v, 'A'), s = pos(num(v, 's'), 'Side');
      if (A <= 0 || A >= 90) throw new Error('Angle A must be between 0 and 90 degrees.');
      const t = (A * Math.PI) / 180;
      const c = v.k === 'a' ? s / Math.sin(t) : v.k === 'b' ? s / Math.cos(t) : s, a = c * Math.sin(t), b = c * Math.cos(t);
      return [{ label: 'Side a (opposite A)', value: sig(a, 8) }, { label: 'Side b (adjacent to A)', value: sig(b, 8) }, { label: 'Hypotenuse c', value: sig(c, 8) },
        { label: 'Angles', value: `A = ${sig(A)}°, B = ${sig(90 - A)}°, C = 90°` }, { label: 'Area', value: sig((a * b) / 2, 8) }, { label: 'Perimeter', value: sig(a + b + c, 8) }];
    },
  },
  // ---------------- home, garden and kitchen ----------------
  'tile': {
    fields: [sel('sys', 'Units', 'metric', [['metric', 'Metric (m and cm)'], ['us', 'US (ft and in)']]), N('l', 'Area length', '4', { suffix: 'm or ft' }), N('w', 'Area width', '3', { suffix: 'm or ft' }),
      N('tl', 'Tile length', '30', { suffix: 'cm or in' }), N('tw', 'Tile width', '30', { suffix: 'cm or in' }), N('waste', 'Extra for cuts and breakage', '10', { suffix: '%' }), N('box', 'Tiles per box (optional)', '', { optional: true })],
    compute: (v) => {
      const area = pos(num(v, 'l'), 'Length') * pos(num(v, 'w'), 'Width'), tile = (pos(num(v, 'tl'), 'Tile length') * pos(num(v, 'tw'), 'Tile width')) / (us(v) ? 144 : 10000);
      const exact = area / tile, n = Math.ceil(exact * (1 + nonneg(num(v, 'waste'), 'Waste') / 100) - 1e-9), box = opt(v, 'box'), u = us(v) ? 'sq ft' : 'm²';
      const out: Out[] = [{ label: 'Tiles to buy', value: n.toLocaleString('en-US') }, { label: 'Area', value: `${round(area, 2)} ${u}` }, { label: 'Tiles without extra', value: String(Math.ceil(exact - 1e-9)) }];
      if (box) out.push({ label: 'Boxes', value: String(Math.ceil(n / box)) });
      return out;
    },
  },
  'mulch': {
    fields: [sel('sys', 'Units', 'us', [['us', 'US (ft and inches)'], ['metric', 'Metric (m and cm)']]), N('l', 'Length', '10', { suffix: 'ft or m' }), N('w', 'Width', '10', { suffix: 'ft or m' }), N('d', 'Depth', '3', { suffix: 'in or cm' }),
      N('bag', 'Bag size', '2', { suffix: 'cu ft or liters' })],
    compute: (v) => {
      const l = pos(num(v, 'l'), 'Length'), w = pos(num(v, 'w'), 'Width'), d = pos(num(v, 'd'), 'Depth'), bag = pos(num(v, 'bag'), 'Bag size');
      if (us(v)) {
        const ft3 = l * w * (d / 12);
        return [{ label: 'Volume', value: `${round(ft3 / 27, 2)} cubic yards (${round(ft3, 1)} cu ft)` }, { label: 'Bags needed', value: String(Math.ceil(ft3 / bag - 1e-9)) }, { label: 'Area covered', value: `${round(l * w, 1)} sq ft` }];
      }
      const m3 = l * w * (d / 100);
      return [{ label: 'Volume', value: `${round(m3, 3)} m³ (${round(m3 * 1000, 0)} liters)` }, { label: 'Bags needed', value: String(Math.ceil((m3 * 1000) / bag - 1e-9)) }, { label: 'Area covered', value: `${round(l * w, 2)} m²` }];
    },
  },
  'wallpaper': {
    fields: [sel('sys', 'Units', 'metric', [['metric', 'Metric (m and cm)'], ['us', 'US (ft and in)']]), N('w', 'Total width of walls', '14', { suffix: 'm or ft' }), N('h', 'Wall height', '2.4', { suffix: 'm or ft' }),
      N('rw', 'Roll width', '53', { suffix: 'cm or in' }), N('rl', 'Roll length', '10.05', { suffix: 'm or ft' }), N('rep', 'Pattern repeat', '0', { suffix: 'cm or in', optional: true })],
    compute: (v) => {
      const L = us(v) ? 0.3048 : 1, S = us(v) ? 0.0254 : 0.01;
      const w = pos(num(v, 'w'), 'Width') * L, h = pos(num(v, 'h'), 'Height') * L, rw = pos(num(v, 'rw'), 'Roll width') * S, rl = pos(num(v, 'rl'), 'Roll length') * L, rep = (opt(v, 'rep') ?? 0) * S;
      const raw = h + 0.1, strip = rep > 0 ? Math.ceil(raw / rep - 1e-9) * rep : raw;
      const perRoll = Math.floor(rl / strip + 1e-9);
      if (perRoll < 1) throw new Error('One roll is shorter than a single drop. Check the roll length and wall height.');
      const strips = Math.ceil(w / rw - 1e-9), rolls = Math.ceil(strips / perRoll);
      return [{ label: 'Rolls needed', value: String(rolls) }, { label: 'Drops (strips) needed', value: String(strips) }, { label: 'Drops per roll', value: String(perRoll) }, { label: 'Length of each drop (incl. trim)', value: us(v) ? `${round(strip / 0.3048, 2)} ft` : `${round(strip, 2)} m` }];
    },
  },
  'drywall': {
    fields: [sel('sys', 'Units', 'us', [['us', 'US (ft)'], ['metric', 'Metric (m)']]), N('p', 'Total wall length (room perimeter)', '48', { suffix: 'ft or m' }), N('h', 'Wall height', '8', { suffix: 'ft or m' }),
      N('ceil', 'Ceiling area to cover (optional)', '', { suffix: 'sq ft or m²', optional: true }), N('open', 'Area of doors and windows', '40', { suffix: 'sq ft or m²', optional: true }),
      sel('sheet', 'Sheet size', '32', [['32', '4 × 8 ft (1.2 × 2.4 m)'], ['40', '4 × 10 ft (1.2 × 3.0 m)'], ['48', '4 × 12 ft (1.2 × 3.6 m)']]), N('waste', 'Waste allowance', '10', { suffix: '%' })],
    compute: (v) => {
      const area = pos(num(v, 'p'), 'Wall length') * pos(num(v, 'h'), 'Height') + (opt(v, 'ceil') ?? 0) - (opt(v, 'open') ?? 0);
      if (area <= 0) throw new Error('The openings are larger than the wall area.');
      const sheetFt = Number(v.sheet || 32), sheet = us(v) ? sheetFt : (sheetFt / 32) * 2.88, u = us(v) ? 'sq ft' : 'm²';
      const n = Math.ceil((area * (1 + nonneg(num(v, 'waste'), 'Waste') / 100)) / sheet - 1e-9);
      return [{ label: 'Sheets needed', value: String(n) }, { label: 'Area to cover', value: `${round(area, 1)} ${u}` }, { label: 'Area of one sheet', value: `${round(sheet, 2)} ${u}` }];
    },
  },
  'fence': {
    fields: [{ key: 'runs', label: 'Length of each straight run (separate with commas)', type: 'list', def: '100' }, N('s', 'Maximum post spacing', '8', { suffix: 'ft or m' }),
      sel('loop', 'Layout', 'open', [['open', 'Open (runs connect end to end, not a closed loop)'], ['closed', 'Closed loop (fully enclosed)']]), N('rails', 'Rails per section', '2', { optional: true })],
    compute: (v) => {
      const runs = list(v.runs), s = pos(num(v, 's'), 'Post spacing');
      if (runs.some((r) => r <= 0)) throw new Error('Each run must be longer than zero.');
      const sections = runs.reduce((t, r) => t + Math.ceil(r / s - 1e-9), 0), posts = v.loop === 'closed' ? sections : sections + 1, rails = opt(v, 'rails') ?? 0;
      return [{ label: 'Posts', value: String(posts) }, { label: 'Sections (panels)', value: String(sections) }, { label: 'Rails', value: String(sections * rails) }, { label: 'Total fence length', value: sig(runs.reduce((t, r) => t + r, 0)) }];
    },
  },
  'roof-pitch': {
    fields: [N('rise', 'Rise', '6'), N('run', 'Run (same unit)', '12'), N('area', 'Building footprint incl. overhangs (optional)', '', { suffix: 'sq ft', optional: true })],
    compute: (v) => {
      const rise = nonneg(num(v, 'rise'), 'Rise'), run = pos(num(v, 'run'), 'Run'), k = rise / run, f = Math.sqrt(1 + k * k), a = opt(v, 'area');
      const out: Out[] = [{ label: 'Pitch', value: `${round(k * 12, 2)}/12` }, { label: 'Angle', value: `${round((Math.atan(k) * 180) / Math.PI, 2)}°` }, { label: 'Slope', value: pct(k * 100, 1) }, { label: 'Rafter (slope) factor', value: round(f, 4) }];
      if (a) out.push({ label: 'Roof area', value: `${round(a * f, 0)} sq ft` }, { label: 'Roofing squares (100 sq ft)', value: round((a * f) / 100, 2) });
      return out;
    },
  },
  'stairs': {
    fields: [sel('sys', 'Units', 'us', [['us', 'Inches'], ['metric', 'Centimeters']]), N('rise', 'Total rise (floor to floor)', '108'),
      N('max', 'Maximum riser height', '7.75', { when: (v) => v.sys !== 'metric' }), N('tread', 'Tread depth', '10', { when: (v) => v.sys !== 'metric' }),
      N('maxc', 'Maximum riser height', '19', { when: (v) => v.sys === 'metric' }), N('treadc', 'Tread depth', '25', { when: (v) => v.sys === 'metric' })],
    compute: (v) => {
      const m = v.sys === 'metric', u = m ? 'cm' : 'in', rise = pos(num(v, 'rise'), 'Total rise'), max = pos(num(v, m ? 'maxc' : 'max'), 'Maximum riser'), tread = pos(num(v, m ? 'treadc' : 'tread'), 'Tread depth');
      const risers = Math.ceil(rise / max - 1e-9), rh = rise / risers, treads = risers - 1, run = treads * tread;
      return [{ label: 'Number of risers (steps)', value: String(risers) }, { label: 'Riser height', value: `${round(rh, 2)} ${u}` }, { label: 'Number of treads', value: String(treads) },
        { label: 'Total run', value: `${round(run, 1)} ${u}` }, { label: 'Stringer length (approx.)', value: `${round(Math.hypot(rise, run), 1)} ${u}` }, { label: 'Stair angle', value: `${round((Math.atan(rh / tread) * 180) / Math.PI, 1)}°` },
        { label: 'Comfort check (2 risers + 1 tread)', value: `${round(2 * rh + tread, 1)} ${u} (ideal ${m ? '61–64 cm' : '24–25 in'})` }];
    },
  },
  'recipe-scaler': {
    fields: [N('from', 'Recipe serves', '4'), N('to', 'You want to serve', '6'), { key: 'ing', label: 'Ingredients, one per line, quantity first', type: 'list', def: '2 cups flour\n1 1/2 tsp baking powder\n3/4 cup sugar\n2 eggs\n125 g butter\nPinch of salt' }],
    compute: (v) => {
      const f = pos(num(v, 'to'), 'Servings') / pos(num(v, 'from'), 'Servings');
      const lines = (v.ing ?? '').split('\n').map((s) => s.trim()).filter(Boolean);
      if (!lines.length) throw new Incomplete('ing');
      const out: Out[] = [{ label: 'Scale factor', value: `× ${sig(f, 4)}` }];
      for (const ln of lines.slice(0, 60)) { const q = leadingQty(ln); out.push({ label: ln, value: q ? `${niceQty(q[0] * f)} ${q[1]}`.trim() : `${ln} (adjust to taste)` }); }
      return out;
    },
  },
  'oven-temp': {
    fields: [N('t', 'Temperature or gas mark', '180'), sel('u', 'From', 'c', [['c', '°C'], ['f', '°F'], ['gas', 'Gas mark']])],
    compute: (v) => {
      const x = num(v, 't');
      let f: number;
      if (v.u === 'gas') { if (x < 0.25 || x > 10) throw new Error('Gas marks run from 1/4 (enter 0.25) to 10.'); f = x >= 1 ? 250 + 25 * x : x >= 0.5 ? 250 : 225; }
      else f = v.u === 'f' ? x : (x * 9) / 5 + 32;
      const c = ((f - 32) * 5) / 9, gas = f < 237.5 ? '1/4' : f < 262.5 ? '1/2' : f > 487.5 ? 'above 9' : String(Math.round((f - 250) / 25));
      const desc = f < 300 ? 'Very cool / cool' : f < 350 ? 'Moderately slow' : f < 375 ? 'Moderate' : f < 425 ? 'Moderately hot' : f < 450 ? 'Hot' : 'Very hot';
      return [{ label: 'Celsius', value: `${round(c, 0)} °C` }, { label: 'Fahrenheit', value: `${round(f, 0)} °F` }, { label: 'Gas mark (nearest)', value: f < 200 || f > 550 ? 'outside the gas mark range' : gas },
        { label: 'Fan / convection oven', value: `${round(c - 20, 0)} °C · ${round(f - 25, 0)} °F` }, { label: 'Description', value: desc }];
    },
  },
  'pizza': {
    fields: [N('d1', 'Pizza 1 diameter', '12', { suffix: 'in or cm' }), N('p1', 'Pizza 1 price', '12'), N('d2', 'Pizza 2 diameter', '16', { suffix: 'in or cm' }), N('p2', 'Pizza 2 price', '18')],
    compute: (v) => {
      const d1 = pos(num(v, 'd1'), 'Diameter'), d2 = pos(num(v, 'd2'), 'Diameter'), p1 = pos(num(v, 'p1'), 'Price'), p2 = pos(num(v, 'p2'), 'Price');
      const a1 = Math.PI * (d1 / 2) ** 2, a2 = Math.PI * (d2 / 2) ** 2, u1 = p1 / a1, u2 = p2 / a2;
      return [{ label: 'Better value', value: Math.abs(u1 - u2) < 1e-12 ? 'Same price per area' : u1 < u2 ? `Pizza 1 (${pct((1 - u1 / u2) * 100, 1)} cheaper per area)` : `Pizza 2 (${pct((1 - u2 / u1) * 100, 1)} cheaper per area)` },
        { label: 'Area: pizza 1 / pizza 2', value: `${round(a1, 1)} / ${round(a2, 1)} sq units` }, { label: 'Price per 100 sq units', value: `${money(u1 * 100)} / ${money(u2 * 100)}` }, { label: 'One pizza 2 equals', value: `${round(a2 / a1, 2)} × pizza 1` }];
    },
  },
  'turkey': {
    fields: [sel('sys', 'Units', 'us', [['us', 'Pounds'], ['metric', 'Kilograms']]), N('w', 'Turkey weight', '14'), sel('st', 'Stuffed?', 'no', [['no', 'Unstuffed'], ['yes', 'Stuffed']])],
    compute: (v) => {
      const lb = us(v) ? pos(num(v, 'w'), 'Weight') : pos(num(v, 'w'), 'Weight') / 0.45359237;
      const row = lb >= 8 ? TURKEY.find((r) => lb <= r[0]) : undefined, rng = row ? (v.st === 'yes' ? row[2] : row[1]) : null;
      const h = (x: number) => hm(x * 60);
      return [{ label: 'Thaw in the fridge', value: `${round(lb / 5, 1)}–${round(lb / 4, 1)} days (24 hours per 4–5 lb)` }, { label: 'Thaw in cold water', value: `about ${h(lb * 0.5)} (30 minutes per lb, change water every 30 minutes)` },
        { label: 'Roast at 325 °F (163 °C)', value: rng ? `${h(rng[0])} to ${h(rng[1])}` : 'Outside the USDA chart (8–24 lb): roast until it reaches 165 °F' },
        { label: 'Done when', value: 'the thickest part of the thigh, wing and breast reads 165 °F (74 °C)' }];
    },
  },
  'abv': {
    fields: [N('og', 'Original gravity (OG)', '1.050'), N('fg', 'Final gravity (FG)', '1.010')],
    compute: (v) => {
      const og = num(v, 'og'), fg = num(v, 'fg');
      if (og < 0.98 || og > 1.2 || fg < 0.98 || fg > 1.2) throw new Error('Enter gravities as specific gravity, e.g. 1.050.');
      if (fg > og) throw new Error('The final gravity cannot be higher than the original gravity.');
      const abv = (og - fg) * 131.25, alt = ((76.08 * (og - fg)) / (1.775 - og)) * (fg / 0.794);
      return [{ label: 'ABV (standard formula)', value: pct(abv, 2) }, { label: 'ABV (alternate, better for strong beers)', value: pct(alt, 2) }, { label: 'Apparent attenuation', value: og > 1 ? pct(((og - fg) / (og - 1)) * 100, 1) : '—' }];
    },
  },
  'pool-volume': {
    fields: [sel('shape', 'Shape', 'rect', [['rect', 'Rectangle'], ['round', 'Round'], ['oval', 'Oval']]), sel('sys', 'Units', 'us', [['us', 'Feet'], ['metric', 'Meters']]),
      N('l', 'Length (or diameter)', '32'), N('w', 'Width', '16', { when: (v) => v.shape !== 'round' }), N('s', 'Shallow end depth', '4'), N('d', 'Deep end depth', '8')],
    compute: (v) => {
      const l = pos(num(v, 'l'), 'Length'), depth = (pos(num(v, 's'), 'Depth') + pos(num(v, 'd'), 'Depth')) / 2;
      const area = v.shape === 'round' ? Math.PI * (l / 2) ** 2 : v.shape === 'oval' ? Math.PI * (l / 2) * (pos(num(v, 'w'), 'Width') / 2) : l * pos(num(v, 'w'), 'Width');
      const vol = area * depth, m3 = us(v) ? vol * 0.028316846592 : vol;
      return [{ label: 'Volume (US gallons)', value: round(m3 * 264.172052, 0) }, { label: 'Liters', value: round(m3 * 1000, 0) }, { label: 'Cubic meters / cubic feet', value: `${round(m3, 2)} m³ / ${round(m3 / 0.028316846592, 0)} ft³` }, { label: 'Average depth', value: `${round(depth, 2)} ${us(v) ? 'ft' : 'm'}` }];
    },
  },
  'ac-btu': {
    fields: [sel('sys', 'Units', 'us', [['us', 'Square feet'], ['metric', 'Square meters']]), N('a', 'Room area', '400'), sel('sun', 'Sunlight', 'normal', [['normal', 'Normal'], ['shade', 'Heavily shaded (−10%)'], ['sun', 'Very sunny (+10%)']]),
      N('ppl', 'People who usually use the room', '2'), sel('kit', 'Is it a kitchen?', 'no', [['no', 'No'], ['yes', 'Yes (+4,000 BTU)']])],
    compute: (v) => {
      const ft2 = pos(num(v, 'a'), 'Area') * (us(v) ? 1 : 10.7639104);
      if (ft2 < 100 || ft2 > 2500) throw new Error('The ENERGY STAR sizing chart covers rooms of 100 to 2,500 sq ft (about 9 to 230 m²).');
      let btu = (ENERGY_STAR.find(([max]) => ft2 <= max) ?? ENERGY_STAR[ENERGY_STAR.length - 1])[1];
      btu *= v.sun === 'shade' ? 0.9 : v.sun === 'sun' ? 1.1 : 1;
      btu += Math.max(0, Math.round(num(v, 'ppl')) - 2) * 600 + (v.kit === 'yes' ? 4000 : 0);
      return [{ label: 'Air conditioner capacity', value: `${round(btu, 0)} BTU/h` }, { label: 'In kilowatts', value: `${round((btu * 0.29307107) / 1000, 2)} kW` }, { label: 'In tons of cooling', value: round(btu / 12000, 2) }];
    },
  },
  'board-feet': {
    fields: [N('t', 'Thickness', '2', { suffix: 'inches' }), N('w', 'Width', '6', { suffix: 'inches' }), N('l', 'Length', '8', { suffix: 'feet' }), N('q', 'Number of boards', '10'), N('price', 'Price per board foot (optional)', '', { optional: true })],
    compute: (v) => {
      const each = (pos(num(v, 't'), 'Thickness') * pos(num(v, 'w'), 'Width') * pos(num(v, 'l'), 'Length')) / 12, q = nonneg(num(v, 'q'), 'Boards'), price = opt(v, 'price');
      const out: Out[] = [{ label: 'Total board feet', value: round(each * q, 2) }, { label: 'Board feet per board', value: round(each, 3) }, { label: 'Cubic feet', value: round((each * q) / 12, 3) }];
      if (price !== null) out.push({ label: 'Total cost', value: money(each * q * price) });
      return out;
    },
  },
  'gas-mileage': {
    fields: [sel('sys', 'Units', 'us', [['us', 'Miles and US gallons'], ['metric', 'Kilometers and liters']]), N('d', 'Distance driven', '300'), N('f', 'Fuel used', '10'), N('p', 'Fuel price (optional)', '', { optional: true })],
    compute: (v) => {
      const d = pos(num(v, 'd'), 'Distance'), f = pos(num(v, 'f'), 'Fuel'), p = opt(v, 'p');
      const mpg = us(v) ? d / f : (d / 1.609344) / (f / 3.785411784), l100 = 235.214583 / mpg;
      const out: Out[] = [{ label: 'Miles per gallon (US)', value: round(mpg, 2) }, { label: 'Liters per 100 km', value: round(l100, 2) }, { label: 'Kilometers per liter', value: round(100 / l100, 2) }, { label: 'Miles per gallon (UK)', value: round(mpg * 1.20095042, 2) }];
      if (p !== null) out.push({ label: us(v) ? 'Fuel cost per mile' : 'Fuel cost per km', value: money((f * p) / d) }, { label: 'Fuel cost for this trip', value: money(f * p) });
      return out;
    },
  },
  'coffee-ratio': {
    fields: [sel('m', 'I know the', 'water', [['water', 'Amount of water'], ['coffee', 'Amount of coffee']]), N('x', 'Amount', '500', { suffix: 'ml (water) or g (coffee)' }), N('r', 'Ratio 1 :', '16', { suffix: 'grams of water per gram of coffee' })],
    compute: (v) => {
      const x = pos(num(v, 'x'), 'Amount'), r = pos(num(v, 'r'), 'Ratio');
      const water = v.m === 'coffee' ? x * r : x, coffee = water / r;
      return [{ label: 'Coffee', value: `${round(coffee, 1)} g (${round(coffee / 28.3495, 2)} oz)` }, { label: 'Water', value: `${round(water, 0)} ml (${round(water / 29.5735, 1)} fl oz)` }, { label: 'Brewed coffee (approx.)', value: `${round(water - coffee * 2, 0)} ml, as grounds hold about twice their weight in water` }];
    },
  },
  'dough-hydration': {
    fields: [N('flour', 'Flour', '500', { suffix: 'g' }), N('water', 'Water', '350', { suffix: 'g' }), N('salt', 'Salt (optional)', '10', { suffix: 'g', optional: true }), N('yeast', 'Yeast or starter (optional)', '', { suffix: 'g', optional: true }), N('target', 'Target hydration (optional)', '', { suffix: '%', optional: true })],
    compute: (v) => {
      const f = pos(num(v, 'flour'), 'Flour'), w = nonneg(num(v, 'water'), 'Water'), s = opt(v, 'salt'), y = opt(v, 'yeast'), t = opt(v, 'target');
      const out: Out[] = [{ label: 'Hydration', value: pct((w / f) * 100, 1) }];
      if (s !== null) out.push({ label: 'Salt (baker\'s %)', value: pct((s / f) * 100, 2) });
      if (y !== null) out.push({ label: 'Yeast or starter (baker\'s %)', value: pct((y / f) * 100, 2) });
      out.push({ label: 'Total dough weight', value: `${round(f + w + (s ?? 0) + (y ?? 0), 0)} g` });
      if (t !== null) out.push({ label: `Water for ${sig(t)}% hydration`, value: `${round((f * t) / 100, 0)} g (${(f * t) / 100 - w >= 0 ? 'add' : 'remove'} ${round(Math.abs((f * t) / 100 - w), 0)} g)` });
      return out;
    },
  },
};
