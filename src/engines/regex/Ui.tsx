import { useMemo, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { runRegex } from './process';
import { area, ErrorNote, input, Label } from '../../components/ui';

export default function RegexTester(_: EngineProps) {
  const [pattern, setPattern] = useState('\\b\\w+@\\w+\\.\\w+\\b');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('Contact ana@example.com or bo@test.org');
  const res = useMemo(() => runRegex(pattern, flags, text), [pattern, flags, text]);

  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap gap-2 items-end">
        <label class="grid gap-1 grow"><Label>Pattern</Label>
          <input class={`${input} font-mono`} value={pattern} onInput={(e) => setPattern((e.target as HTMLInputElement).value)} /></label>
        <label class="grid gap-1 w-24"><Label>Flags</Label>
          <input class={`${input} font-mono`} value={flags} onInput={(e) => setFlags((e.target as HTMLInputElement).value.replace(/[^dgimsuvy]/g, ''))} /></label>
      </div>
      <label class="grid gap-1"><Label>Test text</Label>
        <textarea class={area} value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} /></label>
      {res.error ? <ErrorNote>{res.error}</ErrorNote> : (
        <div class="grid gap-2">
          <Label>{res.matches.length} match{res.matches.length === 1 ? '' : 'es'}</Label>
          <ol class="grid gap-1 font-mono text-sm">
            {res.matches.slice(0, 500).map((m, i) => (
              <li key={i} class="rounded bg-kiwi-50 dark:bg-kiwi-900 px-2 py-1">
                <span class="font-semibold">{m.match || '(empty)'}</span> <span class="text-zinc-500">@{m.index}</span>
                {m.groups.length > 0 && <span class="text-zinc-500"> groups: {m.groups.map((g) => JSON.stringify(g)).join(', ')}</span>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
