import { useEffect, useRef, useState } from 'preact/hooks';
import type { Rotation } from 'mediabunny';
import type { EngineProps } from '../types';
import FilePicker from '../image/FilePicker';
import { saveBlob } from '../image/render';
import { zip } from '../pdf/files';
import { btn, btnPrimary, ErrorNote, input, Label } from '../../components/ui';
import {
  AUDIO_CONTAINERS, VIDEO_CONTAINERS, clampCrop, containerFromName, fitHeight, formatBytes, formatTime, frameTimes, outputName,
  parseTime, targetPlan, validateTrim, type AudioContainer, type QualityLevel, type VideoContainer,
} from './plan';
import type { Job, VideoInfo } from './run';

type Op = 'convert' | 'compress' | 'trim' | 'resize' | 'mute' | 'audio' | 'rotate' | 'flip' | 'crop' | 'gif' | 'frames' | 'thumbnail' | 'info' | 'slideshow';
interface Out { name: string; blob: Blob; url: string; time?: number }

const QUALITIES: { id: QualityLevel; label: string }[] = [
  { id: 'very-low', label: 'Smallest file' },
  { id: 'low', label: 'Small file' },
  { id: 'medium', label: 'Balanced' },
  { id: 'high', label: 'High quality' },
];
const HEIGHTS = [2160, 1440, 1080, 720, 480, 360, 240];
const supported = () => typeof window !== 'undefined' && 'VideoEncoder' in window && 'VideoDecoder' in window;

