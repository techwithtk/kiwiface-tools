import { useEffect, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import { ops } from './ops';
import { area, btn, CopyButton, download, ErrorNote, Label } from '../../components/ui';

export default function TextTransform({ params, accepts }: EngineProps) {
  const op = ops[String(params.op)];
  const opts = (params.opts as Record<string, unknown>) ?? {};
  const [text, setText] = useState('');
  const [out, setOut] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!text) { setOut(''); setErr(''); return; }
    let live = true;
    const id = setTimeout(async () => {
      try {
        const r = await op(text, opts);
        if (live) { setOut(r); setErr(''); }
      } catch (e) {
        if (live) { setOut(''); setErr((e as Error).message || 'Could not process this input'); }
      }
    }, 150);
    return () => { live = false; clearTimeout(id); };
  }, [text]);

  async function openFile(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    if (f.size > 50 * 1024 * 1024) { setErr('This file is over 50 MB. Text tools work best with smaller files.'); return; }
    setText(await f.text());
  }

  const fileAccept = accepts?.filter((a) => a.startsWith('.')).join(',');
  return (
    <div class="grid gap-4 md:grid-cols-2">
      <div class="grid gap-2 content-start">
        <label class="grid gap-2">
          <Label>Input</Label>
          <textarea class={area} value={text} spellcheck={false}
            placeholder={String(params.placeholder ?? 'Paste or type here…')}
            onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} />
        </label>
        <div class="flex gap-2">
          <label class={btn}>Open file<input type="file" class="sr-only" accept={fileAccept || undefined} onChange={openFile} /></label>
          <button type="button" class={btn} onClick={() => setText('')}>Clear</button>
        </div>
      </div>
      <div class="grid gap-2 content-start">
        <Label>Output</Label>
        {err ? <ErrorNote>{err}</ErrorNote> : <textarea class={area} value={out} readOnly spellcheck={false} aria-label="Output" />}
        <div class="flex gap-2">
          <CopyButton text={out} />
          <button type="button" class={btn} disabled={!out}
            onClick={() => download(out, `kiwiface-output${String(params.outputExt ?? '.txt')}`)}>Download</button>
        </div>
      </div>
    </div>
  );
}
