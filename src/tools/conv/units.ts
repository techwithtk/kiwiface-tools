import type { ToolDef } from '../types';
import { QUANTITIES, convert, fmt, rule, samplesFor, unitOf, type Quantity, type Unit } from '../../engines/unit/units';

/** Popular conversions, by quantity. Each [from, to] becomes its own page. */
export const PAIRS: Record<string, [string, string][]> = {
  length: [['cm', 'in'], ['in', 'cm'], ['m', 'ft'], ['ft', 'm'], ['km', 'mi'], ['mi', 'km'], ['mm', 'in'], ['in', 'mm'], ['cm', 'ft'], ['ft', 'cm'],
    ['m', 'yd'], ['yd', 'm'], ['ft', 'in'], ['in', 'ft'], ['m', 'in'], ['in', 'm'], ['nmi', 'km'], ['km', 'nmi'], ['mm', 'cm'], ['cm', 'mm'], ['um', 'mm'], ['mi', 'ft']],
  weight: [['kg', 'lb'], ['lb', 'kg'], ['g', 'oz'], ['oz', 'g'], ['kg', 'st'], ['st', 'kg'], ['st', 'lb'], ['lb', 'st'], ['g', 'lb'], ['lb', 'g'],
    ['oz', 'lb'], ['lb', 'oz'], ['mg', 'g'], ['g', 'mg'], ['kg', 'g'], ['g', 'kg'], ['t', 'ust'], ['ust', 't'], ['kg', 'oz']],
  temperature: [['c', 'f'], ['f', 'c'], ['c', 'k'], ['k', 'c'], ['f', 'k'], ['k', 'f']],
  volume: [['l', 'gal'], ['gal', 'l'], ['ml', 'floz'], ['floz', 'ml'], ['cup', 'ml'], ['ml', 'cup'], ['tsp', 'ml'], ['ml', 'tsp'], ['tbsp', 'ml'], ['ml', 'tbsp'],
    ['cup', 'tbsp'], ['tbsp', 'cup'], ['ml', 'l'], ['l', 'ml'], ['qt', 'l'], ['l', 'qt'], ['impgal', 'l'], ['l', 'impgal'], ['pt', 'ml'], ['cup', 'floz'], ['tbsp', 'tsp'], ['gal', 'impgal'], ['m3', 'l']],
  area: [['ft2', 'm2'], ['m2', 'ft2'], ['acre', 'ha'], ['ha', 'acre'], ['acre', 'ft2'], ['ft2', 'acre'], ['km2', 'mi2'], ['mi2', 'km2'], ['yd2', 'm2'], ['m2', 'yd2'],
    ['acre', 'm2'], ['in2', 'cm2'], ['cm2', 'in2'], ['ha', 'm2']],
  speed: [['kmh', 'mph'], ['mph', 'kmh'], ['ms', 'kmh'], ['kmh', 'ms'], ['kn', 'mph'], ['mph', 'kn'], ['kn', 'kmh'], ['kmh', 'kn'], ['ms', 'mph'], ['mph', 'ms'], ['fts', 'mph']],
  time: [['h', 'min'], ['min', 'h'], ['s', 'min'], ['min', 's'], ['d', 'h'], ['h', 'd'], ['wk', 'd'], ['d', 'wk'], ['yr', 'd'], ['d', 'yr'], ['ms', 's'], ['s', 'ms'],
    ['h', 's'], ['s', 'h'], ['d', 'mo'], ['mo', 'd'], ['yr', 'wk'], ['wk', 'mo']],
  data: [['MB', 'GB'], ['GB', 'MB'], ['KB', 'MB'], ['MB', 'KB'], ['GB', 'TB'], ['TB', 'GB'], ['GB', 'GiB'], ['GiB', 'GB'], ['TB', 'TiB'], ['MiB', 'MB'], ['B', 'KB'], ['bit', 'B'], ['B', 'bit'], ['KB', 'GB']],
  datarate: [['mbps', 'MBps'], ['MBps', 'mbps'], ['gbps', 'mbps'], ['mbps', 'gbps'], ['kbps', 'mbps'], ['mbps', 'kbps'], ['kBps', 'kbps'], ['gbps', 'GBps']],
  pressure: [['psi', 'bar'], ['bar', 'psi'], ['kpa', 'psi'], ['psi', 'kpa'], ['atm', 'psi'], ['psi', 'atm'], ['bar', 'kpa'], ['kpa', 'bar'], ['mmhg', 'kpa'], ['mpa', 'psi'], ['psi', 'mpa'], ['inhg', 'mmhg'], ['atm', 'bar']],
  energy: [['kcal', 'kj'], ['kj', 'kcal'], ['cal', 'j'], ['j', 'cal'], ['kwh', 'btu'], ['btu', 'kwh'], ['j', 'kwh'], ['kwh', 'j'], ['wh', 'kwh'], ['kcal', 'cal']],
  power: [['hp', 'kw'], ['kw', 'hp'], ['w', 'hp'], ['hp', 'w'], ['btuh', 'w'], ['w', 'btuh'], ['ps', 'kw'], ['kw', 'ps'], ['ps', 'hp']],
  angle: [['deg', 'rad'], ['rad', 'deg'], ['deg', 'grad'], ['grad', 'deg']],
  fuel: [['mpg', 'l100'], ['l100', 'mpg'], ['mpg', 'kml'], ['kml', 'mpg'], ['mpguk', 'l100'], ['l100', 'mpguk'], ['mpg', 'mpguk'], ['mpguk', 'mpg'], ['kml', 'l100'], ['l100', 'kml']],
};