export default function VideoTool({ params }: EngineProps) {
  const op = params.op as Op;
  const [file, setFile] = useState<File | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [src, setSrc] = useState('');
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [err, setErr] = useState('');
  const [progress, setProgress] = useState<number | null>(null);
  const [outs, setOuts] = useState<Out[]>([]);
  const job = useRef<Job<unknown> | null>(null);
  const player = useRef<HTMLVideoElement>(null);

  const [to, setTo] = useState<string>(String(params.to ?? (op === 'audio' ? 'mp3' : 'mp4')));
  const [quality, setQuality] = useState<QualityLevel>((params.quality as QualityLevel) ?? 'low');
  const [height, setHeight] = useState(Number(params.height ?? (op === 'compress' ? 0 : 720)));
  const [targetMB, setTargetMB] = useState<number>(Number(params.targetMB ?? 0));
  const [start, setStart] = useState('0');
  const [end, setEnd] = useState('');
  const [rotate, setRotate] = useState<Rotation>(Number(params.rotate ?? 90) as Rotation);
  const [crop, setCrop] = useState({ left: 0, top: 0, width: 0, height: 0 });
  const [fps, setFps] = useState(10);
  const [gifWidth, setGifWidth] = useState(480);
  const [every, setEvery] = useState(1);
  const [imgType, setImgType] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [seconds, setSeconds] = useState(3);
  const [size, setSize] = useState('1280x720');

  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);
  useEffect(() => () => outs.forEach((o) => URL.revokeObjectURL(o.url)), [outs]);

  const reset = () => { job.current?.cancel(); setFile(null); setImages([]); setInfo(null); setOuts([]); setErr(''); setProgress(null); };

  async function take(files: File[]) {
    reset();
    if (op === 'slideshow') { setImages(files.filter((f) => f.type.startsWith('image/'))); return; }
    const f = files[0];
    setFile(f);
    setSrc(URL.createObjectURL(f));
    try {
      const { probe } = await import('./run');
      const i = await probe(f);
      setInfo(i);
      setEnd(formatTime(op === 'gif' ? Math.min(i.duration, 5) : i.duration));
      if (op === 'thumbnail') setStart(formatTime(Math.min(1, i.duration / 2)));
      if (i.video) setCrop({ left: 0, top: 0, width: i.video.width, height: i.video.height });
      if (i.video && op === 'resize') setHeight(HEIGHTS.find((h) => h < i.video!.height) ?? 0);
    } catch (e) {
      setErr(`Could not read ${f.name}. MP4, WebM, MOV and MKV files work best. (${(e as Error).message})`);
    }
  }

  const setOut = (list: Omit<Out, 'url'>[]) => setOuts(list.map((o) => ({ ...o, url: URL.createObjectURL(o.blob) })));

  async function run() {
    setErr(''); setOuts([]); setProgress(0);
    const r = await import('./run');
    try {
      if (op === 'slideshow') {
        const [w, h] = size.split('x').map(Number);
        const bitmaps = await Promise.all(images.map((f) => createImageBitmap(f)));
        const j = r.slideshow(bitmaps, { width: w, height: h, seconds }, setProgress);
        job.current = j;
        setOut([{ name: 'slideshow.mp4', blob: await j.promise }]);
        return;
      }
      if (!file || !info) return;
      const s = parseTime(start), e = parseTime(end);
      const needsRange = op === 'trim' || op === 'gif' || op === 'frames';
      if (needsRange) { const msg = validateTrim(s, e, info.duration); if (msg) throw new Error(msg); }
      const range = needsRange ? { start: s, end: Math.min(e, info.duration) } : undefined;

      if (op === 'gif') {
        const j = r.toGif(file, { ...range!, fps, width: gifWidth }, setProgress);
        job.current = j;
        setOut([{ name: outputName(file.name, 'gif'), blob: await j.promise }]);
      } else if (op === 'frames' || op === 'thumbnail') {
        const t = op === 'thumbnail' ? [parseTime(start)] : frameTimes(range!.start, range!.end, every);
        if (op === 'thumbnail' && (Number.isNaN(t[0]) || t[0] > info.duration)) throw new Error('Pick a time inside the video, like 0:05.');
        const ext = imgType.split('/')[1].replace('jpeg', 'jpg');
        const j = r.grabFrames(file, t, { type: imgType }, setProgress);
        job.current = j;
        const frames = await j.promise;
        if (!frames.length) throw new Error('No frames could be read at those times.');
        setOut(frames.map((f) => ({ name: outputName(file.name, ext, `-${formatTime(f.time).replace(/[:.]/g, '-')}`), blob: f.blob, time: f.time })));
      } else {
        const keep = containerFromName(file.name) ?? 'mp4';
        const target = (op === 'convert' || op === 'audio' ? to : op === 'compress' ? 'mp4' : keep) as VideoContainer | AudioContainer;
        const v = info.video;
        if (op === 'compress' && targetMB > 0) {
          if (file.size <= targetMB * 1e6) throw new Error(`This video is already ${formatBytes(file.size)}, under ${targetMB} MB. No need to compress it.`);
          let plan = targetPlan(targetMB, range ? range.end - range.start : info.duration, v?.height ?? 0);
          let blob: Blob | null = null;
          for (let round = 0; round < 3; round++) {
            const sz = v ? fitHeight(v.width, v.height, height || plan.height) : undefined;
            const jj = r.convert(file, { to: 'mp4', bitrate: { video: plan.video, audio: plan.audio }, ...(sz ? { width: sz.width, height: sz.height } : {}) }, setProgress);
            job.current = jj;
            blob = await jj.promise;
            if (blob.size <= targetMB * 1e6) break;
            const k = ((targetMB * 1e6) / blob.size) * 0.92;
            plan = { ...plan, video: Math.max(60_000, Math.floor(plan.video * k)), height: plan.height > 360 && k < 0.7 ? 360 : plan.height };
          }
          setOut([{ name: outputName(file.name, 'mp4', `-${targetMB}mb`), blob: blob! }]);
          if (blob!.size > targetMB * 1e6) setErr(`Got it down to ${formatBytes(blob!.size)}, still over ${targetMB} MB. Trim the video or choose a lower height and try again.`);
          return;
        }
        const size = op === 'resize' && v ? fitHeight(v.width, v.height, height) : op === 'compress' && v && height ? fitHeight(v.width, v.height, height) : undefined;
        const j = r.convert(file, {
          to: target,
          trim: op === 'trim' ? range : undefined,
          mute: op === 'mute',
          audioOnly: op === 'audio',
          quality: op === 'compress' ? quality : undefined,
          ...(size ? { width: size.width, height: size.height } : {}),
          rotate: op === 'rotate' ? rotate : undefined,
          flip: op === 'flip' || undefined,
          crop: op === 'crop' && v ? clampCrop(crop, v.width, v.height) : undefined,
        }, setProgress);
        job.current = j;
        const suffix = { compress: '-compressed', trim: '-trimmed', resize: `-${height}p`, mute: '-muted', rotate: '-rotated', flip: '-flipped', crop: '-cropped' }[op as string] ?? '';
        setOut([{ name: outputName(file.name, target, suffix), blob: await j.promise }]);
      }
    } catch (e) {
      const m = (e as Error).message;
      if (!/cancel/i.test(m)) setErr(m);
    } finally {
      setProgress(null);
      job.current = null;
    }
  }

  const useNow = (set: (s: string) => void) => () => { if (player.current) set(formatTime(player.current.currentTime)); };
  const busy = progress !== null;
  const v = info?.video;

  if (!supported()) return <ErrorNote>This browser cannot process video. Use a recent Chrome, Edge or Firefox on a computer or Android phone.</ErrorNote>;

  return (
    <div class="grid gap-4">
      {op === 'slideshow' ? (
        <FilePicker accept="image/*" multiple onFiles={take} label="Drop photos here or click to choose (in order)" />
      ) : !file && (
        <FilePicker accept="video/*,.mkv,.mov" onFiles={take} label="Drop a video here or click to choose" />
      )}
      {err && <ErrorNote>{err}</ErrorNote>}

      {op === 'slideshow' && images.length > 0 && (
        <div class="grid gap-3">
          <ul class="flex flex-wrap gap-2">{images.map((f, i) => <li key={i} class="text-xs rounded-md border border-zinc-200 dark:border-zinc-800 px-2 py-1">{i + 1}. {f.name}</li>)}</ul>
          <div class="flex flex-wrap gap-3 items-end">
            <label class="grid gap-1"><Label>Seconds per photo</Label><input type="number" min={1} max={30} class={input} value={seconds} onInput={(e) => setSeconds(Math.min(30, Math.max(1, Number((e.target as HTMLInputElement).value) || 1)))} /></label>
            <label class="grid gap-1"><Label>Video size</Label>
              <select class={input} value={size} onChange={(e) => setSize((e.target as HTMLSelectElement).value)}>
                <option value="1920x1080">1920×1080 (landscape HD)</option><option value="1280x720">1280×720 (landscape)</option>
                <option value="1080x1920">1080×1920 (Reels, Shorts, TikTok)</option><option value="1080x1080">1080×1080 (square)</option>
              </select></label>
          </div>
        </div>
      )}

      {file && (
        <div class="grid gap-4 md:grid-cols-[1fr_300px]">
          <div class="grid gap-2 content-start">
            <video ref={player} src={src} controls playsInline class="w-full max-h-96 rounded-lg bg-black" />
            {info && <p class="text-xs text-zinc-500">{file.name} · {formatTime(info.duration)} · {v ? `${v.width}×${v.height} · ` : ''}{formatBytes(file.size)}</p>}
          </div>
          <div class="grid gap-3 content-start">
            {op === 'info' && info && <InfoTable info={info} />}
            {op === 'convert' && (
              <label class="grid gap-1"><Label>Convert to</Label>
                <select class={input} value={to} onChange={(e) => setTo((e.target as HTMLSelectElement).value)}>
                  {VIDEO_CONTAINERS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select></label>
            )}
            {op === 'audio' && (
              <label class="grid gap-1"><Label>Save sound as</Label>
                <select class={input} value={to} onChange={(e) => setTo((e.target as HTMLSelectElement).value)}>
                  {AUDIO_CONTAINERS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select></label>
            )}
            {op === 'compress' && targetMB > 0 && (
              <label class="grid gap-1"><Label>Target size (MB)</Label>
                <input class={input} type="number" min={1} step={1} value={targetMB} onInput={(e) => setTargetMB(Math.max(1, Number((e.target as HTMLInputElement).value) || 1))} />
                <span class="text-xs text-zinc-500">Bitrate and height are chosen so the MP4 fits. Short clips look best.</span></label>
            )}
            {op === 'compress' && targetMB > 0 && <HeightSelect value={height} onChange={setHeight} max={v?.height} allowKeep />}
            {op === 'compress' && !targetMB && (<>
              <div class="grid gap-1"><Label>Size or quality</Label>
                <div class="grid grid-cols-2 gap-2">{QUALITIES.map((q) => <button key={q.id} type="button" class={quality === q.id ? btnPrimary : btn} onClick={() => setQuality(q.id)}>{q.label}</button>)}</div></div>
              <HeightSelect value={height} onChange={setHeight} max={v?.height} allowKeep />
            </>)}
            {op === 'resize' && <HeightSelect value={height} onChange={setHeight} max={v?.height} />}
            {(op === 'trim' || op === 'gif' || op === 'frames') && (
              <div class="grid grid-cols-2 gap-2">
                <label class="grid gap-1"><Label>Start</Label><input class={input} value={start} onInput={(e) => setStart((e.target as HTMLInputElement).value)} />
                  <button type="button" class={btn} onClick={useNow(setStart)}>Use current time</button></label>
                <label class="grid gap-1"><Label>End</Label><input class={input} value={end} onInput={(e) => setEnd((e.target as HTMLInputElement).value)} />
                  <button type="button" class={btn} onClick={useNow(setEnd)}>Use current time</button></label>
              </div>
            )}
            {op === 'thumbnail' && (
              <label class="grid gap-1"><Label>Time of the frame</Label><input class={input} value={start} onInput={(e) => setStart((e.target as HTMLInputElement).value)} />
                <button type="button" class={btn} onClick={useNow(setStart)}>Use the paused frame</button></label>
            )}
            {op === 'gif' && (
              <div class="grid grid-cols-2 gap-2">
                <label class="grid gap-1"><Label>Frames per second</Label>
                  <select class={input} value={fps} onChange={(e) => setFps(Number((e.target as HTMLSelectElement).value))}>{[5, 8, 10, 12, 15, 20].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
                <label class="grid gap-1"><Label>Width (px)</Label>
                  <select class={input} value={gifWidth} onChange={(e) => setGifWidth(Number((e.target as HTMLSelectElement).value))}>{[240, 320, 480, 640, 800].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
              </div>
            )}
            {op === 'frames' && (
              <label class="grid gap-1"><Label>One image every</Label>
                <select class={input} value={every} onChange={(e) => setEvery(Number((e.target as HTMLSelectElement).value))}>{[0.5, 1, 2, 5, 10, 30].map((n) => <option key={n} value={n}>{n} second{n === 1 ? '' : 's'}</option>)}</select></label>
            )}
            {(op === 'frames' || op === 'thumbnail') && (
              <label class="grid gap-1"><Label>Image format</Label>
                <select class={input} value={imgType} onChange={(e) => setImgType((e.target as HTMLSelectElement).value as typeof imgType)}>
                  <option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label>
            )}
            {op === 'rotate' && (
              <div class="grid gap-1"><Label>Rotate clockwise</Label>
                <div class="flex gap-2">{([90, 180, 270] as Rotation[]).map((d) => <button key={d} type="button" class={rotate === d ? btnPrimary : btn} onClick={() => setRotate(d)}>{d}°</button>)}</div></div>
            )}
            {op === 'crop' && v && (
              <div class="grid grid-cols-2 gap-2">
                {(['left', 'top', 'width', 'height'] as const).map((k) => (
                  <label key={k} class="grid gap-1"><Label>{k[0].toUpperCase() + k.slice(1)} (px)</Label>
                    <input type="number" class={input} value={crop[k]} onInput={(e) => setCrop({ ...crop, [k]: Math.max(0, Number((e.target as HTMLInputElement).value) || 0) })} /></label>
                ))}
              </div>
            )}
            {op !== 'info' && info && !(op === 'resize' && !height) && (
              busy
                ? <button type="button" class={btn} onClick={() => job.current?.cancel()}>Cancel</button>
                : <button type="button" class={btnPrimary} onClick={run}>{String(params.action ?? 'Convert')}</button>
            )}
            <button type="button" class={btn} onClick={reset}>Choose another video</button>
          </div>
        </div>
      )}

      {op === 'slideshow' && images.length > 0 && (
        busy
          ? <button type="button" class={btn} onClick={() => job.current?.cancel()}>Cancel</button>
          : <button type="button" class={btnPrimary} onClick={run}>{String(params.action ?? 'Make video')}</button>
      )}

      {busy && (
        <div class="grid gap-1" aria-live="polite">
          <div class="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden"><div class="h-full bg-kiwi-500 transition-[width]" style={{ width: `${Math.round((progress ?? 0) * 100)}%` }} /></div>
          <p class="text-sm text-zinc-500">Working on your device: {Math.round((progress ?? 0) * 100)}%. Keep this tab open.</p>
        </div>
      )}

      {outs.length > 0 && <Results outs={outs} before={file?.size} zipName={file ? outputName(file.name, 'zip', '-frames') : 'frames.zip'} />}
    </div>
  );
}

function HeightSelect({ value, onChange, max, allowKeep }: { value: number; onChange: (n: number) => void; max?: number; allowKeep?: boolean }) {
  const opts = HEIGHTS.filter((h) => !max || h < max);
  return (
    <label class="grid gap-1"><Label>Resolution</Label>
      <select class={input} value={value} onChange={(e) => onChange(Number((e.target as HTMLSelectElement).value))}>
        {allowKeep && <option value={0}>Keep {max ? `${max}p` : 'original'}</option>}
        {opts.map((h) => <option key={h} value={h}>{h}p{h === 1080 ? ' (Full HD)' : h === 720 ? ' (HD)' : h === 2160 ? ' (4K)' : ''}</option>)}
      </select>
      {!allowKeep && max && opts.length === 0 && <span class="text-xs text-zinc-500">This video is already 240p or smaller, so there is nothing to shrink.</span>}
    </label>
  );
}

function InfoTable({ info }: { info: VideoInfo }) {
  const kbps = (b: number) => (b ? `${Math.round(b / 1000).toLocaleString()} kbps` : 'unknown');
  const rows: [string, string][] = [
    ['Container', info.container],
    ['Duration', formatTime(info.duration)],
    ['File size', formatBytes(info.size)],
    ...(info.video ? [
      ['Video codec', info.video.codec.toUpperCase()],
      ['Resolution', `${info.video.width}×${info.video.height}`],
      ['Frame rate', `${info.video.fps.toFixed(2).replace(/\.00$/, '')} fps`],
      ['Video bitrate', kbps(info.video.bitrate)],
      ['Rotation', `${info.video.rotation}°`],
    ] as [string, string][] : [['Video', 'none']] as [string, string][]),
    ...(info.audio ? [
      ['Audio codec', info.audio.codec.toUpperCase()],
      ['Sample rate', `${info.audio.sampleRate.toLocaleString()} Hz`],
      ['Channels', info.audio.channels === 1 ? 'Mono' : info.audio.channels === 2 ? 'Stereo' : String(info.audio.channels)],
      ['Audio bitrate', kbps(info.audio.bitrate)],
    ] as [string, string][] : [['Audio', 'none']] as [string, string][]),
  ];
  return (
    <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      {rows.flatMap(([k, val]) => [<dt key={`k-${k}`} class="text-zinc-500">{k}</dt>, <dd key={`v-${k}`} class="font-medium">{val}</dd>])}
    </dl>
  );
}

function Results({ outs, before, zipName }: { outs: Out[]; before?: number; zipName: string }) {
  const one = outs.length === 1 ? outs[0] : null;
  const total = outs.reduce((n, o) => n + o.blob.size, 0);
  const kind = one?.blob.type.split('/')[0];
  return (
    <section class="grid gap-3 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="font-medium">Done: {one ? one.name : `${outs.length} images`} · {formatBytes(total)}
          {one && before && kind !== 'image' ? <span class="text-sm text-zinc-600 dark:text-zinc-400"> (was {formatBytes(before)}{total < before ? `, ${Math.round((1 - total / before) * 100)}% smaller` : ''})</span> : null}</p>
        {one
          ? <button type="button" class={btnPrimary} onClick={() => saveBlob(one.blob, one.name)}>Download</button>
          : <button type="button" class={btnPrimary} onClick={async () => {
              const files = await Promise.all(outs.map(async (o) => ({ name: o.name, type: o.blob.type, bytes: new Uint8Array(await o.blob.arrayBuffer()) })));
              saveBlob(new Blob([zip(files)], { type: 'application/zip' }), zipName);
            }}>Download all (.zip)</button>}
      </div>
      {one && kind === 'video' && <video src={one.url} controls playsInline class="w-full max-h-80 rounded-lg bg-black" />}
      {one && kind === 'audio' && <audio src={one.url} controls class="w-full" />}
      {one && kind === 'image' && <img src={one.url} alt="Result" class="max-h-80 max-w-full rounded-lg" />}
      {!one && (
        <ul class="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-80 overflow-auto">
          {outs.map((o) => <li key={o.url}><button type="button" class="block w-full cursor-pointer" onClick={() => saveBlob(o.blob, o.name)} title={`Download ${o.name}`}>
            <img src={o.url} alt={`Frame at ${formatTime(o.time ?? 0)}`} class="w-full rounded" /><span class="text-xs text-zinc-500">{formatTime(o.time ?? 0)}</span></button></li>)}
        </ul>
      )}
    </section>
  );
}
