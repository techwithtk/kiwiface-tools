import { useEffect, useRef, useState } from 'preact/hooks';
import type { EngineProps } from '../types';
import FilePicker from '../image/FilePicker';
import { useDragSort } from '../../lib/dragsort';
import { saveBlob } from '../image/render';
import { zip } from '../pdf/files';
import { btn, btnPrimary, ErrorNote, input, Label } from '../../components/ui';
import * as d from './dsp';
import type { Format, Quality } from './run';
import { VOICES, type Voice } from './voices';

export type AudioOp =
  | 'convert' | 'trim' | 'volume' | 'normalize' | 'speed' | 'reverse' | 'fade' | 'channels' | 'samplerate' | 'join'
  | 'silence' | 'bass' | 'treble' | 'vocals' | '8d' | 'echo' | 'reverb' | 'hum' | 'loop' | 'split' | 'info' | 'waveform'
  | 'record' | 'tone' | 'noise' | 'voice';

interface Out { name: string; blob: Blob; url: string }
const ACCEPT = 'audio/*,video/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.opus,.flac,.webm,.mp4,.mov,.m4r';
const FORMATS: { id: Format; label: string }[] = [
  { id: 'mp3', label: 'MP3' }, { id: 'wav', label: 'WAV' }, { id: 'm4a', label: 'M4A (AAC)' }, { id: 'ogg', label: 'OGG (Opus)' }, { id: 'flac', label: 'FLAC' },
];
const NO_OUTPUT: AudioOp[] = ['info', 'waveform'];
const baseName = (n: string) => n.replace(/\.[^.]+$/, '') || 'audio';

