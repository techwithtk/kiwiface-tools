import { describe, it, expect } from 'vitest';
import { searchTools, type SearchEntry } from './search';

const e = (slug: string, title: string, keywords: string[] = []): SearchEntry => ({ slug, title, category: 'developer', summary: '', keywords });
const list = [e('json-formatter', 'JSON Formatter', ['pretty']), e('json-to-yaml', 'JSON to YAML'), e('sha256-hash-generator', 'SHA-256 Hash Generator', ['checksum']), e('xml-to-json', 'XML to JSON')];

describe('searchTools', () => {
  it('ranks title prefix above title contains', () => {
    const r = searchTools(list, 'json').map((x) => x.slug);
    expect(r.at(-1)).toBe('xml-to-json');
    expect(r.slice(0, 2).sort()).toEqual(['json-formatter', 'json-to-yaml']);
  });
  it('matches keywords and requires every token', () => {
    expect(searchTools(list, 'checksum').map((x) => x.slug)).toEqual(['sha256-hash-generator']);
    expect(searchTools(list, 'json yaml').map((x) => x.slug)).toEqual(['json-to-yaml']);
  });
  it('returns nothing for empty query', () => {
    expect(searchTools(list, '  ')).toEqual([]);
  });
});
