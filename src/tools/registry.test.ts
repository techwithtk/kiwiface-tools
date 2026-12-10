import { describe, it, expect } from 'vitest';
import { tools } from './index';
import { ops } from '../engines/text-transform/ops';
import { isIndexable } from './validate';

describe('registry', () => {
  it('has at least 50 developer tools', () => {
    expect(tools.filter((t) => t.category === 'developer').length).toBeGreaterThanOrEqual(50);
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
  it('every text-transform tool points to a real op', () => {
    for (const t of tools.filter((t) => t.engine === 'text-transform')) {
      expect(ops[String(t.params.op)], t.slug).toBeTypeOf('function');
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
