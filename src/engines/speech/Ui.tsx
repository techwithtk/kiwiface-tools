import { useEffect, useRef, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import FilePicker from '../image/FilePicker';
import { saveBlob } from '../image/render';
import { btn, btnPrimary, CopyButton, download, ErrorNote, input, Label } from '../../components/ui';
import { toSrt, toText, toTimestamped, toVtt, type Seg } from './plan';
import type { SpeechEvent, SpeechRequest } from './worker';

export const STT_LANGS: [string, string][] = [
  ['en', 'English'], ['hi', 'Hindi'], ['ur', 'Urdu'], ['ar', 'Arabic'], ['es', 'Spanish'], ['fr', 'French'], ['de', 'German'], ['pt', 'Portuguese'],
  ['ru', 'Russian'], ['ja', 'Japanese'], ['zh', 'Chinese'], ['ko', 'Korean'], ['bn', 'Bengali'], ['ta', 'Tamil'], ['te', 'Telugu'], ['mr', 'Marathi'],
  ['pa', 'Punjabi'], ['gu', 'Gujarati'], ['tr', 'Turkish'], ['id', 'Indonesian'], ['ms', 'Malay'], ['tl', 'Tagalog'], ['vi', 'Vietnamese'], ['th', 'Thai'],
  ['it', 'Italian'], ['nl', 'Dutch'], ['pl', 'Polish'], ['uk', 'Ukrainian'], ['fa', 'Persian'], ['he', 'Hebrew'], ['sw', 'Swahili'],
];
export const VOICES: [string, string][] = [
  ['af_heart', 'Heart (American, female)'], ['af_bella', 'Bella (American, female)'], ['af_nicole', 'Nicole (American, female, soft)'],
  ['am_michael', 'Michael (American, male)'], ['am_fenrir', 'Fenrir (American, male)'], ['bf_emma', 'Emma (British, female)'],
  ['bf_isabella', 'Isabella (British, female)'], ['bm_george', 'George (British, male)'], ['bm_fable', 'Fable (British, male)'],
];
const MODEL_MB = { base: 80, small: 250 };
const TTS_MB = 92;
const MAX_TTS = 5000;

let worker: Worker | null = null;
const getWorker = () => (worker ??= new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }));

export function run(req: SpeechRequest, on: (e: SpeechEvent) => void): Promise<void> {
  const w = getWorker();
  return new Promise((resolve, reject) => {
    w.onmessage = (m: MessageEvent<SpeechEvent>) => {
      const e = m.data;
      if (e.type === 'done') resolve();
      else if (e.type === 'error') reject(new Error(e.message));
      else on(e);
    };
    w.onerror = (e) => reject(new Error(e.message || 'The speech engine stopped unexpectedly.'));
    w.postMessage(req, req.type === 'stt' ? [req.audio.buffer] : []);
  });
}

type Status = { kind: 'download'; loaded: number; total: number } | { kind: 'prepare' } | { kind: 'work'; done: number; total: number } | { kind: 'decode' };

