/// <reference lib="webworker" />
// Runs AI models off the main thread. Model files come from Hugging Face once and are kept in
// the browser cache; prompts and pictures never leave the device.
import type { AiRequest, AiEvent, Task } from './types';

// Send model downloads without a Referer. Hugging Face refuses requests that
// come from some hosting addresses (workers.dev), and the page address is none
// of its business anyway. Patched before any library captures fetch.
const nativeFetch = self.fetch.bind(self);
self.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
  nativeFetch(input, { ...init, referrerPolicy: 'no-referrer' })) as typeof fetch;

const post = (e: AiEvent, transfer: Transferable[] = []) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(e, transfer);
const hasWebGpu = async () => {
  try { return !!(await (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu?.requestAdapter()); } catch { return false; }
};

// ---------- Small vision models through Transformers.js ----------

const MODELS: Record<Exclude<Task, 'txt2img' | 'caption'>, { task: string; id: string; gpu: string; cpu: string }> = {
  'remove-bg': { task: 'background-removal', id: 'onnx-community/ormbg-ONNX', gpu: 'fp16', cpu: 'q8' },
  upscale: { task: 'image-to-image', id: 'Xenova/swin2SR-classical-sr-x2-64', gpu: 'fp32', cpu: 'q8' },
  depth: { task: 'depth-estimation', id: 'onnx-community/depth-anything-v2-small', gpu: 'fp16', cpu: 'q8' },
};

const pipes = new Map<string, Promise<(input: unknown) => Promise<unknown>>>();

async function getPipe(task: Exclude<Task, 'txt2img' | 'caption'>) {
  const m = MODELS[task];
  if (!pipes.has(task)) {
    pipes.set(task, (async () => {
      const { pipeline, env } = await import('@huggingface/transformers');
      env.allowLocalModels = false;
      env.fetch = self.fetch;
      const gpu = await hasWebGpu();
      const files = new Map<string, { loaded: number; total: number }>();
      const p = await pipeline(m.task as 'background-removal', m.id, {
        device: gpu ? 'webgpu' : 'wasm',
        dtype: (gpu ? m.gpu : m.cpu) as 'fp16',
        progress_callback: (i: { status: string; file?: string; loaded?: number; total?: number }) => {
          if (i.status === 'progress' && i.file) {
            files.set(i.file, { loaded: i.loaded ?? 0, total: i.total ?? 0 });
            let loaded = 0, total = 0;
            files.forEach((f) => { loaded += f.loaded; total += f.total; });
            post({ type: 'progress', phase: 'download', loaded, total });
          }
        },
      });
      post({ type: 'progress', phase: 'run' });
      return p as unknown as (input: unknown) => Promise<unknown>;
    })());
  }
  try { return await pipes.get(task)!; } catch (e) { pipes.delete(task); throw e; }
}

async function vision(req: Extract<AiRequest, { task: 'remove-bg' | 'upscale' | 'depth' }>) {
  const { RawImage } = await import('@huggingface/transformers');
  const pipe = await getPipe(req.task);
  post({ type: 'progress', phase: 'run' });
  let img = await RawImage.fromBlob(req.image);
  if (req.task === 'remove-bg') {
    const out = (await pipe(img)) as InstanceType<typeof RawImage>;
    return out.toBlob('image/png') as Promise<Blob>;
  }
  if (req.task === 'upscale') {
    for (let pass = 0; pass < (req.scale === 4 ? 2 : 1); pass++) img = (await pipe(img)) as InstanceType<typeof RawImage>;
    return img.toBlob('image/png') as Promise<Blob>;
  }
  const { depth } = (await pipe(img)) as { depth: InstanceType<typeof RawImage> };
  const resized = await depth.resize(img.width, img.height);
  return resized.toBlob('image/png') as Promise<Blob>;
}

// ---------- Florence-2: describe a picture in words ----------

type Florence = {
  model: { generate: (o: object) => Promise<unknown> };
  processor: ((img: unknown) => Promise<object>) & { construct_prompts: (t: string) => string[]; post_process_generation: (t: string, task: string, size: [number, number]) => Record<string, string> };
  tokenizer: ((t: string[]) => object) & { batch_decode: (ids: unknown, o: object) => string[] };
};
let florence: Promise<Florence> | null = null;

function progressPoster() {
  const files = new Map<string, { loaded: number; total: number }>();
  return (i: { status: string; file?: string; loaded?: number; total?: number }) => {
    if (i.status !== 'progress' || !i.file) return;
    files.set(i.file, { loaded: i.loaded ?? 0, total: i.total ?? 0 });
    let loaded = 0, total = 0;
    files.forEach((f) => { loaded += f.loaded; total += f.total; });
    post({ type: 'progress', phase: 'download', loaded, total });
  };
}

function loadFlorence() {
  florence ??= (async () => {
    const { Florence2ForConditionalGeneration, AutoProcessor, AutoTokenizer, env } = await import('@huggingface/transformers');
    env.allowLocalModels = false;
    env.fetch = self.fetch;
    const id = 'onnx-community/Florence-2-base-ft';
    const gpu = await hasWebGpu();
    const progress_callback = progressPoster();
    const model = await Florence2ForConditionalGeneration.from_pretrained(id, {
      device: gpu ? 'webgpu' : 'wasm',
      dtype: (gpu
        ? { embed_tokens: 'fp16', vision_encoder: 'q4', encoder_model: 'q4', decoder_model_merged: 'q4' }
        : { embed_tokens: 'int8', vision_encoder: 'int8', encoder_model: 'int8', decoder_model_merged: 'int8' }) as never,
      progress_callback,
    });
    const processor = await AutoProcessor.from_pretrained(id);
    const tokenizer = await AutoTokenizer.from_pretrained(id);
    return { model, processor, tokenizer } as unknown as Florence;
  })();
  florence.catch(() => { florence = null; });
  return florence;
}

async function caption(req: Extract<AiRequest, { task: 'caption' }>): Promise<string> {
  const { RawImage } = await import('@huggingface/transformers');
  const { model, processor, tokenizer } = await loadFlorence();
  post({ type: 'progress', phase: 'run' });
  const task = { short: '<CAPTION>', detailed: '<DETAILED_CAPTION>', more: '<MORE_DETAILED_CAPTION>' }[req.detail];
  const image = await RawImage.fromBlob(req.image);
  const text = tokenizer(processor.construct_prompts(task));
  const vision = await processor(image);
  const ids = await model.generate({ ...text, ...vision, max_new_tokens: req.detail === 'short' ? 40 : 160, num_beams: 1 });
  const raw = tokenizer.batch_decode(ids, { skip_special_tokens: false })[0];
  const out = processor.post_process_generation(raw, task, [image.width, image.height]);
  return String(out[task] ?? '').replace(/<\/?[a-z_]+>|<pad>/gi, '').replace(/\s+/g, ' ').trim();
}

// ---------- SD-Turbo text-to-image through ONNX Runtime Web (WebGPU) ----------
// Pipeline follows Microsoft's onnxruntime-web SD-Turbo sample: one UNet step, Euler, VAE decode.

const SD_BASE = 'https://huggingface.co/schmuell/sd-turbo-ort-web/resolve/main';
const SD_FILES = [
  { name: 'text_encoder', path: 'text_encoder/model.onnx', mb: 680, opt: { freeDimensionOverrides: { batch_size: 1 } } },
  { name: 'unet', path: 'unet/model.onnx', mb: 1730, opt: { freeDimensionOverrides: { batch_size: 1, num_channels: 4, height: 64, width: 64, sequence_length: 77 } } },
  { name: 'vae_decoder', path: 'vae_decoder/model.onnx', mb: 99, opt: { freeDimensionOverrides: { batch_size: 1, num_channels_latent: 4, height_latent: 64, width_latent: 64 } } },
] as const;
const SIGMA = 14.6146;
const VAE_SCALE = 0.18215;

type Ort = typeof import('onnxruntime-web/webgpu');
type Session = Awaited<ReturnType<Ort['InferenceSession']['create']>>;
let sd: Promise<{ ort: Ort; sessions: Record<string, Session>; tokenize: (t: string) => Promise<number[]> }> | null = null;

const CHUNK = 64 * 1024 * 1024;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** fetch with retries: a dropped connection is retried with a growing pause. */
async function fetchRetry(url: string, init: RequestInit, label: string): Promise<Response> {
  let last: unknown;
  for (let i = 0; i < 5; i++) {
    try {
      const res = await fetch(url, init);
      if (res.ok) return res;
      last = new Error(`HTTP ${res.status}`);
      if (res.status < 500 && res.status !== 429) break;
    } catch (e) { last = e; }
    await sleep(1500 * (i + 1));
  }
  const why = last instanceof Error ? last.message : String(last);
  throw new Error(`Could not download ${label} from huggingface.co (${why}). Check your connection, turn off any ad or tracker blocker for this site, then press Generate again: finished parts are kept, so it continues where it stopped.`);
}

/**
 * Download a large model file in 64 MB pieces. Each piece is saved in Cache
 * Storage as soon as it arrives, so a dropped connection or a reload resumes
 * instead of starting the 1.7 GB file again.
 */
async function cachedBytes(url: string, label: string, onBytes: (n: number) => void): Promise<ArrayBuffer> {
  const cache = await caches.open('kiwiface-models');
  const whole = await cache.match(url);
  if (whole) { const b = await whole.arrayBuffer(); onBytes(b.byteLength); return b; }

  const metaKey = `${url}?kf=size`;
  let size = Number(await (await cache.match(metaKey))?.text() ?? 0);
  if (!size) {
    const head = await fetchRetry(url, { headers: { Range: 'bytes=0-0' } }, label);
    size = Number(head.headers.get('content-range')?.split('/')[1] ?? head.headers.get('content-length') ?? 0);
    await head.body?.cancel();
    if (!size) throw new Error(`Could not read the size of ${label}.`);
    await cache.put(metaKey, new Response(String(size)));
  }

  const parts: Blob[] = [];
  let done = 0;
  for (let start = 0, i = 0; start < size; start += CHUNK, i++) {
    const end = Math.min(start + CHUNK, size) - 1;
    const key = `${url}?kf=part${i}-${CHUNK}`;
    let blob = await (await cache.match(key))?.blob();
    if (!blob || blob.size !== end - start + 1) {
      blob = undefined;
      for (let attempt = 0; attempt < 4 && !blob; attempt++) {
        try {
          const res = await fetchRetry(url, { headers: { Range: `bytes=${start}-${end}` } }, label);
          const reader = res.body!.getReader();
          const chunks: Uint8Array[] = [];
          let n = 0;
          for (;;) {
            const { done: fin, value } = await reader.read();
            if (fin) break;
            chunks.push(value); n += value.length; onBytes(done + n);
          }
          if (n !== end - start + 1) throw new Error('short read');
          blob = new Blob(chunks as BlobPart[]);
        } catch (e) {
          if (attempt === 3) throw e instanceof Error && e.message.startsWith('Could not') ? e : new Error(`Could not download ${label} from huggingface.co (the connection dropped). Press Generate again: finished parts are kept, so it continues where it stopped.`);
          await sleep(2000 * (attempt + 1));
        }
      }
      try { await cache.put(key, new Response(blob)); } catch { /* storage full: still works this session */ }
    }
    parts.push(blob!);
    done += blob!.size; onBytes(done);
  }
  return new Blob(parts).arrayBuffer();
}

function loadSd() {
  sd ??= (async () => {
    const adapter = await (navigator as Navigator & { gpu?: { requestAdapter(): Promise<{ features: Set<string> } | null> } }).gpu?.requestAdapter();
    if (!adapter) throw new Error('This tool needs WebGPU. Open it in Chrome or Edge on a computer with a graphics card.');
    if (!adapter.features.has('shader-f16')) throw new Error('Your graphics card or browser lacks 16-bit WebGPU support, which this model needs. Try the latest Chrome or Edge.');
    const ort = await import('onnxruntime-web/webgpu');
    ort.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ort.env.versions.web}/dist/`;
    ort.env.wasm.numThreads = 1;
    const total = SD_FILES.reduce((t, f) => t + f.mb * 1e6, 0);
    const done: Record<string, number> = {};
    const sessions: Record<string, Session> = {};
    for (const f of SD_FILES) {
      const bytes = await cachedBytes(`${SD_BASE}/${f.path}`, f.name.replace('_', ' ') + ' model', (n) => {
        done[f.name] = n;
        post({ type: 'progress', phase: 'download', loaded: Object.values(done).reduce((a, b) => a + b, 0), total });
      });
      post({ type: 'progress', phase: 'prepare' });
      sessions[f.name] = await ort.InferenceSession.create(bytes, {
        executionProviders: ['webgpu'],
        enableMemPattern: false,
        enableCpuMemArena: false,
        extra: { session: { disable_prepacking: '1', use_device_allocator_for_initializers: '1', use_ort_model_bytes_directly: '1', use_ort_model_bytes_for_initializers: '1' } },
        ...(f.name === 'text_encoder' ? { preferredOutputLocation: { last_hidden_state: 'gpu-buffer' } } : {}),
        ...f.opt,
      } as Parameters<Ort['InferenceSession']['create']>[1]);
    }
    const { AutoTokenizer, env } = await import('@huggingface/transformers');
    env.allowLocalModels = false;
    env.fetch = self.fetch;
    const tok = await AutoTokenizer.from_pretrained('Xenova/clip-vit-base-patch16');
    (tok as unknown as { pad_token_id: number }).pad_token_id = 0;
    const tokenize = async (t: string) => {
      const { input_ids } = (tok as unknown as (t: string, o: object) => { input_ids: number[] })(t, { padding: 'max_length', max_length: 77, truncation: true, return_tensor: false });
      return input_ids;
    };
    return { ort, sessions, tokenize };
  })();
  sd.catch(() => { sd = null; });
  return sd;
}

function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  const next = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  return () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
}

async function txt2img(req: Extract<AiRequest, { task: 'txt2img' }>): Promise<Blob[]> {
  const { ort, sessions, tokenize } = await loadSd();
  post({ type: 'progress', phase: 'run' });
  const ids = await tokenize(req.prompt);
  const { last_hidden_state } = await sessions.text_encoder.run({ input_ids: new ort.Tensor('int32', Int32Array.from(ids), [1, ids.length]) });
  const out: Blob[] = [];
  try {
    for (let k = 0; k < req.count; k++) {
      const randn = seeded(req.seed + k);
      const shape = [1, 4, 64, 64];
      const latent = new Float32Array(4 * 64 * 64).map(() => randn() * SIGMA);
      const div = Math.sqrt(SIGMA ** 2 + 1);
      const { out_sample } = await sessions.unet.run({
        sample: new ort.Tensor('float32', latent.map((x) => x / div), shape),
        timestep: new ort.Tensor('int64', BigInt64Array.from([999n]), [1]),
        encoder_hidden_states: last_hidden_state,
      });
      const pred = out_sample.data as Float32Array;
      // One Euler step from sigma to 0: x0 = x - sigma * eps, then undo the VAE scaling.
      const z = new Float32Array(pred.length);
      for (let i = 0; i < pred.length; i++) z[i] = (latent[i] - SIGMA * pred[i]) / VAE_SCALE;
      const { sample } = await sessions.vae_decoder.run({ latent_sample: new ort.Tensor('float32', z, shape) });
      out.push(await toPng(sample.data as Float32Array, 512, 512));
      out_sample.dispose(); sample.dispose();
      post({ type: 'progress', phase: 'run', loaded: k + 1, total: req.count });
    }
  } finally { last_hidden_state.dispose(); }
  return out;
}

/** VAE output is planar RGB in [-1, 1]; turn it into an RGBA PNG. */
async function toPng(chw: Float32Array, w: number, h: number): Promise<Blob> {
  const px = new Uint8ClampedArray(w * h * 4);
  const plane = w * h;
  for (let i = 0; i < plane; i++) {
    for (let c = 0; c < 3; c++) px[i * 4 + c] = Math.round(Math.min(1, Math.max(0, chw[c * plane + i] / 2 + 0.5)) * 255);
    px[i * 4 + 3] = 255;
  }
  const canvas = new OffscreenCanvas(w, h);
  canvas.getContext('2d')!.putImageData(new ImageData(px, w, h), 0, 0);
  return canvas.convertToBlob({ type: 'image/png' });
}

self.onmessage = async (e: MessageEvent<AiRequest>) => {
  try {
    const req = e.data;
    if (req.task === 'caption') { post({ type: 'done', blobs: [], text: await caption(req) }); return; }
    const blobs = req.task === 'txt2img' ? await txt2img(req) : [await vision(req)];
    post({ type: 'done', blobs });
  } catch (err) {
    post({ type: 'error', message: (err as Error).message || String(err) });
  }
};
