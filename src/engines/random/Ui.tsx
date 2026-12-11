import { useEffect, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { CopyButton, ErrorNote, btnPrimary, input } from '../../components/ui';
import { LOTTOS, cards, coins, cryptoRng as r, dates, dice, ips, letters, lotto, numbers, pick, pins, strings, teams } from './random';

type Mode = 'number' | 'dice' | 'coin' | 'pick' | 'teams' | 'letter' | 'date' | 'yesno' | 'card' | 'lotto' | 'string' | 'pin' | 'ip';
interface Res { big?: string[]; groups?: string[][]; note?: string; copy: string }

const lbl = 'grid gap-1 text-sm';
const cap = 'font-medium text-zinc-600 dark:text-zinc-400';
const DIE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const today = () => new Date().toISOString().slice(0, 10);

function run(mode: Mode, o: Record<string, string>): Res {
  switch (mode) {
    case 'number': {
      const a = numbers(r, { min: o.min, max: o.max, count: o.count, unique: o.unique === '1', sort: o.sort === '1' });
      return { big: a.map((x) => x.toLocaleString('en-US')), copy: a.join(', ') };
    }
    case 'dice': {
      const a = dice(r, o.count, o.sides);
      return { big: a.map((x) => (Number(o.sides) === 6 ? `${DIE[x - 1]} ${x}` : String(x))), note: a.length > 1 ? `Total: ${a.reduce((s, x) => s + x, 0)}` : undefined, copy: a.join(', ') };
    }
    case 'coin': {
      const a = coins(r, o.count), h = a.filter((x) => x === 'Heads').length;
      return { big: a.length <= 20 ? a : [`${h} heads`, `${a.length - h} tails`], note: a.length > 1 ? `${h} heads, ${a.length - h} tails (${Math.round((h / a.length) * 100)}% heads)` : undefined, copy: a.join(', ') };
    }
    case 'yesno': { const a = r(2) ? 'Yes' : 'No'; return { big: [a], copy: a }; }
    case 'pick': { const a = pick(r, o.list, o.count); return { big: a, copy: a.join('\n') }; }
    case 'teams': { const g = teams(r, o.list, o.count); return { groups: g, copy: g.map((t, i) => `Team ${i + 1}: ${t.join(', ')}`).join('\n') }; }
    case 'letter': { const a = letters(r, o.count, o.set); return { big: a, copy: a.join(' ') }; }
    case 'date': { const a = dates(r, o.from, o.to, o.count); return { big: a, copy: a.join('\n') }; }
    case 'card': { const a = cards(r, o.count, o.jokers === '1'); return { big: a, copy: a.join(' ') }; }
    case 'lotto': {
      const l = lotto(r, o.game);
      return { big: l.main.map(String), note: l.bonus ? `${l.bonusLabel}: ${l.bonus.join(', ')}` : undefined, copy: `${l.main.join(' ')}${l.bonus ? ` + ${l.bonus.join(' ')}` : ''}` };
    }
    case 'string': { const a = strings(r, o.count, o.length, o.set); return { big: a, copy: a.join('\n') }; }
    case 'pin': { const a = pins(r, o.count, o.length); return { big: a, copy: a.join('\n') }; }
    case 'ip': { const a = ips(r, o.count, o.v); return { big: a, copy: a.join('\n') }; }
  }
}

const DEFAULTS: Record<Mode, Record<string, string>> = {
  number: { min: '1', max: '100', count: '1', unique: '', sort: '' },
  dice: { count: '1', sides: '6' }, coin: { count: '1' }, yesno: {},
  pick: { list: 'Alice\nBen\nChloe\nDaniel\nEmma\nFarah', count: '1' },
  teams: { list: 'Alice\nBen\nChloe\nDaniel\nEmma\nFarah\nGeorge\nHana', count: '2' },
  letter: { count: '1', set: 'all' }, date: { from: '2026-01-01', to: '2026-12-31', count: '1' },
  card: { count: '1', jokers: '' }, lotto: { game: '6-49' }, string: { count: '5', length: '16', set: 'alnum' },
  pin: { count: '5', length: '4' }, ip: { count: '10', v: 'v4' },
};

export default function RandomTool({ params }: EngineProps) {
  const mode = String(params.mode ?? 'number') as Mode;
  const [o, setO] = useState<Record<string, string>>(() => ({ ...DEFAULTS[mode], ...(mode === 'date' ? { to: today() } : {}), ...((params.opts as Record<string, string>) ?? {}) }));
  const [res, setRes] = useState<Res | null>(null);
  const [err, setErr] = useState('');
  const [n, setN] = useState(0);
  const go = () => { try { setRes(run(mode, o)); setErr(''); setN(n + 1); } catch (e) { setRes(null); setErr((e as Error).message); } };
  useEffect(go, []);
  const set = (k: string) => (e: Event) => setO({ ...o, [k]: (e.target as HTMLInputElement).type === 'checkbox' ? ((e.target as HTMLInputElement).checked ? '1' : '') : (e.target as HTMLInputElement).value });
  const num = (k: string, label: string, w = 'w-28') => <label class={lbl}><span class={cap}>{label}</span><input class={`${input} ${w}`} type="text" inputMode="numeric" value={o[k]} onInput={set(k)} /></label>;
  const check = (k: string, label: string) => <label class="flex items-center gap-2 text-sm"><input type="checkbox" checked={o[k] === '1'} onChange={set(k)} />{label}</label>;
  const select = (k: string, label: string, opts: [string, string][]) => <label class={lbl}><span class={cap}>{label}</span><select class={input} value={o[k]} onChange={set(k)}>{opts.map(([v, l]) => <option value={v}>{l}</option>)}</select></label>;

  const label = { number: 'Generate', dice: 'Roll', coin: 'Flip', yesno: 'Ask again', pick: 'Pick', teams: 'Make teams', letter: 'Generate', date: 'Generate', card: 'Draw', lotto: 'Generate numbers', string: 'Generate', pin: 'Generate', ip: 'Generate' }[mode];
  return (
    <div class="grid gap-5">
      <form class="flex flex-wrap items-end gap-4" onSubmit={(e) => { e.preventDefault(); go(); }}>
        {mode === 'number' && <>{num('min', 'Minimum')}{num('max', 'Maximum')}{num('count', 'How many', 'w-20')}{check('unique', 'No repeats')}{check('sort', 'Sort')}</>}
        {mode === 'dice' && <>{num('count', 'Number of dice', 'w-20')}{select('sides', 'Sides', [['4', 'd4'], ['6', 'd6'], ['8', 'd8'], ['10', 'd10'], ['12', 'd12'], ['20', 'd20'], ['100', 'd100']])}</>}
        {mode === 'coin' && num('count', 'Number of flips', 'w-24')}
        {(mode === 'pick' || mode === 'teams') && <>
          <label class={`${lbl} w-full`}><span class={cap}>Names or items, one per line or separated by commas</span><textarea class={`${input} min-h-32 font-mono`} value={o.list} onInput={set('list')} /></label>
          {num('count', mode === 'pick' ? 'How many to pick' : 'Number of teams', 'w-24')}</>}
        {mode === 'letter' && <>{num('count', 'How many', 'w-20')}{select('set', 'Letters', [['all', 'A–Z'], ['vowels', 'Vowels only'], ['consonants', 'Consonants only']])}</>}
        {mode === 'date' && <><label class={lbl}><span class={cap}>From</span><input class={input} type="date" value={o.from} onInput={set('from')} /></label><label class={lbl}><span class={cap}>To</span><input class={input} type="date" value={o.to} onInput={set('to')} /></label>{num('count', 'How many', 'w-20')}</>}
        {mode === 'card' && <>{num('count', 'Cards to draw', 'w-20')}{check('jokers', 'Include jokers')}</>}
        {mode === 'lotto' && select('game', 'Game format', Object.entries(LOTTOS).map(([k, l]) => [k, l.label]))}
        {mode === 'string' && <>{num('count', 'How many', 'w-20')}{num('length', 'Length', 'w-20')}{select('set', 'Characters', [['alnum', 'Letters and digits'], ['lower', 'Lowercase and digits'], ['letters', 'Letters only'], ['hex', 'Hex (0-9, a-f)'], ['digits', 'Digits only']])}</>}
        {mode === 'pin' && <>{num('count', 'How many', 'w-20')}{select('length', 'Digits', [['4', '4'], ['5', '5'], ['6', '6'], ['8', '8']])}</>}
        {mode === 'ip' && <>{num('count', 'How many', 'w-20')}{select('v', 'Version', [['v4', 'IPv4 (public ranges)'], ['v6', 'IPv6 (documentation range)']])}</>}
        <button type="submit" class={btnPrimary}>{label}</button>
      </form>
      {err && <ErrorNote>{err}</ErrorNote>}
      {res && (
        <section key={n} class="grid gap-3 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
          {res.big && <ul class="flex flex-wrap gap-2">{res.big.map((x, i) => (
            <li key={i} class={`rounded-lg bg-white dark:bg-zinc-900 px-3 py-1.5 font-mono font-bold ${res.big!.length === 1 ? 'text-5xl' : res.big!.length <= 10 ? 'text-2xl' : 'text-base'} ${/[♥♦]/.test(x) ? 'text-red-600' : ''}`}>{x}</li>))}</ul>}
          {res.groups && <div class="grid gap-3 sm:grid-cols-2">{res.groups.map((g, i) => (
            <div key={i} class="rounded-lg bg-white dark:bg-zinc-900 p-3"><h3 class="font-semibold">Team {i + 1}</h3><p class="text-sm">{g.join(', ')}</p></div>))}</div>}
          {res.note && <p class="font-medium">{res.note}</p>}
          <div><CopyButton text={res.copy} /></div>
        </section>
      )}
    </div>
  );
}
