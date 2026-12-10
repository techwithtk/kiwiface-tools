import { ENGINE_IDS } from '../engines/ids';
import type { ToolDef } from './types';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function wordCount(s: string): number {
  return s.split(/\s+/).filter(Boolean).length;
}

export function isIndexable(t: ToolDef): boolean {
  return wordCount(t.body) >= 100 && t.faq.length >= 2;
}

export function validateRegistry(list: ToolDef[]): void {
  const seen = new Set<string>();
  for (const t of list) {
    if (!SLUG.test(t.slug)) throw new Error(`Bad slug: ${t.slug}`);
    if (seen.has(t.slug)) throw new Error(`Duplicate tool slug: ${t.slug}`);
    seen.add(t.slug);
    if (!(ENGINE_IDS as readonly string[]).includes(t.engine)) {
      throw new Error(`Unknown engine "${t.engine}" in ${t.slug}`);
    }
  }
}
