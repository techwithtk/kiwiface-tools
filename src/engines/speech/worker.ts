/// <reference lib="webworker" />
// Speech models run here, off the main thread: Whisper for speech to text and
// Kokoro for text to speech. Models download once from Hugging Face and stay in
// the browser cache. Audio and text never leave the device.
import { windows, type Seg } from './plan';

// No Referer on model downloads: Hugging Face rejects some hosting addresses.
const nativeFetch = self.fetch.bind(self);
self.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
  nativeFetch(input, { ...init, referrerPolicy: 'no-referrer' })) as typeof fetch;

export type SpeechRequest =
  | { type: 'stt'; audio: Float32Array; model: 'base' | 'small'; language: string | null; task: 'transcribe' | 'translate' }
  | { type: 'tts'; text: string; voice: string; speed: number };
export type SpeechEvent =
  | { type: 'download'; loaded: number; total: number }
  | { type: 'loading' }
  | { type: 'progress'; done: number; total: number }
  | { type: 'segments'; segs: Seg[] }
  | { type: 'audio'; pcm: Float32Array; rate: number }
  | { type: 'done' }
  | { type: 'error'; message: string };

const post = (e: SpeechEvent, transfer: Transferable[] = []) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(e, transfer);
const gpu = async () => {
  try { const a = await (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu?.requestAdapter(); return !!a; } catch { return false; }
};

function progressTracker() {
  const files = new Map<string, { loaded: number; total: number }>();
  return (i: { status: string; file?: string; loaded?: number; total?: number }) => {
    if (i.status !== 'progress' || !i.file) return;
    files.set(i.file, { loaded: i.loaded ?? 0, total: i.total ?? 0 });
    let loaded = 0, total = 0;
    files.forEach((f) => { loaded += f.loaded; total += f.total; });
    post({ type: 'download', loaded, total });
  };
}

// ---------- Speech to text (Whisper) ----------

type Asr = ((audio: Float32Array, opts: object) => Promise<{ text: string; chunks?: { timestamp: [number, number | null]; text: string }[] }>) & {
  processor: (audio: Float32Array) => Promise<Record<string, unknown>>;
  model: ((inputs: Record<string, unknown>) => Promise<{ logits: { data: Float32Array; dims: number[] } }>) & {
    generation_config: { decoder_start_token_id: number; lang_to_id: Record<string, number> };
  };
};
const asr = new Map<string, Promise<Asr>>();

function getAsr(model: 'base' | 'small'): Promise<Asr> {
  if (!asr.has(model)) {
    const p = (async () => {
      const { pipeline, env } = await import('@huggingface/transformers');
      env.allowLocalModels = false;
      env.fetch = self.fetch;
      const webgpu = await gpu();
      const pipe = await pipeline('automatic-speech-recognition', `onnx-community/whisper-${model}`, {
        device: webgpu ? 'webgpu' : 'wasm',
        dtype: (webgpu ? { encoder_model: 'fp32', decoder_model_merged: 'q4' } : 'q8') as 'q8',
        progress_callback: progressTracker(),
      });
      return pipe as unknown as Asr;
    })();
    p.catch(() => asr.delete(model));
    asr.set(model, p);
  }
  return asr.get(model)!;
}

// transformers.js has no Whisper language detection: with no language it
// assumes English, which breaks auto-detect and translation. Run one decoder
// step after <|startoftranscript|> and pick the likeliest language token.
async function detectLanguage(run: Asr, audio: Float32Array): Promise<string> {
  const { Tensor } = await import('@huggingface/transformers');
  const feats = await run.processor(audio.subarray(0, 30 * 16000));
  const cfg = run.model.generation_config;
  const sot = new Tensor('int64', BigInt64Array.from([BigInt(cfg.decoder_start_token_id)]), [1, 1]);
  const { logits } = await run.model({ ...feats, decoder_input_ids: sot });
  const vocab = logits.dims[logits.dims.length - 1], row = logits.data.subarray(logits.data.length - vocab);
  let best = 'en', score = -Infinity;
  for (const [tok, id] of Object.entries(cfg.lang_to_id)) if (row[id] > score) { score = row[id]; best = tok.slice(2, -2); }
  return best;
}

async function stt(req: Extract<SpeechRequest, { type: 'stt' }>) {
  const run = await getAsr(req.model);
  post({ type: 'loading' });
  const rate = 16000, wins = windows(req.audio, rate);
  const language = req.language ?? (await detectLanguage(run, req.audio));
  for (let i = 0; i < wins.length; i++) {
    post({ type: 'progress', done: i, total: wins.length });
    const [a, b] = wins[i], off = a / rate, len = (b - a) / rate;
    const out = await run(req.audio.subarray(a, b), {
      return_timestamps: true,
      task: req.task,
      language,
    });
    const segs: Seg[] = (out.chunks?.length ? out.chunks : [{ timestamp: [0, len] as [number, number], text: out.text }])
      .map((c) => ({ start: off + Math.min(c.timestamp[0] ?? 0, len), end: off + Math.min(c.timestamp[1] ?? len, len), text: c.text }))
      .filter((s) => s.text.trim() && !/^\s*[[(]?(music|silence|blank_audio|inaudible)[\])]?\s*$/i.test(s.text));
    post({ type: 'segments', segs });
  }
  post({ type: 'progress', done: wins.length, total: wins.length });
}

// ---------- Text to speech (Kokoro) ----------

type Tts = { generate: (text: string, o: { voice: string; speed: number }) => Promise<{ audio: Float32Array; sampling_rate: number }> };
let tts: Promise<Tts> | null = null;

function getTts(): Promise<Tts> {
  tts ??= (async () => {
    const { KokoroTTS } = await import('kokoro-js');
    // q8 on WASM: a 92 MB download that runs faster than real time on most laptops.
    return (await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
      dtype: 'q8',
      device: 'wasm',
      progress_callback: progressTracker() as never,
    })) as unknown as Tts;
  })();
  tts.catch(() => { tts = null; });
  return tts;
}

async function speak(req: Extract<SpeechRequest, { type: 'tts' }>) {
  const model = await getTts();
  post({ type: 'loading' });
  // Split into sentences ourselves so progress can be reported.
  const parts = req.text.replace(/\s+/g, ' ').match(/[^.!?。！？\n]+[.!?。！？]*["')\]]*\s*/g)?.map((s) => s.trim()).filter(Boolean) ?? [req.text];
  const chunks: string[] = [];
  for (const p of parts) { const last = chunks[chunks.length - 1]; if (last && (last + ' ' + p).length < 300) chunks[chunks.length - 1] = `${last} ${p}`; else chunks.push(p); }
  for (let i = 0; i < chunks.length; i++) {
    post({ type: 'progress', done: i, total: chunks.length });
    const audio = await model.generate(chunks[i], { voice: req.voice, speed: req.speed });
    const pcm = audio.audio.slice();
    post({ type: 'audio', pcm, rate: audio.sampling_rate }, [pcm.buffer]);
  }
  post({ type: 'progress', done: chunks.length, total: chunks.length });
}

self.onmessage = async (e: MessageEvent<SpeechRequest>) => {
  try {
    if (e.data.type === 'stt') await stt(e.data);
    else await speak(e.data);
    post({ type: 'done' });
  } catch (err) {
    const m = err instanceof Error ? err.message : String(err);
    post({ type: 'error', message: /fetch|network/i.test(m) ? 'The AI model could not be downloaded. Check your connection, then try again.' : m });
  }
};
