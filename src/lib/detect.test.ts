import { describe, it, expect } from 'vitest';
import { fileExt, toolsForFile } from './detect';
import type { SearchEntry } from './search';

const t = (slug: string, accepts?: string[]): SearchEntry => ({ slug, title: slug, category: 'x', summary: '', keywords: [], accepts });

describe('detect', () => {
  it('reads extensions', () => {
    expect(fileExt('Data.JSON')).toBe('.json');
    expect(fileExt('noext')).toBe('');
  });
  it('matches by extension or mime prefix', () => {
    const list = [t('a', ['.json']), t('b', ['image/']), t('c')];
    expect(toolsForFile(list, { name: 'x.json', type: 'application/json' }).map((x) => x.slug)).toEqual(['a']);
    expect(toolsForFile(list, { name: 'p.png', type: 'image/png' }).map((x) => x.slug)).toEqual(['b']);
  });
  it('puts exact format matches first', () => {
    const list = [t('generic', ['image/']), t('png-to-jpg', ['.png', 'image/png'])];
    expect(toolsForFile(list, { name: 'p.png', type: 'image/png' }).map((x) => x.slug)).toEqual(['png-to-jpg', 'generic']);
  });
});
