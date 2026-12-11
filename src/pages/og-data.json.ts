// Build-time input for scripts/og.mjs, which draws one share image per tool.
// The script deletes this file from dist after use.
import type { APIRoute } from 'astro';
import { tools, toolsIn } from '../tools';
import { CATEGORIES } from '../tools/categories';
import { TINTS } from '../components/icons';

export const GET: APIRoute = () => {
  const cats = Object.fromEntries(CATEGORIES.map((c) => [c.id, { name: c.name, ...TINTS[c.id] }]));
  const data = {
    total: tools.length,
    categories: CATEGORIES.map((c) => ({ id: c.id, name: c.name, description: c.description, count: toolsIn(c.id).length, ...TINTS[c.id] })),
    tools: tools.map((t) => ({ slug: t.slug, title: t.title, summary: t.summary, cat: cats[t.category] })),
  };
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
};
