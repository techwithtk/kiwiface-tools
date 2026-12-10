import { readFileSync, existsSync } from 'node:fs';

const index = JSON.parse(readFileSync('dist/search-index.json', 'utf8'));
const problems = [];
for (const t of index) {
  const file = `dist/tools/${t.slug}/index.html`;
  if (!existsSync(file)) { problems.push(`missing ${file}`); continue; }
  if (!readFileSync(file, 'utf8').includes(`data-tool-root="${t.slug}"`)) problems.push(`no tool root in ${file}`);
}
for (const f of ['dist/index.html', 'dist/sitemap.xml', 'dist/robots.txt', 'dist/sw.js', 'dist/404.html']) {
  if (!existsSync(f)) problems.push(`missing ${f}`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Smoke OK: ${index.length} tool pages`);