function StatusBar({ s, verb }: { s: Status; verb: string }) {
  const pct = s.kind === 'download' ? (s.total ? (s.loaded / s.total) * 100 : 0) : s.kind === 'work' ? (s.total ? (s.done / s.total) * 100 : 0) : 0;
  const text = s.kind === 'download' ? `Downloading the AI model (first time only): ${(s.loaded / 1e6).toFixed(0)} of ${(s.total / 1e6).toFixed(0)} MB`
    : s.kind === 'prepare' ? 'Starting the AI model…' : s.kind === 'decode' ? 'Reading the audio…' : `${verb}: part ${Math.min(s.done + 1, s.total)} of ${s.total}`;
  return (
    <div class="grid gap-1" aria-live="polite">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">{text}</p>
      <div class="h-2 rounded bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
        <div class={`h-full bg-kiwi-500 transition-all ${s.kind === 'prepare' || s.kind === 'decode' ? 'w-1/3 animate-pulse' : ''}`} style={s.kind === 'prepare' || s.kind === 'decode' ? {} : { width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function SpeechTool({ params }: EngineProps) {
  return params.task === 'tts' ? <Tts params={params} /> : <Stt params={params} />;
}

// ---------- Speech to text ----------

type View = 'text' | 'time' | 'srt' | 'vtt';

function Stt({ params }: Pick<EngineProps, 'params'>) {
  const mic = params.input === 'mic';
  const [file, setFile] = useState<File | Blob | null>(null);
  const [lang, setLang] = useState(String(params.lang ?? ''));
  const [model, setModel] = useState<'base' | 'small'>((params.model as 'small') ?? 'base');
  const [translate, setTranslate] = useState(!!params.translate);
  const [status, setStatus] = useState<Status | null>(null);
  const [segs, setSegs] = useState<Seg[]>([]);
  const [view, setView] = useState<View>(params.output === 'srt' ? 'srt' : 'text');
  const [err, setErr] = useState('');
  const [doneAt, setDoneAt] = useState(false);
  const name = file instanceof File ? file.name.replace(/\.[^.]+$/, '') : 'recording';

  async function go(src: Blob) {
    setErr(''); setSegs([]); setDoneAt(false); setStatus({ kind: 'decode' });
    try {
      const a = await import('../audio/run');
      const { toMono } = await import('../audio/dsp');
      const p = await a.resample(toMono(await a.decode(src)), 16000);
      if (p.ch[0].length < 1600) throw new Error('The recording is too short. Record at least one second of speech.');
      setStatus({ kind: 'prepare' });
      const all: Seg[] = [];
      await run({ type: 'stt', audio: p.ch[0], model, language: lang || null, task: translate ? 'translate' : 'transcribe' }, (e) => {
        if (e.type === 'download') setStatus({ kind: 'download', loaded: e.loaded, total: e.total });
        else if (e.type === 'loading') setStatus({ kind: 'prepare' });
        else if (e.type === 'progress') setStatus({ kind: 'work', done: e.done, total: e.total });
        else if (e.type === 'segments') { all.push(...e.segs); setSegs([...all]); }
      });
      if (!all.length) setErr('No speech was found. Check that the file has spoken words and the right language is chosen.');
      setDoneAt(true);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setStatus(null); }
  }

  const out = view === 'srt' ? toSrt(segs) : view === 'vtt' ? toVtt(segs) : view === 'time' ? toTimestamped(segs) : toText(segs);
  const ext = view === 'srt' ? 'srt' : view === 'vtt' ? 'vtt' : 'txt';
  const busy = !!status;

  return (
    <div class="grid gap-4">
      {!mic && (file
        ? <div class="flex flex-wrap items-center gap-2 text-sm"><span class="font-medium truncate max-w-[40ch]">{(file as File).name}</span>
            <button type="button" class={btn} disabled={busy} onClick={() => { setFile(null); setSegs([]); }}>Choose another file</button></div>
        : <FilePicker accept="audio/*,video/*,.mp3,.wav,.m4a,.ogg,.opus,.flac,.webm,.mp4,.mov,.mkv" onFiles={(f) => setFile(f[0])} label="Drop an audio or video file here or click to choose" />)}

      <div class="flex flex-wrap items-end gap-3">
        {(
          <label class="grid gap-1"><Label>Spoken language</Label>
            <select class={input} value={lang} onChange={(e) => setLang((e.target as HTMLSelectElement).value)}>
              <option value="">Detect automatically</option>
              {STT_LANGS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
            </select></label>
        )}
        <label class="grid gap-1"><Label>Accuracy</Label>
          <select class={input} value={model} onChange={(e) => setModel((e.target as HTMLSelectElement).value as 'base')}>
            <option value="base">Fast (downloads {MODEL_MB.base} MB once)</option>
            <option value="small">Accurate (downloads {MODEL_MB.small} MB once)</option>
          </select></label>
        {!params.translate && (
          <label class="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={translate} onChange={(e) => setTranslate((e.target as HTMLInputElement).checked)} /> Translate into English</label>
        )}
        {!mic && <button type="button" class={btnPrimary} disabled={busy || !file} onClick={() => file && go(file)}>{busy ? 'Working…' : String(params.action ?? 'Transcribe')}</button>}
      </div>

      {mic && <MicRecorder disabled={busy} onDone={(b) => { setFile(b); go(b); }} />}

      {status && <StatusBar s={status} verb={translate ? 'Translating' : 'Transcribing'} />}
      {err && <ErrorNote>{err}</ErrorNote>}

      {segs.length > 0 && (
        <section class="grid gap-3 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
          <div class="flex flex-wrap items-center gap-2">
            <p class="font-semibold mr-auto">{doneAt ? 'Done:' : 'So far:'} {segs.length} {segs.length === 1 ? 'line' : 'lines'}</p>
            {([['text', 'Text'], ['time', 'With times'], ['srt', 'SRT'], ['vtt', 'VTT']] as [View, string][]).map(([v, l]) => (
              <button key={v} type="button" class={view === v ? btnPrimary : btn} onClick={() => setView(v)}>{l}</button>
            ))}
          </div>
          <textarea class="w-full min-h-64 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 text-[15px] leading-relaxed" readOnly value={out} />
          <div class="flex flex-wrap gap-2">
            <CopyButton text={out} />
            <button type="button" class={btnPrimary} disabled={!doneAt} onClick={() => download(out, `${name}.${ext}`)}>Download .{ext}</button>
          </div>
        </section>
      )}
    </div>
  );
}

function MicRecorder({ onDone, disabled }: { onDone: (b: Blob) => void; disabled: boolean }) {
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [secs, setSecs] = useState(0);
  const [denied, setDenied] = useState(false);
  const timer = useRef(0);
  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const chunks: Blob[] = [];
      const m = new MediaRecorder(stream);
      m.ondataavailable = (e) => chunks.push(e.data);
      m.onstop = () => { stream.getTracks().forEach((t) => t.stop()); clearInterval(timer.current); setRec(null); onDone(new Blob(chunks, { type: m.mimeType })); };
      m.start(1000); setRec(m); setSecs(0); setDenied(false);
      timer.current = window.setInterval(() => setSecs((s) => s + 1), 1000);
    } catch { setDenied(true); }
  }
  useEffect(() => () => clearInterval(timer.current), []);
  return (
    <div class="grid gap-2">
      <div class="flex items-center gap-3">
        {rec ? <button type="button" class={btnPrimary} onClick={() => rec.stop()}>■ Stop and transcribe</button>
          : <button type="button" class={btnPrimary} disabled={disabled} onClick={start}>● Start speaking</button>}
        {rec && <span class="font-mono text-red-600" aria-live="polite">Listening {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</span>}
      </div>
      {denied && <ErrorNote>The browser did not allow the microphone. Click the microphone icon in the address bar, allow it, then try again.</ErrorNote>}
    </div>
  );
}

// ---------- Text to speech ----------

function Tts({ params }: Pick<EngineProps, 'params'>) {
  const [text, setText] = useState('');
  const [voice, setVoice] = useState(String(params.voice ?? 'af_heart'));
  const [speed, setSpeed] = useState(1);
  const [fmt, setFmt] = useState<'mp3' | 'wav'>((params.to as 'wav') ?? 'mp3');
  const [status, setStatus] = useState<Status | null>(null);
  const [outUrl, setOutUrl] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => () => { if (outUrl) URL.revokeObjectURL(outUrl); }, [outUrl]);

  async function go() {
    setErr(''); setOutBlob(null); setOutUrl(''); setStatus({ kind: 'prepare' });
    try {
      const parts: Float32Array[] = [];
      let rate = 24000;
      await run({ type: 'tts', text: text.slice(0, MAX_TTS), voice, speed }, (e) => {
        if (e.type === 'download') setStatus({ kind: 'download', loaded: e.loaded, total: e.total });
        else if (e.type === 'loading') setStatus({ kind: 'prepare' });
        else if (e.type === 'progress') setStatus({ kind: 'work', done: e.done, total: e.total });
        else if (e.type === 'audio') { parts.push(e.pcm, new Float32Array(Math.round(e.rate * 0.15))); rate = e.rate; }
      });
      const len = parts.reduce((t, p) => t + p.length, 0), pcm = new Float32Array(len);
      let at = 0;
      for (const p of parts) { pcm.set(p, at); at += p.length; }
      const { encode } = await import('../audio/run');
      const blob = await encode({ rate, ch: [pcm] }, fmt, 'high');
      setOutBlob(blob); setOutUrl(URL.createObjectURL(blob));
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setStatus(null); }
  }

  const busy = !!status;
  return (
    <div class="grid gap-4">
      <label class="grid gap-1"><Label>Text to read aloud (English)</Label>
        <textarea class="w-full min-h-48 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 text-[15px] leading-relaxed" maxLength={MAX_TTS}
          placeholder="Type or paste up to 5,000 characters…" value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} />
        <span class="text-xs text-zinc-500">{text.length.toLocaleString()} / {MAX_TTS.toLocaleString()} characters</span></label>
      <div class="flex flex-wrap items-end gap-3">
        <label class="grid gap-1"><Label>Voice</Label>
          <select class={input} value={voice} onChange={(e) => setVoice((e.target as HTMLSelectElement).value)}>{VOICES.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
        <label class="grid gap-1"><Label>Speed: {speed.toFixed(2)}×</Label>
          <input type="range" min={0.7} max={1.4} step={0.05} value={speed} onInput={(e) => setSpeed(Number((e.target as HTMLInputElement).value))} /></label>
        <label class="grid gap-1"><Label>Save as</Label>
          <select class={input} value={fmt} onChange={(e) => setFmt((e.target as HTMLSelectElement).value as 'mp3')}><option value="mp3">MP3</option><option value="wav">WAV</option></select></label>
        <button type="button" class={btnPrimary} disabled={busy || !text.trim()} onClick={go}>{busy ? 'Working…' : String(params.action ?? 'Generate speech')}</button>
      </div>
      <p class="text-sm text-zinc-500">The first time, the voice model (about {TTS_MB} MB) downloads and is kept in your browser. Your text never leaves this device.</p>
      {status && <StatusBar s={status} verb="Speaking" />}
      {err && <ErrorNote>{err}</ErrorNote>}
      {outBlob && (
        <section class="grid gap-3 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
          <p class="font-semibold">Done: speech.{fmt}</p>
          <audio src={outUrl} controls class="w-full" />
          <div><button type="button" class={btnPrimary} onClick={() => saveBlob(outBlob, `speech.${fmt}`)}>Download {fmt.toUpperCase()}</button></div>
        </section>
      )}
    </div>
  );
}
