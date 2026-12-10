import { useEffect, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { generate, type GeneratorKind } from './process';
import { area, btnPrimary, CopyButton, ErrorNote, input, Label } from '../../components/ui';

export default function Generator({ params }: EngineProps) {
  const kind = params.kind as GeneratorKind;
  const [count, setCount] = useState(kind === 'lorem' || kind === 'password' ? 1 : 5);
  const [opts, setOpts] = useState<Record<string, unknown>>({ length: 16, paragraphs: 3, lower: true, upper: true, digits: true, symbols: true, ...(params.opts as object) });
  const [out, setOut] = useState('');
  const [err, setErr] = useState('');

  const run = () => {
    try { setOut(generate(kind, opts, count).join(kind === 'lorem' ? '\n\n' : '\n')); setErr(''); }
    catch (e) { setErr((e as Error).message); }
  };
  useEffect(run, []);

  const set = (k: string, v: unknown) => setOpts({ ...opts, [k]: v });
  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap items-end gap-4">
        {kind !== 'lorem' && (
          <label class="grid gap-1"><Label>How many</Label>
            <input type="number" min={1} max={1000} class={input} value={count} onInput={(e) => setCount(Number((e.target as HTMLInputElement).value))} /></label>
        )}
        {kind === 'password' && (<>
          <label class="grid gap-1"><Label>Length</Label>
            <input type="number" min={4} max={256} class={input} value={Number(opts.length)} onInput={(e) => set('length', Number((e.target as HTMLInputElement).value))} /></label>
          {(['lower', 'upper', 'digits', 'symbols'] as const).map((k) => (
            <label key={k} class="flex items-center gap-1 text-sm"><input type="checkbox" checked={opts[k] !== false} onChange={(e) => set(k, (e.target as HTMLInputElement).checked)} />{k}</label>
          ))}
        </>)}
        {kind === 'lorem' && (
          <label class="grid gap-1"><Label>Paragraphs</Label>
            <input type="number" min={1} max={50} class={input} value={Number(opts.paragraphs)} onInput={(e) => set('paragraphs', Number((e.target as HTMLInputElement).value))} /></label>
        )}
        <button type="button" class={btnPrimary} onClick={run}>Generate</button>
      </div>
      {err ? <ErrorNote>{err}</ErrorNote> : <textarea class={area} value={out} readOnly aria-label="Output" />}
      <div><CopyButton text={out} /></div>
    </div>
  );
}
