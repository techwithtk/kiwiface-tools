import { useMemo, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { CopyButton, ErrorNote, input } from '../../components/ui';
import { Incomplete, type Out, type Values } from './calcs';
import { ALL_CALCS as CALCS } from './all';

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function CalcTool({ params }: EngineProps) {
  const calc = CALCS[String(params.calc)];
  const [v, setV] = useState<Values>(() => Object.fromEntries(calc.fields.map((f) => [f.key, f.def === 'today' ? today() : f.def])));
  const set = (k: string) => (e: Event) => setV({ ...v, [k]: (e.target as HTMLInputElement).value });

  const { out, err } = useMemo((): { out: Out[]; err: string } => {
    try { return { out: calc.compute(v), err: '' }; }
    catch (e) { return { out: [], err: e instanceof Incomplete ? '' : (e as Error).message }; }
  }, [v]);

  return (
    <div class="grid gap-5">
      <form class="flex flex-wrap items-end gap-3" onSubmit={(e) => e.preventDefault()}>
        {calc.fields.filter((f) => !f.when || f.when(v)).map((f) => (
          <label key={f.key} class={`grid gap-1 text-sm ${f.type === 'list' ? 'w-full' : ''}`}>
            <span class="font-medium text-zinc-600 dark:text-zinc-400">{f.label}{f.optional ? <span class="font-normal text-zinc-400"> (optional)</span> : null}</span>
            {f.type === 'select' ? (
              <select class={input} value={v[f.key]} onChange={set(f.key)}>{f.options!.map(([val, l]) => <option value={val}>{l}</option>)}</select>
            ) : f.type === 'list' ? (
              <textarea class={`${input} min-h-28 w-full font-mono`} value={v[f.key]} onInput={set(f.key)} />
            ) : (
              <span class="flex items-center gap-1.5">
                {f.type === 'date' || f.type === 'time'
                  ? <input class={input} type={f.type} value={v[f.key]} onInput={set(f.key)} />
                  : <input class={`${input} ${f.type === 'text' ? 'w-44' : 'w-36'}`} type="text" inputMode={f.type === 'text' ? 'text' : 'decimal'} value={v[f.key]} onInput={set(f.key)} />}
                {f.suffix && <span class="text-zinc-500">{f.suffix}</span>}
              </span>
            )}
          </label>
        ))}
      </form>
      {err && <ErrorNote>{err}</ErrorNote>}
      {out.length > 0 && (
        <section class="grid gap-2 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <p><span class="text-sm text-zinc-600 dark:text-zinc-400">{out[0].label}</span><br /><strong class="text-2xl">{out[0].value}</strong></p>
            <CopyButton text={out[0].value} />
          </div>
          {out.length > 1 && (
            <dl class="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-sm">
              {out.slice(1).map((o) => <><dt class="text-zinc-600 dark:text-zinc-400">{o.label}</dt><dd class="font-medium">{o.value}</dd></>)}
            </dl>
          )}
        </section>
      )}
    </div>
  );
}
