/** Browser side of the audio engine: decode any file, run Web Audio filters, encode. */
import { encodeWav, frames, type Pcm } from './dsp';

export type Format = 'mp3' | 'wav' | 'm4a' | 'm4r' | 'ogg' | 'webm' | 'flac';
export const MIME: Record<Format, string> = {
  mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', m4r: 'audio/mp4', ogg: 'audio/ogg', webm: 'audio/webm', flac: 'audio/flac',
};
export type Quality = 'low' | 'medium' | 'high';

const DECODE_ERR = 'This file could not be read as audio. Try MP3, WAV, M4A, AAC, OGG, Opus, FLAC or a video with sound.';

/** Decode with Mediabunny (keeps the original sample rate, reads browser recordings),
 *  falling back to the Web Audio decoder for anything it cannot open. */
export async function decode(file: Blob): Promise<Pcm> {
  let rate = 0;
  try {
    const mb = await import('mediabunny');
    const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
    const track = await input.getPrimaryAudioTrack();
    if (!track) throw new Error('This file has no sound track.');
    rate = track.sampleRate;
    if (await track.canDecode()) {
      const chs = track.numberOfChannels, parts: Float32Array[][] = Array.from({ length: chs }, () => []);
      let first = -1;
      for await (const { buffer, timestamp } of new mb.AudioBufferSink(track).buffers()) {
        if (first < 0) first = timestamp;
        for (let c = 0; c < chs; c++) parts[c].push(buffer.getChannelData(Math.min(c, buffer.numberOfChannels - 1)).slice());
        rate = buffer.sampleRate;
      }
      const len = parts[0].reduce((t, x) => t + x.length, 0);
      if (len > 0) {
        const ch = parts.map((list) => { const o = new Float32Array(len); let at = 0; for (const x of list) { o.set(x, at); at += x.length; } return o; });
        return { rate, ch };
      }
    }
  } catch (e) { if (e instanceof Error && e.message.startsWith('This file has no sound')) throw e; }
  const ctx = new OfflineAudioContext(1, 1, rate || 48000);
  let buf: AudioBuffer;
  try { buf = await ctx.decodeAudioData(await file.arrayBuffer()); }
  catch { throw new Error(DECODE_ERR); }
  return { rate: buf.sampleRate, ch: Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i).slice()) };
}

function toBuffer(p: Pcm): AudioBuffer {
  const b = new AudioBuffer({ length: Math.max(1, frames(p)), numberOfChannels: p.ch.length, sampleRate: p.rate });
  p.ch.forEach((c, i) => b.copyToChannel(c as Float32Array<ArrayBuffer>, i));
  return b;
}

/** Run the audio through a Web Audio graph offline and return the result. */
async function render(p: Pcm, opts: { rate?: number; length?: number; chain?: (ctx: OfflineAudioContext, src: AudioBufferSourceNode) => AudioNode }): Promise<Pcm> {
  const rate = opts.rate ?? p.rate;
  const len = opts.length ?? Math.ceil((frames(p) * rate) / p.rate);
  const ctx = new OfflineAudioContext(p.ch.length, Math.max(1, len), rate);
  const src = ctx.createBufferSource();
  src.buffer = toBuffer(p);
  (opts.chain ? opts.chain(ctx, src) : src).connect(ctx.destination);
  src.start();
  const out = await ctx.startRendering();
  return { rate, ch: Array.from({ length: out.numberOfChannels }, (_, i) => out.getChannelData(i).slice()) };
}

export const resample = (p: Pcm, rate: number) => render(p, { rate });

/** Faster or slower playback. Like a record player, pitch moves with speed. */
export const speed = (p: Pcm, rate: number) =>
  render(p, { length: Math.ceil(frames(p) / rate), chain: (_c, s) => { s.playbackRate.value = rate; return s; } });

export const bass = (p: Pcm, db: number) => render(p, {
  chain: (c, s) => { const f = c.createBiquadFilter(); f.type = 'lowshelf'; f.frequency.value = 150; f.gain.value = db; s.connect(f); return f; },
});

export const treble = (p: Pcm, db: number) => render(p, {
  chain: (c, s) => { const f = c.createBiquadFilter(); f.type = 'highshelf'; f.frequency.value = 4000; f.gain.value = db; s.connect(f); return f; },
});

/** Notch out mains hum at 50 or 60 Hz and its first harmonics, plus rumble below 40 Hz. */
export const hum = (p: Pcm, base: 50 | 60) => render(p, {
  chain: (c, s) => {
    let node: AudioNode = s;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 40; node.connect(hp); node = hp;
    for (let k = 1; k <= 4; k++) { const n = c.createBiquadFilter(); n.type = 'notch'; n.frequency.value = base * k; n.Q.value = 30; node.connect(n); node = n; }
    return node;
  },
});

/** Room reverb from a synthetic decaying-noise impulse response. */
export const reverb = (p: Pcm, seconds = 2.5, mix = 0.35) => render(p, {
  length: frames(p) + Math.ceil(seconds * p.rate),
  chain: (c, s) => {
    const n = Math.ceil(seconds * c.sampleRate), ir = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    const conv = c.createConvolver(); conv.buffer = ir;
    const wet = c.createGain(); wet.gain.value = mix;
    const dry = c.createGain(); dry.gain.value = 1 - mix * 0.5;
    const out = c.createGain();
    s.connect(dry).connect(out); s.connect(conv).connect(wet).connect(out);
    return out;
  },
});

