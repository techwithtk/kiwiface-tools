// Draws the 1200x630 share images shown when a KiwiFace link is posted on
// X, WhatsApp, Facebook and so on: one per tool, one per category, one default.
// Images are cached in .cache/og by content hash, so rebuilds are quick.
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync, copyFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist'), cache = join(root, '.cache/og'), out = join(dist, 'og');
const fonts = ['800', '500'].map((w) => join(root, `scripts/fonts/BricolageGrotesque-${w}.ttf`));
const VERSION = 'v2';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Greedy word wrap using an average glyph width. */
function wrap(text, size, width, maxLines, ratio) {
  const per = Math.floor(width / (size * ratio));
  const lines = [];
  let line = '';
  for (const w of text.split(/\s+/)) {
    if ((line + ' ' + w).trim().length > per && line) { lines.push(line); line = w; } else line = (line + ' ' + w).trim();
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…'; }
  return lines;
}

function kiwi(cx, cy, r) {
  const s = r / 100;
  const seeds = Array.from({ length: 34 }, (_, i) => {
    const ring = i % 2, a = (i / 34) * Math.PI * 2 + ring * 0.09, rr = ring ? 58 : 46;
    const x = cx + Math.cos(a) * rr * s, y = cy + Math.sin(a) * rr * s;
    return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(4.2 * s).toFixed(1)}" ry="${(2.1 * s).toFixed(1)}" fill="#231a10" transform="rotate(${((a * 180) / Math.PI).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }).join('');
  const rays = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return `<line x1="${cx + Math.cos(a) * 30 * s}" y1="${cy + Math.sin(a) * 30 * s}" x2="${cx + Math.cos(a) * 84 * s}" y2="${cy + Math.sin(a) * 84 * s}"/>`;
  }).join('');
  return `<defs><radialGradient id="fl" cx="50%" cy="50%" r="50%"><stop offset="0.22" stop-color="#f7fee7"/><stop offset="0.45" stop-color="#bef264"/><stop offset="0.9" stop-color="#4ade80"/><stop offset="1" stop-color="#22c55e"/></radialGradient></defs>
  <circle cx="${cx}" cy="${cy}" r="${98 * s}" fill="#7a5a36"/><circle cx="${cx}" cy="${cy}" r="${91 * s}" fill="#86efac"/><circle cx="${cx}" cy="${cy}" r="${88 * s}" fill="url(#fl)"/>
  <g stroke="#f0fdf4" stroke-opacity="0.55" stroke-width="${1.2 * s}">${rays}</g>${seeds}<ellipse cx="${cx}" cy="${cy}" rx="${24 * s}" ry="${20 * s}" fill="#fff"/>`;
}

function card({ chip, bg, fg, title, sub, foot }) {
  let size = 92, lines = wrap(title, size, 780, 2, 0.56);
  if (lines.length > 1 || title.length > 16) { size = 76; lines = wrap(title, size, 780, 2, 0.56); }
  if (lines.length > 2 || lines.some((l) => l.endsWith('…'))) { size = 62; lines = wrap(title, size, 780, 3, 0.56); }
  const top = 210, lh = size * 1.02;
  const subY = top + lh * (lines.length - 1) + 64;
  const subLines = wrap(sub, 30, 640, 2, 0.5);
  const chipW = 40 + chip.length * 14.2, footW = 56 + foot.length * 11.6;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#ffffff"/>
  <rect x="0" y="0" width="1200" height="14" fill="#22c55e"/>
  <g opacity="0.95">${kiwi(1050, 315, 300)}</g>
  <g font-family="Bricolage Grotesque">
    <rect x="72" y="80" rx="22" width="${chipW}" height="44" fill="${bg}"/>
    <text x="${72 + 20}" y="110" font-size="24" font-weight="800" fill="${fg}">${esc(chip)}</text>
    ${lines.map((l, i) => `<text x="72" y="${top + i * lh}" font-size="${size}" font-weight="800" fill="#111827" letter-spacing="-1.5">${esc(l)}</text>`).join('')}
    ${subLines.map((l, i) => `<text x="72" y="${subY + i * 40}" font-size="30" font-weight="500" fill="#4b5563">${esc(l)}</text>`).join('')}
    <rect x="72" y="520" rx="30" width="${footW}" height="60" fill="#16a34a"/>
    <text x="${72 + footW / 2}" y="559" text-anchor="middle" font-size="26" font-weight="800" fill="#ffffff">${esc(foot)}</text>
  </g>
</svg>`;
}

async function render(svg, file) {
  const hash = createHash('sha1').update(VERSION + svg).digest('hex').slice(0, 16);
  const hit = join(cache, hash + '.jpg');
  if (!existsSync(hit)) {
    const png = new Resvg(svg, { font: { fontFiles: fonts, loadSystemFonts: false, defaultFontFamily: 'Bricolage Grotesque' } }).render().asPng();
    writeFileSync(hit, await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toBuffer());
  }
  copyFileSync(hit, file);
}

const dataFile = join(dist, 'og-data.json');
const data = JSON.parse(readFileSync(dataFile, 'utf8'));
mkdirSync(cache, { recursive: true });
mkdirSync(join(out, 'c'), { recursive: true });
const FOOT = 'kiwiface.com  ·  free  ·  no upload';
let n = 0;
for (const t of data.tools) { await render(card({ chip: t.cat.name, bg: t.cat.bg, fg: t.cat.fg, title: t.title, sub: t.summary, foot: FOOT }), join(out, `${t.slug}.jpg`)); n++; }
for (const c of data.categories) { await render(card({ chip: `${c.count} free tools`, bg: c.bg, fg: c.fg, title: `${c.name} tools`, sub: c.description, foot: FOOT }), join(out, 'c', `${c.id}.jpg`)); n++; }
await render(card({ chip: `${data.total.toLocaleString('en')} free tools`, bg: '#dcfce7', fg: '#166534', title: 'Every tool you need, free', sub: 'PDF, images, video, audio, AI and more. Everything runs in your browser, so your files never leave your device.', foot: FOOT }), join(out, 'default.jpg'));
rmSync(dataFile);
console.log(`og: ${n + 1} share images`);
