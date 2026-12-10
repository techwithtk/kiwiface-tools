import type { ToolDef } from './types';

export const developerTools: ToolDef[] = [
  {
    slug: 'json-formatter', title: 'JSON Formatter', category: 'developer', engine: 'text-transform',
    params: { op: 'json-format', opts: { indent: 2 }, outputExt: '.json' },
    summary: 'Format and pretty-print JSON with clean indentation.', keywords: ['json'], accepts: ['.json'],
    body: 'Seed.', faq: [],
  },
  {
    slug: 'uuid-v4-generator', title: 'UUID v4 Generator', category: 'developer', engine: 'generator',
    params: { kind: 'uuid-v4' }, summary: 'Generate random UUID v4 identifiers.', keywords: ['uuid'],
    body: 'Seed.', faq: [],
  },
];