let mp3Ready: Promise<void> | null = null;

export async function encode(p: Pcm, fmt: Format, quality: Quality = 'high'): Promise<Blob> {
  if (fmt === 'wav') return new Blob([encodeWav(p)], { type: MIME.wav });
  const mb = await import('mediabunny');
  const codec = fmt === 'mp3' ? 'mp3' : fmt === 'm4a' || fmt === 'm4r' ? 'aac' : fmt === 'flac' ? 'flac' : 'opus';
  if (codec === 'mp3' && !(await mb.canEncodeAudio('mp3'))) {
    mp3Ready ??= import('@mediabunny/mp3-encoder').then((m) => m.registerMp3Encoder());
    await mp3Ready;
  }
  if (!(await mb.canEncodeAudio(codec))) throw new Error(`This browser cannot create ${fmt.toUpperCase()} files. Choose WAV or MP3, or try Chrome or Edge.`);
  const format = fmt === 'mp3' ? new mb.Mp3OutputFormat() : fmt === 'm4a' || fmt === 'm4r' ? new mb.Mp4OutputFormat() : fmt === 'ogg' ? new mb.OggOutputFormat() : fmt === 'flac' ? new mb.FlacOutputFormat() : new mb.WebMOutputFormat();
  const output = new mb.Output({ format, target: new mb.BufferTarget() });
  const q = quality === 'low' ? mb.QUALITY_LOW : quality === 'medium' ? mb.QUALITY_MEDIUM : mb.QUALITY_HIGH;
  const rate = codec === 'opus' ? 48000 : codec === 'aac' && ![44100, 48000].includes(p.rate) ? 48000 : codec === 'mp3' && p.rate > 48000 ? 48000 : undefined;
  const src = new mb.AudioBufferSource({ codec, quality: q, ...(rate ? { transform: { sampleRate: rate } } : {}) } as ConstructorParameters<typeof mb.AudioBufferSource>[0]);
  output.addAudioTrack(src);
  await output.start();
  // Feed in 10-second blocks so long files do not make one giant buffer.
  const block = p.rate * 10;
  for (let a = 0; a < frames(p); a += block) await src.add(toBuffer({ rate: p.rate, ch: p.ch.map((c) => c.subarray(a, a + block)) }));
  await output.finalize();
  return new Blob([output.target.buffer!], { type: MIME[fmt] });
}

/** Read basic facts about a file without decoding all of it. */
export async function probe(file: File): Promise<Record<string, string>> {
  const mb = await import('mediabunny');
  const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
  const out: Record<string, string> = { File: file.name };
  try {
    out.Container = (await input.getFormat()).name;
    const dur = await input.computeDuration();
    out.Duration = `${Math.floor(dur / 60)}:${String(Math.floor(dur % 60)).padStart(2, '0')}`;
    const t = await input.getPrimaryAudioTrack();
    if (t) {
      out.Codec = String(await t.getCodec() ?? 'unknown');
      out['Sample rate'] = `${t.sampleRate.toLocaleString()} Hz`;
      out.Channels = t.numberOfChannels === 1 ? 'Mono (1)' : t.numberOfChannels === 2 ? 'Stereo (2)' : String(t.numberOfChannels);
      const stats = await t.computePacketStats(200).catch(() => null);
      if (stats?.averageBitrate) out.Bitrate = `${Math.round(stats.averageBitrate / 1000)} kbps`;
    }
    const tags = await input.getMetadataTags().catch(() => null);
    if (tags?.title) out.Title = tags.title;
    if (tags?.artist) out.Artist = String(tags.artist);
    if (tags?.album) out.Album = tags.album;
  } catch { /* fall back to what decodeAudioData can tell us */ }
  out.Size = `${(file.size / 1048576).toFixed(2)} MB`;
  return out;
}

/** Keep only a band of frequencies, like a phone line or an old radio. */
export const bandpass = (p: Pcm, lo: number, hi: number) => render(p, {
  chain: (c, s) => {
    const h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = lo; h.Q.value = 0.9;
    const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = hi; l.Q.value = 0.9;
    s.connect(h).connect(l); return l;
  },
});

export async function voice(p: Pcm, v: import('./voices').Voice): Promise<Pcm> {
  const d = await import('./dsp');
  switch (v) {
    case 'chipmunk': return d.pitchShift(p, 1.75);
    case 'kid': return treble(d.pitchShift(p, 1.3), 3);
    case 'deep': return bass(d.pitchShift(p, 0.75), 4);
    case 'giant': return reverb(await bass(d.pitchShift(p, 0.6), 6), 1.5, 0.25);
    case 'robot': return d.ringMod(d.pitchShift(p, 0.95), 48, 0.9);
    case 'alien': return d.ringMod(d.pitchShift(p, 1.25), 320, 0.5);
    case 'monster': return d.drive(await bass(d.pitchShift(p, 0.55), 6), 3);
    case 'telephone': return d.drive(await bandpass(p, 350, 3200), 2);
    case 'radio': return d.drive(await bandpass(p, 500, 4500), 3);
    case 'cave': return reverb(d.echo(p, 0.25, 0.35, 3), 3, 0.4);
  }
}