export default function AudioTool({ params }: EngineProps) {
  const op = params.op as AudioOp;
  const [files, setFiles] = useState<File[]>([]);
  const dragFile = useDragSort(setFiles);
  const [src, setSrc] = useState('');
  const [dur, setDur] = useState(0);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [outs, setOuts] = useState<Out[]>([]);
  const [info, setInfo] = useState<Record<string, string> | null>(null);
  const player = useRef<HTMLAudioElement>(null);

  const [fmt, setFmt] = useState<Format>((params.to as Format) ?? 'mp3');
  const [quality, setQuality] = useState<Quality>('high');
  const [start, setStart] = useState('0');
  const [end, setEnd] = useState('');
  const [num, setNum] = useState(Number(params.value ?? defaults(op)));
  const [num2, setNum2] = useState(Number(params.value2 ?? (op === 'fade' ? 3 : op === 'tone' ? 5 : op === 'noise' ? 60 : op === 'echo' ? 0.4 : 0)));
  const [choice, setChoice] = useState(String(params.kind ?? (op === 'hum' ? '50' : op === 'tone' ? 'sine' : op === 'noise' ? 'white' : op === 'silence' ? 'ends' : op === 'voice' ? 'chipmunk' : '')));
  const [color, setColor] = useState('#16a34a');

  const file = files[0];
  useEffect(() => {
    if (!file || op === 'join') return;
    const u = URL.createObjectURL(file);
    setSrc(u); setOuts([]); setErr(''); setInfo(null);
    if (op === 'info') import('./run').then((r) => r.probe(file)).then(setInfo).catch((e) => setErr(String(e?.message ?? e)));
    return () => URL.revokeObjectURL(u);
  }, [file]);
  useEffect(() => () => outs.forEach((o) => URL.revokeObjectURL(o.url)), [outs]);

  const generated = op === 'tone' || op === 'noise' || op === 'record';
  const out = (name: string, blob: Blob): Out => ({ name, blob, url: URL.createObjectURL(blob) });

  async function go(recorded?: Blob) {
    setErr(''); setBusy(true); setOuts([]);
    try {
      const r = await import('./run');
      const ext = fmt;
      const save = async (p: d.Pcm, name: string) => out(`${name}.${ext}`, await r.encode(p, fmt, quality));
      if (op === 'tone' || op === 'noise') {
        const secs = Math.min(600, Math.max(0.1, num2));
        const p = op === 'tone' ? d.tone(Math.min(22000, Math.max(1, num)), secs, choice as d.Wave) : d.noise(choice as d.Noise, secs, 48000, Date.now() & 0xffff);
        setOuts([await save(p, op === 'tone' ? `tone-${num}hz` : `${choice}-noise`)]);
        return;
      }
      if (op === 'record') { const p = await r.decode(recorded!); setOuts([await save(p, `recording-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}`)]); return; }
      if (op === 'join') {
        const parts = [];
        for (const f of files) parts.push(await r.decode(f));
        const rate = Math.max(...parts.map((p) => p.rate));
        const same = await Promise.all(parts.map((p) => (p.rate === rate ? p : r.resample(p, rate))));
        setOuts([await save(d.concat(same), 'joined')]);
        return;
      }
      let p = await r.decode(file);
      const name = baseName(file.name);
      if (op === 'waveform') {
        const blob = await drawWave(p, color);
        setOuts([out(`${name}-waveform.png`, blob)]);
        return;
      }
      if (op === 'split') {
        const pieces = d.split(p, num);
        if (pieces.length > 200) throw new Error('That makes more than 200 pieces. Choose a longer piece length.');
        const list: Out[] = [];
        for (let i = 0; i < pieces.length; i++) list.push(await save(pieces[i], `${name}-part${String(i + 1).padStart(2, '0')}`));
        setOuts(list);
        return;
      }
      switch (op) {
        case 'trim': {
          const a = d.parseTime(start), b = end.trim() ? d.parseTime(end) : d.duration(p);
          if (!(a >= 0) || !(b > a)) throw new Error('Enter a start time before the end time, like 0:30 and 1:00.');
          if (params.maxLen && b - a > Number(params.maxLen) + 0.05) throw new Error(`Ringtones can be at most ${params.maxLen} seconds. Shorten the selection.`);
          p = d.slice(p, a, Math.min(b, d.duration(p)));
          if (params.maxLen) p = d.fade(p, 0.05, 0.5);
          break;
        }
        case 'volume': p = d.gain(p, d.dbToGain(num)); break;
        case 'normalize': p = d.normalize(p, num); break;
        case 'speed': p = await r.speed(p, Math.min(4, Math.max(0.25, num))); break;
        case 'reverse': p = d.reverse(p); break;
        case 'fade': p = d.fade(p, num, num2); break;
        case 'channels': p = num === 1 ? d.toMono(p) : d.toStereo(p); break;
        case 'samplerate': p = await r.resample(p, num); break;
        case 'silence': p = choice === 'gaps' ? d.shortenGaps(p, num, 0.4) : d.trimSilence(p, num); break;
        case 'bass': p = d.normalize(await r.bass(p, num), -1); break;
        case 'treble': p = d.normalize(await r.treble(p, num), -1); break;
        case 'vocals': p = d.normalize(d.removeCenter(p), -1); break;
        case '8d': p = d.normalize(d.pan8d(p, num), -1); break;
        case 'echo': p = d.normalize(d.echo(p, num, num2 || 0.4), -1); break;
        case 'reverb': p = d.normalize(await r.reverb(p, num, 0.35), -1); break;
        case 'hum': p = await r.hum(p, choice === '60' ? 60 : 50); break;
        case 'voice': p = d.normalize(await r.voice(p, choice as Voice), -1); break;
        case 'loop': if (num * d.duration(p) > 3600) throw new Error('The result would be over an hour long. Use fewer repeats.'); p = d.loop(p, num); break;
      }
      const suffix = op === 'convert' ? '' : `-${op === 'trim' && params.maxLen ? 'ringtone' : op === 'voice' ? choice : op}`;
      setOuts([await save(p, name + suffix)]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); }
  }

  const needFile = !generated;
  const ready = generated || (op === 'join' ? files.length >= 2 : !!file);

  return (
    <div class="grid gap-4">
      {needFile && (op === 'join'
        ? <FilePicker accept={ACCEPT} multiple onFiles={(f) => { setFiles((old) => [...old, ...f]); setOuts([]); }} label="Drop audio files here or click to choose (add two or more)" />
        : !file && <FilePicker accept={ACCEPT} onFiles={(f) => setFiles(f)} label="Drop an audio file here or click to choose" />)}

      {op === 'join' && files.length > 0 && (
        <ol class="grid gap-1 text-sm">
          {files.map((f, i) => { const dg = dragFile(i); return (
            <li key={f.name + i} {...dg} class={`${dg.class} flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5`}>
              <span class="w-6 text-zinc-500">{i + 1}.</span><span class="flex-1 truncate">{f.name}</span>
              <button type="button" class={btn} disabled={i === 0} onClick={() => setFiles((l) => { const c = [...l]; [c[i - 1], c[i]] = [c[i], c[i - 1]]; return c; })} aria-label="Move up">↑</button>
              <button type="button" class={btn} onClick={() => setFiles((l) => l.filter((_, k) => k !== i))} aria-label="Remove">✕</button>
            </li>
          ); })}
        </ol>
      )}

      {file && op !== 'join' && (
        <div class="grid gap-2">
          <div class="flex flex-wrap items-center gap-2 text-sm"><span class="font-medium truncate max-w-[40ch]">{file.name}</span>
            <span class="text-zinc-500">{(file.size / 1048576).toFixed(1)} MB{dur ? `, ${d.formatTime(dur)}` : ''}</span>
            <button type="button" class={btn} onClick={() => { setFiles([]); setOuts([]); setInfo(null); }}>Choose another file</button></div>
          <audio ref={player} src={src} controls class="w-full" onLoadedMetadata={(e) => setDur((e.target as HTMLAudioElement).duration || 0)} />
        </div>
      )}

      {op === 'record' && <Recorder disabled={busy} onDone={(b) => go(b)} />}
      {op === 'voice' && !file && <div class="grid gap-1"><p class="text-sm text-zinc-500">Or record your voice now:</p><Recorder disabled={busy} onDone={(b) => setFiles([new File([b], 'my-voice.webm', { type: b.type || 'audio/webm' })])} /></div>}

      {ready && !NO_OUTPUT.includes(op) && op !== 'record' && (
        <div class="grid gap-3">
          {Controls()}
        </div>
      )}
      {op === 'waveform' && file && (
        <label class="flex items-center gap-2"><Label>Wave colour</Label><input type="color" value={color} onInput={(e) => setColor((e.target as HTMLInputElement).value)} /></label>
      )}

      {ready && op !== 'info' && (
        <div class="flex flex-wrap items-end gap-3">
          {!NO_OUTPUT.includes(op) && !params.fixedFormat && (
            <label class="grid gap-1"><Label>Save as</Label>
              <select class={input} value={fmt} onChange={(e) => setFmt((e.target as HTMLSelectElement).value as Format)}>
                {FORMATS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
              </select></label>
          )}
          {!NO_OUTPUT.includes(op) && fmt !== 'wav' && fmt !== 'flac' && !params.fixedFormat && (
            <label class="grid gap-1"><Label>Quality</Label>
              <select class={input} value={quality} onChange={(e) => setQuality((e.target as HTMLSelectElement).value as Quality)}>
                <option value="high">High (larger file)</option><option value="medium">Medium</option><option value="low">Small file</option>
              </select></label>
          )}
          {op !== 'record' && <button type="button" class={btnPrimary} disabled={busy} onClick={() => go()}>{busy ? 'Working…' : String(params.action ?? 'Start')}</button>}
        </div>
      )}

      {busy && <p class="text-sm text-zinc-500" aria-live="polite">Processing on your device. Long files can take a little while.</p>}
      {err && <ErrorNote>{err}</ErrorNote>}

      {info && (
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          {Object.entries(info).flatMap(([k, v]) => [<dt key={k + 'k'} class="text-zinc-500">{k}</dt>, <dd key={k + 'v'} class="font-medium break-all">{v}</dd>])}
        </dl>
      )}

      {outs.length > 0 && (
        <section class="grid gap-3 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
          <p class="font-semibold">Done: {outs.length === 1 ? outs[0].name : `${outs.length} files`}</p>
          {outs.length > 1 && <button type="button" class={btnPrimary} onClick={async () => { const files = await Promise.all(outs.map(async (o) => ({ name: o.name, type: o.blob.type, bytes: new Uint8Array(await o.blob.arrayBuffer()) }))); saveBlob(new Blob([zip(files)], { type: 'application/zip' }), `${baseName(file?.name ?? 'audio')}-parts.zip`); }}>Download all as ZIP</button>}
          <ul class="grid gap-3">
            {outs.slice(0, 50).map((o) => (
              <li key={o.name} class="grid gap-2">
                {o.blob.type.startsWith('image/') ? <img src={o.url} alt="Waveform" class="w-full rounded-lg bg-white" /> : <audio src={o.url} controls class="w-full" />}
                <div class="flex flex-wrap items-center gap-2 text-sm">
                  <button type="button" class={btnPrimary} onClick={() => saveBlob(o.blob, o.name)}>Download {o.name}</button>
                  <span class="text-zinc-500">{(o.blob.size / 1048576).toFixed(2)} MB</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );

  function Controls() {
    const num$ = (label: string, v: number, set: (n: number) => void, attrs: Record<string, number> = {}) => (
      <label class="grid gap-1"><Label>{label}</Label><input type="number" class={`${input} w-36`} value={v} {...attrs} onInput={(e) => set(Number((e.target as HTMLInputElement).value))} /></label>
    );
    const pick = (label: string, opts: [string, string][]) => (
      <label class="grid gap-1"><Label>{label}</Label>
        <select class={input} value={choice} onChange={(e) => setChoice((e.target as HTMLSelectElement).value)}>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
    );
    const time = () => { const t = player.current?.currentTime ?? 0; return d.formatTime(t); };
    switch (op) {
      case 'trim': return (
        <div class="flex flex-wrap items-end gap-3">
          <label class="grid gap-1"><Label>Start (m:ss)</Label><input class={`${input} w-28`} value={start} onInput={(e) => setStart((e.target as HTMLInputElement).value)} /></label>
          <button type="button" class={btn} onClick={() => setStart(time())}>Use current time</button>
          <label class="grid gap-1"><Label>End (blank = to the end)</Label><input class={`${input} w-28`} value={end} placeholder={params.maxLen ? `max ${params.maxLen}s` : ''} onInput={(e) => setEnd((e.target as HTMLInputElement).value)} /></label>
          <button type="button" class={btn} onClick={() => setEnd(time())}>Use current time</button>
        </div>);
      case 'volume': return num$('Change in decibels (+6 is about twice as loud)', num, setNum, { min: -30, max: 30, step: 1 });
      case 'normalize': return num$('Target peak (dBFS)', num, setNum, { min: -20, max: 0, step: 0.5 });
      case 'speed': return num$('Speed (0.5 = half, 2 = double)', num, setNum, { min: 0.25, max: 4, step: 0.05 });
      case 'fade': return <div class="flex flex-wrap gap-3">{num$('Fade in (seconds)', num, setNum, { min: 0, step: 0.5 })}{num$('Fade out (seconds)', num2, setNum2, { min: 0, step: 0.5 })}</div>;
      case 'channels': return params.channels ? null : (
        <label class="grid gap-1"><Label>Channels</Label><select class={input} value={num} onChange={(e) => setNum(Number((e.target as HTMLSelectElement).value))}><option value={1}>Mono</option><option value={2}>Stereo</option></select></label>);
      case 'samplerate': return (
        <label class="grid gap-1"><Label>New sample rate</Label><select class={input} value={num} onChange={(e) => setNum(Number((e.target as HTMLSelectElement).value))}>
          {[8000, 16000, 22050, 32000, 44100, 48000, 96000].map((r) => <option key={r} value={r}>{r.toLocaleString()} Hz</option>)}</select></label>);
      case 'silence': return <div class="flex flex-wrap gap-3">{pick('Remove', [['ends', 'Silence at the start and end'], ['gaps', 'Long pauses everywhere (keeps 0.4 s)']])}{num$('Silence threshold (dB)', num, setNum, { min: -80, max: -10, step: 1 })}</div>;
      case 'bass': case 'treble': return num$('Boost in decibels', num, setNum, { min: -20, max: 24, step: 1 });
      case '8d': return num$('Seconds per full circle', num, setNum, { min: 2, max: 30, step: 1 });
      case 'echo': return <div class="flex flex-wrap gap-3">{num$('Delay (seconds)', num, setNum, { min: 0.05, max: 2, step: 0.05 })}{num$('Echo strength (0 to 0.9)', num2, setNum2, { min: 0, max: 0.9, step: 0.05 })}</div>;
      case 'reverb': return num$('Room size (reverb seconds)', num, setNum, { min: 0.5, max: 8, step: 0.5 });
      case 'voice': return pick('Voice', VOICES.map(([v, l]) => [v, l] as [string, string]));
      case 'hum': return pick('Mains frequency', [['50', '50 Hz (Europe, Asia, Africa, Australia)'], ['60', '60 Hz (Americas, parts of Japan)']]);
      case 'loop': return num$('Play it this many times', num, setNum, { min: 2, max: 100, step: 1 });
      case 'split': return num$('Length of each piece (seconds)', num, setNum, { min: 1, step: 1 });
      case 'tone': return <div class="flex flex-wrap gap-3">{num$('Frequency (Hz)', num, setNum, { min: 1, max: 22000, step: 1 })}{pick('Wave shape', [['sine', 'Sine (pure)'], ['square', 'Square'], ['sawtooth', 'Sawtooth'], ['triangle', 'Triangle']])}{num$('Length (seconds)', num2, setNum2, { min: 0.1, max: 600, step: 1 })}</div>;
      case 'noise': return <div class="flex flex-wrap gap-3">{params.kind ? null : pick('Noise colour', [['white', 'White'], ['pink', 'Pink'], ['brown', 'Brown']])}{num$('Length (seconds, up to 600)', num2, setNum2, { min: 1, max: 600, step: 1 })}</div>;
      default: return null;
    }
  }
}

function defaults(op: AudioOp): number {
  return ({ volume: 6, normalize: -1, speed: 1.25, fade: 3, channels: 1, samplerate: 44100, silence: -45, bass: 8, treble: 6, '8d': 8, echo: 0.3, reverb: 2.5, loop: 3, split: 30, tone: 440 } as Partial<Record<AudioOp, number>>)[op] ?? 0;
}

async function drawWave(p: d.Pcm, color: string): Promise<Blob> {
  const w = 1600, h = 400, c = new OffscreenCanvas(w, h), g = c.getContext('2d')!;
  const env = d.envelope(p, w / 2);
  g.fillStyle = color;
  env.forEach(([lo, hi], x) => { const y1 = h / 2 - hi * (h / 2 - 4), y2 = h / 2 - lo * (h / 2 - 4); g.fillRect(x * 2, y1, 1.5, Math.max(1, y2 - y1)); });
  return c.convertToBlob({ type: 'image/png' });
}

function Recorder({ onDone, disabled }: { onDone: (b: Blob) => void; disabled: boolean }) {
  const [state, setState] = useState<'idle' | 'rec' | 'denied'>('idle');
  const [secs, setSecs] = useState(0);
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef(0);
  async function startRec() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const chunks: Blob[] = [];
      const m = new MediaRecorder(stream);
      m.ondataavailable = (e) => chunks.push(e.data);
      m.onstop = () => { stream.getTracks().forEach((t) => t.stop()); clearInterval(timer.current); setState('idle'); onDone(new Blob(chunks, { type: m.mimeType })); };
      m.start(1000); rec.current = m; setSecs(0); setState('rec');
      timer.current = window.setInterval(() => setSecs((s) => s + 1), 1000);
    } catch { setState('denied'); }
  }
  return (
    <div class="grid gap-2">
      <div class="flex items-center gap-3">
        {state !== 'rec'
          ? <button type="button" class={btnPrimary} disabled={disabled} onClick={startRec}>● Start recording</button>
          : <button type="button" class={btnPrimary} onClick={() => rec.current?.stop()}>■ Stop and save</button>}
        {state === 'rec' && <span class="font-mono text-red-600" aria-live="polite">Recording {d.formatTime(secs).replace(/\.\d$/, '')}</span>}
      </div>
      {state === 'denied' && <ErrorNote>The browser did not allow the microphone. Click the microphone icon in the address bar, allow it, then try again.</ErrorNote>}
    </div>
  );
}