const cap = (s: string) => s.replace(/(^|\s)\S/g, (c) => c.toUpperCase());
/** Shorter names people actually search for, used in page titles. */
const LABEL: Record<string, string> = {
  'temperature.c': 'Celsius', 'temperature.f': 'Fahrenheit', 'temperature.k': 'Kelvin',
  'fuel.mpg': 'MPG', 'fuel.mpguk': 'UK MPG', 'fuel.l100': 'L/100 km', 'fuel.kml': 'km/L',
  'speed.kmh': 'km/h', 'speed.mph': 'MPH', 'speed.ms': 'm/s', 'speed.fts': 'ft/s',
  'datarate.kbps': 'kbps', 'datarate.mbps': 'Mbps', 'datarate.gbps': 'Gbps', 'datarate.kBps': 'kB/s', 'datarate.MBps': 'MB/s', 'datarate.GBps': 'GB/s',
  'pressure.psi': 'PSI', 'pressure.mmhg': 'mmHg', 'pressure.inhg': 'inHg', 'pressure.kpa': 'kPa', 'pressure.mpa': 'MPa', 'pressure.atm': 'Atmospheres', 'pressure.bar': 'Bar',
  'power.btuh': 'BTU/h', 'power.ps': 'Metric Horsepower', 'energy.btu': 'BTU', 'energy.kwh': 'kWh', 'energy.wh': 'Wh', 'energy.kcal': 'kcal', 'energy.kj': 'kJ',
  'volume.floz': 'Fluid Ounces', 'volume.cup': 'Cups', 'volume.pt': 'Pints', 'volume.qt': 'Quarts', 'volume.gal': 'Gallons', 'volume.impgal': 'UK Gallons',
  'data.KiB': 'KiB', 'data.MiB': 'MiB', 'data.GiB': 'GiB', 'data.TiB': 'TiB',
};
const label = (q: Quantity, x: Unit) => LABEL[`${q.id}.${x.id}`] ?? cap(x.plural);
const first = (s: string) => s[0].toUpperCase() + s.slice(1);
const PRIV = 'Results update as you type, are calculated in your browser with up to 10 significant digits, and nothing you enter is sent anywhere.';

function example(q: Quantity, a: Unit): number {
  if (q.id === 'temperature') return a.id === 'k' ? 300 : 25;
  if (q.id === 'fuel') return a.inverse ? 8 : 30;
  return 10;
}

