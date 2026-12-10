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
