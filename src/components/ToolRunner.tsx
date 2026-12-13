import type { ComponentType } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { EngineId } from '../engines/ids';
import type { EngineProps } from '../engines/types';
import { addRecent } from '../lib/storage';
import { ErrorNote } from './ui';
import { watchDownloads } from '../lib/handoff';
import DoneToast from './DoneToast';

type Loader = () => Promise<{ default: ComponentType<EngineProps> }>;

const loaders: Record<EngineId, Loader> = {
  'text-transform': () => import('../engines/text-transform/Ui'),
  generator: () => import('../engines/generator/Ui'),
  regex: () => import('../engines/regex/Ui'),
  diff: () => import('../engines/diff/Ui'),
  image: () => import('../engines/image/Ui'),
  favicon: () => import('../engines/favicon/Ui'),
  'image-base64': () => import('../engines/image-base64/Ui'),
  pdf: () => import('../engines/pdf/Ui'),
  'pdf-render': () => import('../engines/pdf/RenderUi'),
  'pdf-sign': () => import('../engines/pdf/SignUi'),
  unit: () => import('../engines/unit/Ui'),
  calc: () => import('../engines/calc/Ui'),
  color: () => import('../engines/color/Ui'),
  qr: () => import('../engines/qr/Ui'),
  random: () => import('../engines/random/Ui'),
  video: () => import('../engines/video/Ui'),
  audio: () => import('../engines/audio/Ui'),
  ocr: () => import('../engines/ocr/Ui'),
  speech: () => import('../engines/speech/Ui'),
  'ai-image': () => import('../engines/ai/Ui'),
  photo: () => import('../engines/photo/Ui'),
  creator: () => import('../engines/creator/Ui'),
  studio: () => import('../engines/studio/Ui'),
};

interface Props { engine: EngineId; params: Record<string, unknown>; slug: string; title?: string; accepts?: string[] }

export default function ToolRunner({ engine, params, slug, title = 'KiwiFace', accepts }: Props) {
  const [Comp, setComp] = useState<ComponentType<EngineProps> | null>(null);
  const [err, setErr] = useState('');

  // Ctrl+Enter (Cmd+Enter on Mac) presses the tool's main action button.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return;
      const root = document.querySelector(`[data-tool-root="${CSS.escape(slug)}"]`);
      const go = [...(root?.querySelectorAll<HTMLButtonElement>('button.bg-kiwi-600') ?? [])]
        .find((b) => !b.disabled && b.offsetParent !== null && !/^(download|copy)/i.test(b.textContent?.trim() ?? ''));
      if (go) { e.preventDefault(); go.click(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [slug]);

  useEffect(() => {
    addRecent(slug);
    watchDownloads(slug);
    loaders[engine]()
      .then((m) => setComp(() => m.default))
      .catch(() => setErr('This tool failed to load. Check your connection and reload the page.'));
  }, [engine, slug]);

  return (
    <div data-tool-root={slug}>
      {err ? <ErrorNote>{err}</ErrorNote> : Comp ? <Comp params={params} accepts={accepts} /> : <p class="text-sm text-zinc-500">Loading tool…</p>}
      <DoneToast slug={slug} title={title} />
    </div>
  );
}
