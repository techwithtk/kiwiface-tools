import type { APIRoute } from 'astro';
import { tools, toolsIn } from '../tools';
import { CATEGORIES } from '../tools/categories';
import { isIndexable } from '../tools/validate';

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', '/about/', '/privacy/',
    ...CATEGORIES.filter((c) => toolsIn(c.id).length).map((c) => `/${c.id}/`),
    ...tools.filter(isIndexable).map((t) => `/tools/${t.slug}/`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