function pairTool(q: Quantity, a: Unit, z: Unit): ToolDef {
  const r = rule(a, z);
  const back = rule(z, a);
  const ex = example(q, a);
  const one = convert(1, a, z);
  const refs = samplesFor(q).slice(0, 6).map((v) => `${fmt(v)} ${a.symbol} = ${fmt(convert(v, a, z))} ${z.symbol}`).join('; ');
  const linear = r.kind === 'multiply' || r.kind === 'divide';
  let summary = `Convert ${a.plural} (${a.symbol}) to ${z.plural} (${z.symbol}) instantly${linear ? `: 1 ${a.symbol} = ${fmt(one)} ${z.symbol}` : ''}. Formula, examples and table.`;
  if (summary.length > 160) summary = `Convert ${a.symbol} to ${z.symbol} instantly${linear ? `: 1 ${a.symbol} = ${fmt(one)} ${z.symbol}` : ''}. Formula, examples and table.`;
  return {
    slug: `${a.slug}-to-${z.slug}`,
    title: `${label(q, a)} to ${label(q, z)}`,
    category: 'converter',
    engine: 'unit',
    params: { quantity: q.id, from: a.id, to: z.id },
    summary,
    keywords: [a.symbol, z.symbol, a.plural, z.plural, a.name, z.name, `${a.symbol} to ${z.symbol}`, q.name.toLowerCase(), 'convert', 'converter'],
    body: [
      `To convert ${a.plural} to ${z.plural}, ${r.text}. For example, ${fmt(ex)} ${a.symbol} is ${fmt(convert(ex, a, z))} ${z.symbol}.`,
      `${a.note} ${z.note}`,
      q.intro,
      `Quick reference: ${refs}.`,
      `Type a value in the box above. Use the ⇄ button to convert ${z.plural} back to ${a.plural}, or choose any other ${q.name.toLowerCase()} unit from the lists. ${PRIV}`,
    ].join('\n\n'),
    faq: [
      linear
        ? { q: `How many ${z.plural} are in one ${a.name}?`, a: `One ${a.name} equals ${fmt(one, 8)} ${z.plural}.` }
        : { q: `What is ${fmt(ex)} ${a.plural} in ${z.plural}?`, a: `${fmt(ex)} ${a.symbol} equals ${fmt(convert(ex, a, z), 8)} ${z.symbol}.` },
      { q: `How do I convert ${a.plural} to ${z.plural}?`, a: `${first(r.text)}.` },
      { q: `How do I convert ${z.plural} to ${a.plural}?`, a: `${first(back.text)}.` },
    ],
  };
}

function quantityTool(q: Quantity): ToolDef {
  const [from, to] = PAIRS[q.id][0];
  const names = q.units.map((x) => `${x.plural} (${x.symbol})`);
  return {
    slug: q.slug,
    title: `${q.name} Converter`,
    category: 'converter',
    engine: 'unit',
    params: { quantity: q.id, from, to },
    summary: `Convert between ${q.units.length} ${q.name.toLowerCase()} units, including ${q.units.slice(0, 3).map((x) => x.symbol).join(', ')} and more. Instant, accurate and free.`.slice(0, 160),
    keywords: [q.name.toLowerCase(), 'converter', 'convert', 'units', ...q.units.map((x) => x.symbol)],
    body: [
      q.intro,
      `This converter supports ${names.slice(0, -1).join(', ')} and ${names.at(-1)}. Choose the unit you have and the unit you want, then type a value. A table of common values is shown underneath.`,
      q.units.slice(0, 4).map((x) => x.note).join(' '),
      `All conversions use the exact definitions agreed internationally, not rounded rules of thumb. ${PRIV}`,
    ].join('\n\n'),
    faq: [
      { q: `Which ${q.name.toLowerCase()} units can I convert?`, a: `${first(names.join(', '))}.` },
      { q: 'How accurate are the results?', a: 'Each unit uses its exact official definition, and results are shown with up to 10 significant digits.' },
    ],
  };
}

export const unitTools: ToolDef[] = QUANTITIES.flatMap((q) => [
  quantityTool(q),
  ...(PAIRS[q.id] ?? []).map(([a, z]) => {
    const ua = unitOf(q, a), uz = unitOf(q, z);
    if (!ua || !uz) throw new Error(`Unknown unit pair ${q.id}: ${a} > ${z}`);
    return pairTool(q, ua, uz);
  }),
]);
