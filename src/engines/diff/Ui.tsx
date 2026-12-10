import { useMemo, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { diffLines, type DiffLine } from './process';
import { area, ErrorNote, Label } from '../../components/ui';

const style = { same: '', add: 'bg-green-100 dark:bg-green-950', del: 'bg-red-100 dark:bg-red-950 line-through' };
const sign = { same: ' ', add: '+', del: '−' };

export default function TextDiff(_: EngineProps) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const res = useMemo((): { lines?: DiffLine[]; error?: string } => {
    try { return { lines: diffLines(a, b) }; } catch (e) { return { error: (e as Error).message }; }
  }, [a, b]);

  return (
    <div class="grid gap-4">
      <div class="grid gap-4 md:grid-cols-2">
        <label class="grid gap-1"><Label>Original</Label><textarea class={area} value={a} onInput={(e) => setA((e.target as HTMLTextAreaElement).value)} /></label>
        <label class="grid gap-1"><Label>Changed</Label><textarea class={area} value={b} onInput={(e) => setB((e.target as HTMLTextAreaElement).value)} /></label>
      </div>
      {res.error ? <ErrorNote>{res.error}</ErrorNote> : (a || b) && (
        <pre class="overflow-auto rounded-lg border border-zinc-300 dark:border-zinc-700 p-2 text-sm">
          {res.lines!.map((l, i) => <div key={i} class={style[l.type]}>{sign[l.type]} {l.line}</div>)}
        </pre>
      )}
    </div>
  );
}
