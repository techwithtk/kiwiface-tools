import { describe, it, expect } from 'vitest';
import { tools } from './index';
import { ops } from '../engines/text-transform/ops';
import { isIndexable } from './validate';
import { ALL_CALCS as CALCS } from '../engines/calc/all';
import { quantity, unitOf } from '../engines/unit/units';

describe('registry', () => {
  it('has at least 125 developer tools', () => {
    expect(tools.filter((t) => t.category === 'developer').length).toBeGreaterThanOrEqual(125);
  });
  it('has at least 40 image tools', () => {
    expect(tools.filter((t) => t.category === 'image').length).toBeGreaterThanOrEqual(40);
  });
  it('has at least 25 PDF tools', () => {
    expect(tools.filter((t) => t.category === 'pdf').length).toBeGreaterThanOrEqual(25);
  });
  it('every PDF page-op tool uses a known op', () => {
    const known = ['merge', 'split', 'extract', 'delete', 'organize', 'reverse', 'rotate', 'numbers', 'watermark', 'metadata', 'strip-metadata', 'images', 'blank', 'flatten', 'crop', 'resize', 'info'];
    for (const t of tools.filter((t) => t.engine === 'pdf')) expect(known, t.slug).toContain(t.params.op);
  });
  it('has at least 150 converters and 30 calculators', () => {
    expect(tools.filter((t) => t.category === 'converter').length).toBeGreaterThanOrEqual(400);
    expect(tools.filter((t) => t.category === 'calculator').length).toBeGreaterThanOrEqual(95);
  });
  it('has at least 50 text tools and 150 colour tools', () => {
    expect(tools.filter((t) => t.category === 'text').length).toBeGreaterThanOrEqual(50);
    expect(tools.filter((t) => t.category === 'color').length).toBeGreaterThanOrEqual(150);
    expect(tools.filter((t) => t.category === 'qr').length).toBeGreaterThanOrEqual(35);
    expect(tools.filter((t) => t.category === 'random').length).toBeGreaterThanOrEqual(15);
  });
  it('every calculator and converter points to real data', () => {
    for (const t of tools.filter((t) => t.engine === 'calc')) expect(CALCS[String(t.params.calc)], t.slug).toBeDefined();
    for (const t of tools.filter((t) => t.engine === 'unit')) {
      const q = quantity(String(t.params.quantity));
      expect(q && unitOf(q, String(t.params.from)) && unitOf(q, String(t.params.to)), t.slug).toBeTruthy();
    }
  });
  it('has video and AI tools with known ops', () => {
    const vid = tools.filter((t) => t.category === 'video');
    expect(vid.length).toBeGreaterThanOrEqual(20);
    const ops = ['convert', 'compress', 'trim', 'resize', 'mute', 'audio', 'rotate', 'flip', 'crop', 'gif', 'frames', 'thumbnail', 'info', 'slideshow'];
    for (const t of vid) expect(ops, t.slug).toContain(t.params.op);
    for (const t of tools.filter((t) => t.engine === 'ai-image')) expect(['txt2img', 'remove-bg', 'upscale', 'depth'], t.slug).toContain(t.params.task);
  });
  it('has photo tools with known ops and options', async () => {
    const { PHOTO_SPECS } = await import('../engines/photo/layout');
    const photo = tools.filter((t) => t.engine === 'photo');
    expect(photo.length).toBeGreaterThanOrEqual(18);
    for (const t of photo) {
      expect(['bg', 'faces', 'fx', 'caption', 'enhance'], t.slug).toContain(t.params.op);
      if (t.params.op === 'bg') expect(['color', 'blur', 'white', 'image', 'passport', 'avatar'], t.slug).toContain(t.params.mode);
      if (t.params.op === 'fx') expect(['cartoon', 'sketch', 'pixel', 'ascii', 'popart'], t.slug).toContain(t.params.style);
      if (t.params.spec) expect(PHOTO_SPECS.map((p) => p.id), t.slug).toContain(t.params.spec);
    }
    const { VOICES } = await import('../engines/audio/voices');
    for (const t of tools.filter((t) => t.params.op === 'voice')) expect(VOICES.map((v) => v[0]) as string[], t.slug).toContain(t.params.kind);
  });
  it('has creator tools with known ops and options', async () => {
    const { PLATFORMS } = await import('../engines/creator/plan');
    const { STYLES } = await import('../engines/creator/Ui');
    const cr = tools.filter((t) => t.category === 'creator' && t.engine === 'creator');
    expect(cr.length).toBeGreaterThanOrEqual(28);
    for (const t of cr) {
      expect(t.engine, t.slug).toBe('creator');
      expect(['meme', 'thumbnail', 'reels', 'textvideo', 'autocaption', 'gif', 'hashtag'], t.slug).toContain(t.params.op);
      if (t.params.platform) expect(Object.keys(PLATFORMS), t.slug).toContain(t.params.platform);
      if (t.params.style && t.params.op !== 'meme') expect(Object.keys(STYLES), t.slug).toContain(t.params.style);
      if (t.params.ratio) expect(['9:16', '1:1', '4:5', '16:9'], t.slug).toContain(t.params.ratio);
    }
  });
  it('has audio tools with known ops', () => {
    const aud = tools.filter((t) => t.category === 'audio');
    expect(aud.length).toBeGreaterThanOrEqual(40);
    const ops = ['convert', 'trim', 'volume', 'normalize', 'speed', 'reverse', 'fade', 'channels', 'samplerate', 'join', 'silence', 'bass', 'treble', 'vocals', '8d', 'echo', 'reverb', 'hum', 'loop', 'split', 'info', 'waveform', 'record', 'tone', 'noise', 'voice'];
    for (const t of aud) expect(ops, t.slug).toContain(t.params.op);
  });
  it('has OCR tools for every language', async () => {
    const { OCR_LANGS } = await import('../engines/ocr/langs');
    const ocr = tools.filter((t) => t.category === 'ocr');
    expect(ocr.length).toBeGreaterThanOrEqual(40);
    for (const t of ocr) expect(OCR_LANGS.map((l) => l.code), t.slug).toContain(t.params.lang);
  });
  it('has speech tools with valid tasks and voices', async () => {
    const { STT_LANGS, VOICES } = await import('../engines/speech/Ui');
    const sp = tools.filter((t) => t.category === 'speech');
    expect(sp.length).toBeGreaterThanOrEqual(25);
    for (const t of sp) {
      expect(['stt', 'tts'], t.slug).toContain(t.params.task);
      if (t.params.lang) expect(STT_LANGS.map(([c]) => c), t.slug).toContain(t.params.lang);
      if (t.params.voice) expect(VOICES.map(([v]) => v), t.slug).toContain(t.params.voice);
    }
  });
  it('every text-transform tool points to a real op', () => {
    for (const t of tools.filter((t) => t.engine === 'text-transform')) {
      expect(ops[String(t.params.op)], t.slug).toBeTypeOf('function');
    }
  });
  it('has studio tools with known ops and effects', async () => {
    const { LOOKS } = await import('../engines/studio/looks');
    const st = tools.filter((t) => t.engine === 'studio');
    expect(st.length).toBeGreaterThanOrEqual(55);
    const fx = [...Object.keys(LOOKS), 'duotone', 'glitch', 'vhs', 'splash', 'halftone', 'posterize', 'solarize', 'rgbsplit', 'glow', 'vignette', 'grain', 'overlay', 'infrared', 'thermal'];
    const modes: Record<string, string[]> = { frame: ['border', 'gallery', 'polaroid', 'round', 'circle', 'shadow', 'fit'], text: ['text', 'watermark', 'logo', 'date', 'caption'], collage: ['grid', 'vertical', 'horizontal', 'beforeafter'], split: ['grid', 'carousel', 'free'], quote: ['quote', 'text', 'wallpaper', 'carousel'] };
    for (const t of st) {
      if (t.params.op === 'look') expect(fx, t.slug).toContain(t.params.fx);
      else expect(modes[String(t.params.op)], t.slug).toContain(t.params.mode);
    }
  });
  it('every tool meets the SEO bar', () => {
    const failing = tools.filter((t) => !isIndexable(t)).map((t) => t.slug);
    expect(failing).toEqual([]);
  });
  it('summaries are short', () => {
    for (const t of tools) expect(t.summary.length, t.slug).toBeLessThanOrEqual(160);
  });
  it('every placeholder works with its own op', async () => {
    for (const t of tools.filter((t) => t.engine === 'text-transform')) {
      const op = ops[String(t.params.op)];
      await expect(Promise.resolve().then(() => op(String(t.params.placeholder ?? 'x'), (t.params.opts as Record<string, unknown>) ?? {})), t.slug).resolves.toBeTypeOf('string');
    }
  });
});
