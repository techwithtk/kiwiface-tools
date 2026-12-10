import type { TextOp } from './types';

export function words(s: string): string[] {
  return s
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
}

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
const perLine = (fn: (line: string) => string): TextOp => (s) => s.split('\n').map(fn).join('\n');

export const caseOps: Record<string, TextOp> = {
  upper: (s) => s.toUpperCase(),
  lower: (s) => s.toLowerCase(),
  title: (s) => s.toLowerCase().replace(/(^|\s)(\S)/g, (_m, a: string, b: string) => a + b.toUpperCase()),
  sentence: (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase()),
  camel: perLine((l) => words(l).map((w, i) => (i ? cap(w) : w.toLowerCase())).join('')),
  pascal: perLine((l) => words(l).map(cap).join('')),
  snake: perLine((l) => words(l).map((w) => w.toLowerCase()).join('_')),
  kebab: perLine((l) => words(l).map((w) => w.toLowerCase()).join('-')),
  constant: perLine((l) => words(l).map((w) => w.toUpperCase()).join('_')),
  dot: perLine((l) => words(l).map((w) => w.toLowerCase()).join('.')),
};
