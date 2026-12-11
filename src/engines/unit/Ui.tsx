import { useMemo, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { btn, CopyButton, ErrorNote, input } from '../../components/ui';
import { convert, feetInches, fmt, quantity, samplesFor, unitOf } from './units';

export default function UnitTool({ params }: EngineProps) {
  const q = quantity(String(params.quantity))!;
  const [from, setFrom] = useState(String(params.from ?? q.units[0].id));
  const [to, setTo] = useState(String(params.to ?? q.units[1].id));
  const [raw, setRaw] = useState('1');
  const a = unitOf(q, from)!;
  const z = unitOf(q, to)!;

  const value = Number(raw.replace(/,/g, '').trim());
  const valid = raw.trim() !== '' && Number.isFinite(value);
  const result = valid ? convert(value, a, z) : NaN;
  const out = valid ? fmt(result, 10) : '';
  const rows = useMemo(() => samplesFor(q).map((v) => [v, convert(v, a, z)] as const), [q, a, z]);

  const select = (val: string, set: (v: string) => void, label: string) => (
    <select class={input} value={val} aria-label={label} onChange={(e) => set((e.target as HTMLSelectElement).value)}>
      {q.units.map((x) => <option value={x.id}>{x.plural[0].toUpperCase() + x.plural.slice(1)} ({x.symbol})</option>)}
    </select>
  );

  return (
    <div class="grid gap-4">
      <div class="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <label class="grid gap-1 text-sm">
          <span class="font-medium text-zinc-600 dark:text-zinc-400">From</span>
          <input class={`${input} text-lg`} inputMode="decimal" value={raw} autoFocus aria-label={`Value in ${a.plural}`}
            onInput={(e) => setRaw((e.target as HTMLInputElement).value)} />
          {select(from, setFrom, 'From unit')}
        </label>
        <button type="button" class={`${btn} justify-self-center`} aria-label="Swap units" onClick={() => { setFrom(to); setTo(from); if (valid) setRaw(fmt(result, 10).replace(/,/g, '')); }}>⇄</button>
        <div class="grid gap-1 text-sm">
          <span class="font-medium text-zinc-600 dark:text-zinc-400">To</span>
          <output class={`${input} min-h-[2.6rem] text-lg font-semibold`} aria-live="polite">{out}</output>
          {select(to, setTo, 'To unit')}
        </div>
      </div>
      {!valid && raw.trim() !== '' && <ErrorNote>Enter a number, for example 12.5</ErrorNote>}
      {valid && (
        <div class="flex flex-wrap items-center gap-3">
          <p class="text-lg"><strong>{fmt(value, 10)} {a.symbol}</strong> = <strong>{out} {z.symbol}</strong>
            {z.id === 'ft' && q.id === 'length' && <span class="text-zinc-500"> ({feetInches(result)})</span>}
          </p>
          <CopyButton text={out.replace(/,/g, '')} />
        </div>
      )}
      <table class="w-full max-w-md text-sm">
        <caption class="text-left font-medium mb-1">{a.plural[0].toUpperCase() + a.plural.slice(1)} to {z.plural}</caption>
        <thead><tr class="text-left text-zinc-500"><th class="py-1">{a.symbol}</th><th class="py-1">{z.symbol}</th></tr></thead>
        <tbody>
          {rows.map(([v, r]) => (
            <tr class="border-t border-zinc-200 dark:border-zinc-800"><td class="py-1">{fmt(v)}</td><td class="py-1">{fmt(r)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
