/** Extra developer utilities: SQL inserts, lookups, web config generators, code from JSON/curl, networking and Markdown helpers. */
import type { TextOp } from './types';
import { parseCsv } from './data';

const json = (s: string): unknown => {
  try { return JSON.parse(s); } catch (e) { throw new Error(`Invalid JSON: ${(e as Error).message}`); }
};
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const lines = (s: string) => s.split(/\r?\n/);
const q = (s: string) => JSON.stringify(s);

// ---------- SQL INSERT ----------
export const sqlIdent = (s: string) => {
  const id = s.trim().replace(/[^A-Za-z0-9_]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase() || 'column';
  return /^\d/.test(id) ? `c_${id}` : id;
};
const sqlStr = (s: string) => `'${s.replace(/'/g, "''")}'`;
const sqlCsvValue = (v: string) => (v === '' ? 'NULL' : /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(v) ? v : sqlStr(v));
const sqlJsonValue = (v: unknown): string => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE')
  : typeof v === 'string' ? sqlStr(v) : sqlStr(JSON.stringify(v)));

export function csvToSqlInsert(s: string, table = 'my_table'): string {
  const rows = parseCsv(s.replace(/^\uFEFF/, '').trimEnd()).filter((r) => r.some((c) => c.trim() !== ''));
  if (rows.length < 2) throw new Error('Paste CSV with a header row and at least one data row.');
  const used = new Set<string>();
  const cols = rows[0].map((h, i) => { let c = sqlIdent(h || `column_${i + 1}`), k = 2; while (used.has(c)) c = `${sqlIdent(h)}_${k++}`; used.add(c); return c; });
  return rows.slice(1).map((r) => `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map((_, i) => sqlCsvValue(r[i] ?? '')).join(', ')});`).join('\n');
}

export function jsonToSqlInsert(s: string, table = 'my_table'): string {
  const d = json(s);
  const list = Array.isArray(d) ? d : [d];
  if (!list.length || !list.every(isObj)) throw new Error('Paste a JSON object or an array of objects.');
  const keys: string[] = [];
  for (const o of list as Record<string, unknown>[]) for (const k of Object.keys(o)) if (!keys.includes(k)) keys.push(k);
  const cols = keys.map(sqlIdent);
  return (list as Record<string, unknown>[]).map((o) => `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${keys.map((k) => sqlJsonValue(o[k])).join(', ')});`).join('\n');
}

// ---------- HTTP status codes ----------
export const HTTP_STATUS: Record<number, [string, string]> = {
  100: ['Continue', 'The server got the request headers; the client should send the body.'],
  101: ['Switching Protocols', 'The server agrees to switch protocol, for example to WebSocket.'],
  102: ['Processing', 'WebDAV: the request is being processed, no response yet.'],
  103: ['Early Hints', 'Preliminary headers, often Link preload hints, sent before the final response.'],
  200: ['OK', 'The request succeeded.'],
  201: ['Created', 'The request succeeded and a new resource was created, usually after POST or PUT.'],
  202: ['Accepted', 'The request was accepted for processing, which has not finished.'],
  203: ['Non-Authoritative Information', 'The returned data comes from a proxy or copy, not the origin server.'],
  204: ['No Content', 'Success with no body to return, common after DELETE or a save.'],
  205: ['Reset Content', 'Success; the client should reset the form or view.'],
  206: ['Partial Content', 'Only part of the resource is returned, in answer to a Range header (video seeking, resumed downloads).'],
  207: ['Multi-Status', 'WebDAV: several status codes for several operations in one XML body.'],
  208: ['Already Reported', 'WebDAV: members already listed earlier in the response.'],
  226: ['IM Used', 'The response is the result of instance manipulations applied to the resource.'],
  300: ['Multiple Choices', 'Several representations are available; the client should pick one.'],
  301: ['Moved Permanently', 'The resource has a new permanent URL, given in the Location header. Search engines transfer ranking to it.'],
  302: ['Found', 'Temporary redirect to the URL in the Location header. Browsers usually switch POST to GET.'],
  303: ['See Other', 'Redirect to another URL with GET, typically after a form POST.'],
  304: ['Not Modified', 'The cached copy is still valid (If-None-Match or If-Modified-Since matched), so no body is sent.'],
  307: ['Temporary Redirect', 'Temporary redirect that keeps the same method and body.'],
  308: ['Permanent Redirect', 'Permanent redirect that keeps the same method and body.'],
  400: ['Bad Request', 'The server cannot process the request because of malformed syntax, invalid JSON or bad parameters.'],
  401: ['Unauthorized', 'Authentication is missing or invalid. Send credentials or a valid token.'],
  402: ['Payment Required', 'Reserved; some APIs use it when a payment or plan limit blocks the request.'],
  403: ['Forbidden', 'The server understood who you are but refuses access. Logging in again will not help.'],
  404: ['Not Found', 'No resource exists at this URL, or the server hides that it exists.'],
  405: ['Method Not Allowed', 'The URL exists but does not accept this HTTP method. The Allow header lists valid ones.'],
  406: ['Not Acceptable', 'No representation matches the Accept headers the client sent.'],
  407: ['Proxy Authentication Required', 'The client must authenticate with the proxy first.'],
  408: ['Request Timeout', 'The server gave up waiting for the client to finish sending the request.'],
  409: ['Conflict', 'The request conflicts with the current state, such as an edit conflict or duplicate record.'],
  410: ['Gone', 'The resource was deliberately removed and will not return.'],
  411: ['Length Required', 'The request needs a Content-Length header.'],
  412: ['Precondition Failed', 'A condition in headers such as If-Match was not met.'],
  413: ['Content Too Large', 'The request body is bigger than the server allows (often an upload limit).'],
  414: ['URI Too Long', 'The URL is longer than the server will handle, often because of a huge query string.'],
  415: ['Unsupported Media Type', 'The server does not accept the Content-Type of the body.'],
  416: ['Range Not Satisfiable', 'The Range header asks for bytes outside the file.'],
  417: ['Expectation Failed', 'The server cannot meet the Expect header.'],
  418: ["I'm a teapot", 'An April Fools joke from RFC 2324, occasionally used for fun or for blocked bots.'],
  421: ['Misdirected Request', 'The request went to a server that cannot answer for this host.'],
  422: ['Unprocessable Content', 'The syntax is fine but the data fails validation, for example a missing required field.'],
  423: ['Locked', 'WebDAV: the resource is locked.'],
  424: ['Failed Dependency', 'WebDAV: the request failed because an earlier one failed.'],
  425: ['Too Early', 'The server will not risk processing a request that might be replayed.'],
  426: ['Upgrade Required', 'The client must switch to another protocol, named in the Upgrade header.'],
  428: ['Precondition Required', 'The server requires a conditional request, such as If-Match, to avoid lost updates.'],
  429: ['Too Many Requests', 'Rate limit hit. Wait for the time in the Retry-After header before trying again.'],
  431: ['Request Header Fields Too Large', 'Headers are too big, often because of oversized cookies.'],
  451: ['Unavailable For Legal Reasons', 'Access is blocked for legal reasons, such as a court order or censorship.'],
  500: ['Internal Server Error', 'An unexpected error on the server. Check the server logs.'],
  501: ['Not Implemented', 'The server does not support the feature needed to fulfil the request.'],
  502: ['Bad Gateway', 'A proxy or gateway got an invalid response from the server behind it.'],
  503: ['Service Unavailable', 'The server is overloaded or down for maintenance. Retry-After may say when to try again.'],
  504: ['Gateway Timeout', 'A proxy or gateway did not get a response in time from the server behind it.'],
  505: ['HTTP Version Not Supported', 'The server does not support the HTTP version used.'],
  506: ['Variant Also Negotiates', 'A server configuration error in content negotiation.'],
  507: ['Insufficient Storage', 'WebDAV: the server cannot store what is needed to complete the request.'],
  508: ['Loop Detected', 'WebDAV: the server found an infinite loop.'],
  510: ['Not Extended', 'Further extensions to the request are required.'],
  511: ['Network Authentication Required', 'You need to log in to the network, typically a captive Wi-Fi portal.'],
};
const CLASS = ['', 'Informational', 'Success', 'Redirection', 'Client error', 'Server error'];
export function httpStatus(s: string): string {
  const parts = s.split(/[\n,]+/).map((x) => x.trim()).filter(Boolean);
  if (!parts.length) return '';
  return parts.map((p) => {
    if (/^\d{3}$/.test(p)) {
      const c = Number(p), e = HTTP_STATUS[c], cls = CLASS[Math.floor(c / 100)] ?? 'Unknown class';
      return e ? `${c} ${e[0]} (${cls})\n${e[1]}` : `${c}: not a standard status code${CLASS[Math.floor(c / 100)] ? ` (would be in the ${cls} class)` : ''}`;
    }
    const k = p.toLowerCase();
    const hits = Object.entries(HTTP_STATUS).filter(([, [name, desc]]) => name.toLowerCase().includes(k) || desc.toLowerCase().includes(k));
    return hits.length ? hits.map(([c, [name, desc]]) => `${c} ${name}\n${desc}`).join('\n\n') : `No status code matches "${p}".`;
  }).join('\n\n');
}

// ---------- MIME types ----------
export const MIME: Record<string, string> = {
  html: 'text/html', htm: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', jsonld: 'application/ld+json',
  xml: 'application/xml', txt: 'text/plain', csv: 'text/csv', tsv: 'text/tab-separated-values', md: 'text/markdown', ics: 'text/calendar', vcf: 'text/vcard',
  yaml: 'application/yaml', yml: 'application/yaml', toml: 'application/toml', wasm: 'application/wasm', map: 'application/json', webmanifest: 'application/manifest+json',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif', svg: 'image/svg+xml', ico: 'image/vnd.microsoft.icon',
  bmp: 'image/bmp', tif: 'image/tiff', tiff: 'image/tiff', heic: 'image/heic', heif: 'image/heif', jxl: 'image/jxl', psd: 'image/vnd.adobe.photoshop',
  mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/opus', m4a: 'audio/mp4', aac: 'audio/aac', flac: 'audio/flac', weba: 'audio/webm', mid: 'audio/midi', midi: 'audio/midi',
  mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', ogv: 'video/ogg', mov: 'video/quicktime', avi: 'video/x-msvideo', mkv: 'video/x-matroska', mpeg: 'video/mpeg', '3gp': 'video/3gpp', ts: 'video/mp2t',
  woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', eot: 'application/vnd.ms-fontobject',
  pdf: 'application/pdf', zip: 'application/zip', gz: 'application/gzip', tar: 'application/x-tar', '7z': 'application/x-7z-compressed', rar: 'application/vnd.rar', bz2: 'application/x-bzip2',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  odt: 'application/vnd.oasis.opendocument.text', ods: 'application/vnd.oasis.opendocument.spreadsheet', odp: 'application/vnd.oasis.opendocument.presentation', rtf: 'application/rtf',
  epub: 'application/epub+zip', apk: 'application/vnd.android.package-archive', exe: 'application/vnd.microsoft.portable-executable', dmg: 'application/x-apple-diskimage',
  jar: 'application/java-archive', sh: 'application/x-sh', php: 'application/x-httpd-php', py: 'text/x-python', bin: 'application/octet-stream', sql: 'application/sql',
  gpx: 'application/gpx+xml', kml: 'application/vnd.google-earth.kml+xml', glb: 'model/gltf-binary', gltf: 'model/gltf+json', stl: 'model/stl', srt: 'application/x-subrip', vtt: 'text/vtt',
};
export function mimeLookup(s: string): string {
  return s.split(/[\n,]+/).map((x) => x.trim()).filter(Boolean).map((p) => {
    if (p.includes('/')) {
      const mime = p.toLowerCase().split(';')[0].trim();
      const exts = Object.entries(MIME).filter(([, m]) => m === mime).map(([e]) => `.${e}`);
      return exts.length ? `${mime} → ${exts.join(', ')}` : `${mime} → no common extension known`;
    }
    const ext = p.toLowerCase().replace(/^.*\./, '');
    const m = MIME[ext];
    return m ? `.${ext} → ${m}` : `.${ext} → unknown (servers usually fall back to application/octet-stream)`;
  }).join('\n');
}

// ---------- user agent ----------
export function parseUserAgent(ua: string) {
  const u = ua.trim();
  const m = (re: RegExp) => u.match(re)?.[1];
  const bot = /bot|crawler|spider|slurp|crawling|facebookexternalhit|embedly|preview|curl\/|wget\/|python-requests|httpclient|headless/i.test(u);
  let browser = 'Unknown', version = '';
  const tries: [string, RegExp][] = [
    ['Microsoft Edge', /Edg(?:e|A|iOS)?\/([\d.]+)/], ['Opera', /(?:OPR|Opera)\/([\d.]+)/], ['Samsung Internet', /SamsungBrowser\/([\d.]+)/],
    ['Vivaldi', /Vivaldi\/([\d.]+)/], ['Yandex Browser', /YaBrowser\/([\d.]+)/], ['UC Browser', /UCBrowser\/([\d.]+)/], ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/],
    ['Chrome', /(?:Chrome|CriOS)\/([\d.]+)/], ['Safari', /Version\/([\d.]+).*Safari/], ['Internet Explorer', /(?:MSIE |Trident\/.*rv:)([\d.]+)/],
    ['Googlebot', /Googlebot\/([\d.]+)/], ['Bingbot', /bingbot\/([\d.]+)/], ['curl', /curl\/([\d.]+)/],
  ];
  for (const [name, re] of tries) { const v = m(re); if (v) { browser = name; version = v; break; } }
  let os = 'Unknown';
  const win: Record<string, string> = { '10.0': '10 or 11', '6.3': '8.1', '6.2': '8', '6.1': '7', '6.0': 'Vista', '5.1': 'XP' };
  if (/Windows NT ([\d.]+)/.test(u)) os = `Windows ${win[m(/Windows NT ([\d.]+)/)!] ?? m(/Windows NT ([\d.]+)/)}`;
  else if (/iPhone|iPad|iPod/.test(u)) os = `iOS ${(m(/OS ([\d_]+)/) ?? '').replace(/_/g, '.')}`.trim();
  else if (/Android/.test(u)) os = `Android ${m(/Android ([\d.]+)/) ?? ''}`.trim();
  else if (/CrOS/.test(u)) os = 'ChromeOS';
  else if (/Mac OS X/.test(u)) os = `macOS ${(m(/Mac OS X ([\d_.]+)/) ?? '').replace(/_/g, '.')}`.trim();
  else if (/Linux/.test(u)) os = 'Linux';
  const engine = /Gecko\/\d/.test(u) && /Firefox/.test(u) ? 'Gecko' : /Trident/.test(u) ? 'Trident' : /Chrome|CriOS|Edg/.test(u) && !/iPhone|iPad/.test(u) ? 'Blink' : /AppleWebKit/.test(u) ? 'WebKit' : 'Unknown';
  const device = bot ? 'Bot or crawler' : /iPad|Tablet|(Android(?!.*Mobile))/.test(u) ? 'Tablet' : /Mobi|iPhone|iPod|Android/.test(u) ? 'Mobile' : 'Desktop';
  return { browser, version, os, engine, device, bot };
}
export function userAgent(s: string): string {
  return lines(s).map((l) => l.trim()).filter(Boolean).map((l) => {
    const r = parseUserAgent(l);
    return [`Browser: ${r.browser}${r.version ? ` ${r.version}` : ''}`, `Engine: ${r.engine}`, `Operating system: ${r.os}`, `Device type: ${r.device}`, `Bot: ${r.bot ? 'yes' : 'no'}`].join('\n');
  }).join('\n\n');
}

// ---------- robots.txt ----------
const AI_BOTS = ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'ClaudeBot', 'anthropic-ai', 'Google-Extended', 'CCBot', 'PerplexityBot', 'Bytespider', 'Applebot-Extended', 'meta-externalagent', 'Amazonbot'];
export function robotsTxt(s: string): string {
  const groups: { agents: string[]; rules: string[] }[] = [];
  const sitemaps: string[] = [];
  let cur: { agents: string[]; rules: string[] } | null = null;
  const group = () => { if (!cur) { cur = { agents: ['*'], rules: [] }; groups.push(cur); } return cur; };
  let blockAi = false, blockAll = false;
  for (const raw of lines(s)) {
    const l = raw.trim();
    if (!l || l.startsWith('#')) continue;
    const [, key = '', val = ''] = l.match(/^([A-Za-z-]+)\s*:?\s*(.*)$/) ?? [];
    const k = key.toLowerCase();
    if (/^block-?ai$/i.test(l)) blockAi = true;
    else if (/^block-?all$/i.test(l)) blockAll = true;
    else if (l.startsWith('/') || l === '*') group().rules.push(`Disallow: ${l}`);
    else if (l.startsWith('+/') || l.startsWith('!/')) group().rules.push(`Allow: ${l.slice(1)}`);
    else if (/^https?:\/\//i.test(l)) sitemaps.push(l);
    else if (k === 'sitemap') sitemaps.push(val);
    else if (k === 'user-agent') { cur = { agents: [val || '*'], rules: [] }; groups.push(cur); }
    else if (k === 'disallow') group().rules.push(`Disallow: ${val}`);
    else if (k === 'allow') group().rules.push(`Allow: ${val}`);
    else if (k === 'crawl-delay') group().rules.push(`Crawl-delay: ${val}`);
    else throw new Error(`Could not read "${l}". Use a path such as /admin/, Allow: /path, Sitemap: https://…, User-agent: Name, block-ai or block-all.`);
  }
  if (blockAll) groups.splice(0, groups.length, { agents: ['*'], rules: ['Disallow: /'] });
  if (!groups.length) groups.push({ agents: ['*'], rules: ['Allow: /'] });
  for (const g of groups) if (!g.rules.length) g.rules.push('Allow: /');
  const out = groups.map((g) => [...g.agents.map((a) => `User-agent: ${a}`), ...g.rules].join('\n'));
  if (blockAi && !blockAll) out.push(['# AI training and answer crawlers', ...AI_BOTS.map((b) => `User-agent: ${b}`), 'Disallow: /'].join('\n'));
  if (sitemaps.length) out.push(sitemaps.map((x) => `Sitemap: ${x}`).join('\n'));
  return out.join('\n\n');
}

// ---------- meta and Open Graph tags ----------
const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function parseFields(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const l of lines(s)) {
    const m = l.match(/^\s*([A-Za-z][\w\s-]*?)\s*[:=]\s*(.+?)\s*$/);
    if (m) out[m[1].toLowerCase().replace(/[\s_-]+/g, '')] = m[2];
  }
  return out;
}
const pick = (f: Record<string, string>, ...keys: string[]) => keys.map((k) => f[k]).find(Boolean) ?? '';
function socialTags(f: Record<string, string>): string[] {
  const title = pick(f, 'ogtitle', 'title'), desc = pick(f, 'ogdescription', 'description'), url = pick(f, 'url', 'canonical'), image = pick(f, 'image', 'ogimage');
  const out = [
    `<meta property="og:type" content="${attr(pick(f, 'type', 'ogtype') || 'website')}">`,
    title && `<meta property="og:title" content="${attr(title)}">`,
    desc && `<meta property="og:description" content="${attr(desc)}">`,
    url && `<meta property="og:url" content="${attr(url)}">`,
    image && `<meta property="og:image" content="${attr(image)}">`,
    image && pick(f, 'imagealt', 'alt') && `<meta property="og:image:alt" content="${attr(pick(f, 'imagealt', 'alt'))}">`,
    pick(f, 'sitename', 'site') && `<meta property="og:site_name" content="${attr(pick(f, 'sitename', 'site'))}">`,
    pick(f, 'locale') && `<meta property="og:locale" content="${attr(pick(f, 'locale'))}">`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
    pick(f, 'twitter', 'twittersite', 'x') && `<meta name="twitter:site" content="${attr(pick(f, 'twitter', 'twittersite', 'x').replace(/^@?/, '@'))}">`,
    title && `<meta name="twitter:title" content="${attr(title)}">`,
    desc && `<meta name="twitter:description" content="${attr(desc)}">`,
    image && `<meta name="twitter:image" content="${attr(image)}">`,
  ];
  return out.filter(Boolean) as string[];
}
const lengthNotes = (f: Record<string, string>) => {
  const notes: string[] = [];
  const t = f.title ?? '', d = f.description ?? '';
  if (t.length > 60) notes.push(`<!-- Title is ${t.length} characters; Google usually shows about 60. -->`);
  if (d.length > 160) notes.push(`<!-- Description is ${d.length} characters; Google usually shows about 155–160. -->`);
  if (d && d.length < 50) notes.push(`<!-- Description is only ${d.length} characters; aim for 120–160. -->`);
  return notes;
};
export function metaTags(s: string): string {
  const f = parseFields(s);
  if (!Object.keys(f).length) throw new Error('Write one field per line, for example "Title: My page" and "Description: …".');
  const title = f.title, desc = f.description, url = pick(f, 'url', 'canonical');
  const head = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    title && `<title>${attr(title)}</title>`,
    desc && `<meta name="description" content="${attr(desc)}">`,
    f.keywords && `<meta name="keywords" content="${attr(f.keywords)}">`,
    f.author && `<meta name="author" content="${attr(f.author)}">`,
    `<meta name="robots" content="${attr(f.robots || 'index, follow')}">`,
    url && `<link rel="canonical" href="${attr(url)}">`,
    pick(f, 'themecolor', 'color') && `<meta name="theme-color" content="${attr(pick(f, 'themecolor', 'color'))}">`,
  ].filter(Boolean) as string[];
  return [...lengthNotes(f), ...head, '', ...socialTags(f)].join('\n');
}
export function ogTags(s: string): string {
  const f = parseFields(s);
  if (!Object.keys(f).length) throw new Error('Write one field per line, for example "Title: My page" and "Image: https://…/card.png".');
  const notes = [];
  const img = pick(f, 'image', 'ogimage');
  if (!img) notes.push('<!-- Add "Image: https://…" for a large preview card. Use 1200×630 pixels. -->');
  else if (!/^https?:\/\//.test(img)) notes.push('<!-- og:image should be an absolute https:// URL, or most sites will ignore it. -->');
  return [...notes, ...socialTags(f)].join('\n');
}

// ---------- redirects ----------
function redirectPairs(s: string) {
  return lines(s).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => {
    const parts = l.split(/\s*(?:->|=>|→|,|\t|\s)\s*/).filter(Boolean);
    if (parts.length < 2) throw new Error(`"${l}" needs an old path and a new URL separated by a space, comma or ->.`);
    const [from, to, code = '301'] = parts;
    if (!/^30[1278]$/.test(code)) throw new Error(`"${code}" is not a redirect status. Use 301, 302, 307 or 308.`);
    let path = from;
    if (/^https?:\/\//i.test(from)) { const u = new URL(from); path = u.pathname + u.search; }
    if (!path.startsWith('/')) path = `/${path}`;
    return { path, to, code };
  });
}
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function htaccessRedirects(s: string): string {
  const pairs = redirectPairs(s);
  const simple = pairs.filter((p) => !p.path.includes('?'));
  const query = pairs.filter((p) => p.path.includes('?'));
  const out = simple.map((p) => `Redirect ${p.code} ${p.path.replace(/ /g, '%20')} ${p.to}`);
  if (query.length) {
    out.push('', '# Paths with a query string need mod_rewrite', 'RewriteEngine On');
    for (const p of query) {
      const [path, qs] = p.path.split('?');
      out.push(`RewriteCond %{QUERY_STRING} ^${reEsc(qs)}$`, `RewriteRule ^${reEsc(path.slice(1))}$ ${p.to}${p.to.includes('?') ? '' : '?'} [R=${p.code},L]`);
    }
  }
  return out.join('\n').trim();
}
export function nginxRedirects(s: string): string {
  const pairs = redirectPairs(s);
  return pairs.map((p) => {
    if (p.path.includes('?')) {
      const [path, qs] = p.path.split('?');
      return `location = ${path} {\n    if ($args = "${qs}") { return ${p.code} ${p.to}; }\n}`;
    }
    return `location = ${p.path} {\n    return ${p.code} ${p.to};\n}`;
  }).join('\n\n');
}

// ---------- .gitignore ----------
export const GITIGNORE: Record<string, [string, string[]]> = {
  node: ['Node.js', ['node_modules/', 'npm-debug.log*', 'yarn-debug.log*', 'yarn-error.log*', 'pnpm-debug.log*', '.npm/', '.pnpm-store/', '.yarn/cache', '.yarn/install-state.gz', 'coverage/', '.nyc_output/', 'dist/', 'build/', '.cache/', '*.tsbuildinfo']],
  python: ['Python', ['__pycache__/', '*.py[cod]', '*.egg-info/', '.eggs/', 'build/', 'dist/', '.venv/', 'venv/', 'env/', '.pytest_cache/', '.mypy_cache/', '.ruff_cache/', '.coverage', 'htmlcov/', '.ipynb_checkpoints/', '.tox/']],
  java: ['Java', ['*.class', '*.jar', '*.war', '*.ear', 'target/', 'build/', '.gradle/', 'out/', 'hs_err_pid*.log']],
  go: ['Go', ['*.exe', '*.exe~', '*.dll', '*.so', '*.dylib', '*.test', '*.out', 'go.work', 'vendor/', 'bin/']],
  rust: ['Rust', ['target/', '**/*.rs.bk', '*.pdb']],
  dotnet: ['.NET / C#', ['bin/', 'obj/', '*.user', '*.suo', '*.userprefs', '.vs/', 'TestResults/', '*.nupkg', 'packages/']],
  php: ['PHP / Composer', ['vendor/', 'composer.phar', '.phpunit.result.cache', '.php-cs-fixer.cache']],
  laravel: ['Laravel', ['vendor/', 'node_modules/', 'public/hot', 'public/storage', 'storage/*.key', '.env', '.env.backup', '.phpunit.result.cache', 'Homestead.json', 'Homestead.yaml']],
  ruby: ['Ruby / Rails', ['*.gem', '.bundle/', 'vendor/bundle/', 'log/*', 'tmp/*', '!log/.keep', '!tmp/.keep', 'storage/*', 'public/assets/', 'coverage/', '.byebug_history']],
  django: ['Django', ['*.log', 'local_settings.py', 'db.sqlite3', 'db.sqlite3-journal', 'media/', 'staticfiles/']],
  react: ['React / Vite', ['node_modules/', 'dist/', 'build/', 'dist-ssr/', '*.local', '.vite/']],
  next: ['Next.js', ['node_modules/', '.next/', 'out/', 'build/', 'next-env.d.ts', '.vercel/', '*.tsbuildinfo']],
  astro: ['Astro', ['node_modules/', 'dist/', '.astro/']],
  flutter: ['Flutter / Dart', ['.dart_tool/', '.packages', 'build/', '.flutter-plugins', '.flutter-plugins-dependencies', '*.iml', '.pub-cache/', '.pub/']],
  android: ['Android', ['*.apk', '*.aab', '*.ap_', '.gradle/', 'build/', 'local.properties', 'captures/', '.externalNativeBuild/', '.cxx/', '*.keystore', '*.jks']],
  ios: ['iOS / Xcode / Swift', ['build/', 'DerivedData/', '*.xcuserstate', 'xcuserdata/', '*.ipa', '*.dSYM.zip', '*.dSYM', 'Pods/', '.build/', 'Carthage/Build/', 'fastlane/report.xml']],
  unity: ['Unity', ['[Ll]ibrary/', '[Tt]emp/', '[Oo]bj/', '[Bb]uild/', '[Bb]uilds/', '[Ll]ogs/', '[Uu]ser[Ss]ettings/', '*.csproj', '*.sln', '*.pidb', '*.apk', '*.unitypackage']],
  terraform: ['Terraform', ['.terraform/', '*.tfstate', '*.tfstate.*', 'crash.log', '*.tfvars', '*.tfvars.json', 'override.tf', 'override.tf.json', '.terraformrc', 'terraform.rc']],
  macos: ['macOS', ['.DS_Store', '.AppleDouble', '.LSOverride', '._*', '.Spotlight-V100', '.Trashes']],
  windows: ['Windows', ['Thumbs.db', 'ehthumbs.db', 'Desktop.ini', '$RECYCLE.BIN/', '*.lnk']],
  linux: ['Linux', ['*~', '.fuse_hidden*', '.directory', '.Trash-*', '.nfs*']],
  vscode: ['VS Code', ['.vscode/*', '!.vscode/settings.json', '!.vscode/tasks.json', '!.vscode/launch.json', '!.vscode/extensions.json', '*.code-workspace']],
  jetbrains: ['JetBrains IDEs', ['.idea/', '*.iml', '*.iws', 'out/']],
  env: ['Secrets and environment files', ['.env', '.env.*', '!.env.example', '*.pem', '*.key', 'secrets.json']],
  logs: ['Logs', ['logs/', '*.log']],
};
const GI_ALIAS: Record<string, string> = { nodejs: 'node', npm: 'node', javascript: 'node', js: 'node', typescript: 'node', ts: 'node', py: 'python', django: 'django', kotlin: 'java', gradle: 'java', maven: 'java',
  golang: 'go', cargo: 'rust', csharp: 'dotnet', 'c#': 'dotnet', net: 'dotnet', '.net': 'dotnet', composer: 'php', rails: 'ruby', vite: 'react', vue: 'react', svelte: 'react', nextjs: 'next', 'next.js': 'next',
  dart: 'flutter', swift: 'ios', xcode: 'ios', mac: 'macos', osx: 'macos', win: 'windows', code: 'vscode', idea: 'jetbrains', intellij: 'jetbrains', webstorm: 'jetbrains', pycharm: 'jetbrains',
  secrets: 'env', dotenv: 'env', log: 'logs', tf: 'terraform' };
export function gitignore(s: string): string {
  const names = s.split(/[\s,;]+/).map((x) => x.trim().toLowerCase()).filter(Boolean);
  if (!names.length) return '';
  const seenRules = new Set<string>(), seenTpl = new Set<string>();
  const out: string[] = [];
  for (const raw of names) {
    const key = GITIGNORE[raw] ? raw : GI_ALIAS[raw];
    if (!key) { out.push(`# Unknown template: ${raw} (available: ${Object.keys(GITIGNORE).join(', ')})`, ''); continue; }
    if (seenTpl.has(key)) continue;
    seenTpl.add(key);
    const [label, rules] = GITIGNORE[key];
    const fresh = rules.filter((r) => !seenRules.has(r));
    fresh.forEach((r) => seenRules.add(r));
    if (fresh.length) out.push(`# ${label}`, ...fresh, '');
  }
  return out.join('\n').trim();
}

// ---------- shell tokenizer (for docker run and curl) ----------
export function shellSplit(s: string): string[] {
  const src = s.replace(/\\\r?\n/g, ' ').replace(/\^\r?\n/g, ' ').replace(/`\r?\n/g, ' ');
  const out: string[] = [];
  let cur = '', inTok = false, i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === "'") {
      const end = src.indexOf("'", i + 1);
      if (end < 0) throw new Error('Unclosed single quote in the command.');
      cur += src.slice(i + 1, end); inTok = true; i = end + 1; continue;
    }
    if (c === '$' && src[i + 1] === "'") {
      let j = i + 2;
      while (j < src.length && src[j] !== "'") { if (src[j] === '\\') { const e = src[j + 1]; cur += e === 'n' ? '\n' : e === 't' ? '\t' : e; j += 2; } else cur += src[j++]; }
      inTok = true; i = j + 1; continue;
    }
    if (c === '"') {
      let j = i + 1;
      while (j < src.length && src[j] !== '"') { if (src[j] === '\\' && /["\\$`]/.test(src[j + 1])) { cur += src[j + 1]; j += 2; } else cur += src[j++]; }
      if (j >= src.length) throw new Error('Unclosed double quote in the command.');
      inTok = true; i = j + 1; continue;
    }
    if (/\s/.test(c)) { if (inTok) { out.push(cur); cur = ''; inTok = false; } i++; continue; }
    if (c === '\\' && i + 1 < src.length) { cur += src[i + 1]; inTok = true; i += 2; continue; }
    cur += c; inTok = true; i++;
  }
  if (inTok) out.push(cur);
  return out;
}

// ---------- docker run -> compose ----------
const yq = (s: string) => (/^[\w./@:-]+$/.test(s) && !/^\d/.test(s) && !/^(true|false|yes|no|on|off|null|y|n)$/i.test(s) ? s : JSON.stringify(s));
export function dockerRunToCompose(s: string): string {
  const toks = shellSplit(s.trim());
  let i = 0;
  if (toks[i] === 'sudo') i++;
  if (toks[i] === 'docker' || toks[i] === 'podman') i++;
  if (toks[i] === 'container') i++;
  if (toks[i] !== 'run') throw new Error('Paste a command that starts with "docker run".');
  i++;
  const svc: Record<string, string | boolean | string[] | Record<string, string>> = {};
  const list = (k: string, v: string) => { const a = (svc[k] as string[] | undefined) ?? []; a.push(v); svc[k] = a; };
  const takesValue = new Set(['--name', '-p', '--publish', '-v', '--volume', '-e', '--env', '--env-file', '--restart', '--network', '--net', '-w', '--workdir', '--entrypoint', '-u', '--user',
    '-h', '--hostname', '-l', '--label', '--cap-add', '--cap-drop', '--device', '-m', '--memory', '--cpus', '--add-host', '--dns', '--mount', '--shm-size', '--platform', '--pull', '--log-driver', '--tmpfs', '--expose', '--ulimit', '--network-alias', '--health-cmd', '--pid', '--ipc', '--gpus', '--security-opt', '--sysctl', '--stop-signal', '--init-path']);
  const map: Record<string, string> = { '--name': 'container_name', '--restart': 'restart', '-w': 'working_dir', '--workdir': 'working_dir', '-u': 'user', '--user': 'user', '-h': 'hostname',
    '--hostname': 'hostname', '-m': 'mem_limit', '--memory': 'mem_limit', '--cpus': 'cpus', '--shm-size': 'shm_size', '--platform': 'platform', '--pull': 'pull_policy', '--pid': 'pid', '--ipc': 'ipc', '--stop-signal': 'stop_signal' };
  const lists: Record<string, string> = { '-p': 'ports', '--publish': 'ports', '-v': 'volumes', '--volume': 'volumes', '-e': 'environment', '--env': 'environment', '--env-file': 'env_file',
    '-l': 'labels', '--label': 'labels', '--cap-add': 'cap_add', '--cap-drop': 'cap_drop', '--device': 'devices', '--add-host': 'extra_hosts', '--dns': 'dns', '--tmpfs': 'tmpfs', '--expose': 'expose', '--security-opt': 'security_opt', '--sysctl': 'sysctls' };
  let image = '';
  const ignored: string[] = [];
  for (; i < toks.length; i++) {
    let t = toks[i], v: string | undefined;
    if (!t.startsWith('-')) { image = t; i++; break; }
    if (t.startsWith('--') && t.includes('=')) { v = t.slice(t.indexOf('=') + 1); t = t.slice(0, t.indexOf('=')); }
    else if (/^-[a-zA-Z]{2,}$/.test(t)) { // combined short flags like -it, -dp 80:80
      const flags = t.slice(1).split('');
      for (const f of flags.slice(0, -1)) { if (f === 'i') svc.stdin_open = true; if (f === 't') svc.tty = true; }
      t = `-${flags[flags.length - 1]}`;
    }
    if (takesValue.has(t) && v === undefined) v = toks[++i];
    if (t === '-i' || t === '--interactive') svc.stdin_open = true;
    else if (t === '-t' || t === '--tty') svc.tty = true;
    else if (t === '--privileged') svc.privileged = true;
    else if (t === '--init') svc.init = true;
    else if (t === '--read-only') svc.read_only = true;
    else if (t === '-d' || t === '--detach' || t === '--rm') { /* not needed in compose */ }
    else if (t === '--network' || t === '--net') svc.network_mode = v!;
    else if (t === '--entrypoint') svc.entrypoint = v!;
    else if (t === '--gpus') svc.deploy = `__GPU__${v}`;
    else if (map[t]) svc[map[t]] = v!;
    else if (lists[t]) list(lists[t], v!);
    else ignored.push(v === undefined ? t : `${t} ${v}`);
  }
  if (!image) throw new Error('No image found. The image name comes after the options, for example "docker run -d nginx".');
  const cmd = toks.slice(i);
  const name = String(svc.container_name ?? image.split('/').pop()!.split(':')[0].split('@')[0]).replace(/[^a-z0-9_-]/gi, '-').toLowerCase();
  const out = ['services:', `  ${name}:`, `    image: ${yq(image)}`];
  const order = ['container_name', 'restart', 'platform', 'pull_policy', 'user', 'working_dir', 'hostname', 'entrypoint', 'network_mode', 'ports', 'expose', 'volumes', 'tmpfs', 'environment', 'env_file', 'labels',
    'devices', 'cap_add', 'cap_drop', 'security_opt', 'sysctls', 'extra_hosts', 'dns', 'mem_limit', 'cpus', 'shm_size', 'pid', 'ipc', 'stop_signal', 'privileged', 'init', 'read_only', 'stdin_open', 'tty'];
  for (const k of order) {
    const v = svc[k];
    if (v === undefined) continue;
    if (Array.isArray(v)) out.push(`    ${k}:`, ...v.map((x) => `      - ${JSON.stringify(x)}`));
    else if (typeof v === 'boolean') out.push(`    ${k}: ${v}`);
    else out.push(`    ${k}: ${yq(String(v))}`);
  }
  if (typeof svc.deploy === 'string') {
    const g = svc.deploy.slice(7);
    out.push('    deploy:', '      resources:', '        reservations:', '          devices:', '            - driver: nvidia', g === 'all' ? '              count: all' : `              device_ids: [${JSON.stringify(g.replace(/^device=/, ''))}]`, '              capabilities: [gpu]');
  }
  if (cmd.length) out.push(`    command: [${cmd.map((c) => JSON.stringify(c)).join(', ')}]`);
  if (ignored.length) out.push('', `# Not converted: ${ignored.join(' ')}`);
  const named = ((svc.volumes as string[] | undefined) ?? []).map((v) => v.split(':')[0]).filter((v) => /^[A-Za-z0-9][\w.-]*$/.test(v));
  if (named.length) out.push('', 'volumes:', ...[...new Set(named)].map((v) => `  ${v}:`));
  return out.join('\n');
}

// ---------- SVG to data URI ----------
export function svgToDataUri(s: string): string {
  const svg = s.trim().replace(/^<\?xml[^>]*>\s*/i, '').replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
  if (!/^<svg[\s>]/i.test(svg)) throw new Error('Paste SVG markup that starts with <svg.');
  const withNs = /xmlns=/.test(svg) ? svg : svg.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  const utf8 = `data:image/svg+xml,${withNs.replace(/"/g, "'").replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/[{}|\\^`\n\r\t]/g, (c) => encodeURIComponent(c))}`;
  const bytes = new TextEncoder().encode(withNs);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  const b64 = `data:image/svg+xml;base64,${btoa(bin)}`;
  return [`URL-encoded (${utf8.length} characters):`, utf8, '', `CSS:`, `background-image: url("${utf8}");`, '', `Base64 (${b64.length} characters):`, b64].join('\n');
}

// ---------- Markdown ----------
const cellWidth = (s: string) => Array.from(s).length;
export function formatMarkdownTable(s: string): string {
  const src = lines(s);
  const out: string[] = [];
  let block: string[] = [];
  const flush = () => {
    if (!block.length) return;
    const rows = block.map((l) => {
      const t = l.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '');
      return t.split(/(?<!\\)\|/).map((c) => c.trim());
    });
    const sepIdx = rows.findIndex((r) => r.every((c) => /^:?-{1,}:?$/.test(c)));
    const cols = Math.max(...rows.map((r) => r.length));
    const align = Array.from({ length: cols }, (_, i) => {
      const c = sepIdx >= 0 ? rows[sepIdx][i] ?? '' : '';
      return c.startsWith(':') && c.endsWith(':') ? 'c' : c.endsWith(':') ? 'r' : c.startsWith(':') ? 'l' : '';
    });
    const body = rows.filter((_, i) => i !== sepIdx).map((r) => Array.from({ length: cols }, (_, i) => r[i] ?? ''));
    if (!body.length) { out.push(...block); block = []; return; }
    const w = Array.from({ length: cols }, (_, i) => Math.max(3, ...body.map((r) => cellWidth(r[i]))));
    const pad = (c: string, i: number) => {
      const gap = w[i] - cellWidth(c);
      if (align[i] === 'r') return ' '.repeat(gap) + c;
      if (align[i] === 'c') return ' '.repeat(Math.floor(gap / 2)) + c + ' '.repeat(Math.ceil(gap / 2));
      return c + ' '.repeat(gap);
    };
    const line = (r: string[]) => `| ${r.map(pad).join(' | ')} |`;
    const sep = `| ${w.map((x, i) => (align[i] === 'c' ? `:${'-'.repeat(x - 2)}:` : align[i] === 'r' ? `${'-'.repeat(x - 1)}:` : align[i] === 'l' ? `:${'-'.repeat(x - 1)}` : '-'.repeat(x))).join(' | ')} |`;
    out.push(line(body[0]), sep, ...body.slice(1).map(line));
    block = [];
  };
  for (const l of src) { if (l.includes('|')) block.push(l); else { flush(); out.push(l); } }
  flush();
  return out.join('\n');
}

export function markdownToText(s: string): string {
  return s
    .replace(/\r\n?/g, '\n')
    .replace(/^```[^\n]*\n([\s\S]*?)^```[ \t]*$/gm, '$1')
    .replace(/^~~~[^\n]*\n([\s\S]*?)^~~~[ \t]*$/gm, '$1')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^[ \t]{0,3}#{1,6}[ \t]+(.*?)[ \t]*#*[ \t]*$/gm, '$1')
    .replace(/^(.+)\n[=-]{2,}[ \t]*$/gm, '$1')
    .replace(/^[ \t]{0,3}(?:[-*_][ \t]*){3,}$/gm, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
    .replace(/^[ \t]{0,3}\[[^\]]+\]:[ \t]+\S+.*$/gm, '')
    .replace(/<(https?:\/\/[^>]+)>/g, '$1')
    .replace(/^([ \t]*)>[ \t]?/gm, '$1')
    .replace(/^([ \t]*)[-*+][ \t]+\[[ xX]\][ \t]+/gm, '$1• ')
    .replace(/^([ \t]*)[-*+][ \t]+/gm, '$1• ')
    .replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, '$2')
    .replace(/(?<![\w*])([*_])(?=\S)([^*_\n]*?\S)\1(?![\w*])/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/\\([\\`*_{}[\]()#+\-.!|>~])/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ---------- English to cron ----------
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function parseTime(t: string): [number, number] | null {
  if (/\bmidnight\b/.test(t)) return [0, 0];
  if (/\bnoon\b|\bmidday\b/.test(t)) return [12, 0];
  const m = t.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.?|p\.m\.?)?/) ?? t.match(/\b(\d{1,2})(?::(\d{2}))\s*(am|pm)?/) ?? t.match(/\b(\d{1,2})\s*(am|pm)\b/);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  const ap = (m[3] ?? '').replace(/\./g, '');
  if (ap === 'pm' && h < 12) h += 12;
  if (ap === 'am' && h === 12) h = 0;
  if (h > 23 || min > 59) throw new Error(`"${m[0].trim()}" is not a valid time.`);
  return [h, min];
}
export function englishToCron(phrase: string): string {
  const t = ` ${phrase.toLowerCase().replace(/[,.]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim()} `;
  let m: RegExpMatchArray | null;
  if (/ every minute /.test(t)) return '* * * * *';
  if ((m = t.match(/ every (\d+) min(?:ute)?s? /))) return `*/${m[1]} * * * *`;
  if ((m = t.match(/ every (\d+) hours? /))) { const min = t.match(/ at minute (\d+) /)?.[1] ?? '0'; return `${min} */${m[1]} * * *`; }
  if (/ every hour | hourly /.test(t)) { const min = t.match(/ (?:at minute|past) (\d+) /)?.[1] ?? t.match(/ at :(\d{2}) /)?.[1] ?? '0'; return `${Number(min)} * * * *`; }
  const time = parseTime(t) ?? [0, 0];
  const [h, mi] = time;
  const months = MONTHS.map((x, i) => (new RegExp(` ${x}| ${x.slice(0, 3)} `).test(t) ? i + 1 : 0)).filter(Boolean);
  const dom = t.match(/ (?:on )?(?:the )?(\d{1,2})(?:st|nd|rd|th)?(?: day)?(?: of)? (?:every|each) month /)?.[1]
    ?? t.match(/ (?:monthly|every month|each month) (?:on )?(?:the )?(\d{1,2})(?:st|nd|rd|th)? /)?.[1]
    ?? (months.length ? t.match(/ (?:on )?(?:[a-z]+ )(\d{1,2})(?:st|nd|rd|th)? /)?.[1] ?? t.match(/ (\d{1,2})(?:st|nd|rd|th)? (?:of )?[a-z]+ /)?.[1] : undefined);
  if (dom && (Number(dom) < 1 || Number(dom) > 31)) throw new Error(`Day ${dom} is not a valid day of the month.`);
  if (/ last day of (?:the |every |each )?month /.test(t)) return `${mi} ${h} 28-31 * *  # cron has no "last day"; run on 28–31 and check the date in your script`;
  let dow = '*';
  if (/ weekdays? | monday to friday | mon-fri /.test(t)) dow = '1-5';
  else if (/ weekends? /.test(t)) dow = '0,6';
  else {
    const ds = DAYS.map((d, i) => (new RegExp(` ${d}s?| ${d.slice(0, 3)} `).test(t) ? i : -1)).filter((x) => x >= 0);
    if (ds.length) dow = ds.join(',');
  }
  const monthly = / monthly | every month | each month | of every month | of each month /.test(t) || !!dom;
  const yearly = / yearly | annually | every year | each year /.test(t) || months.length > 0;
  const daily = / daily | every day | each day | every night | every morning | every evening /.test(t);
  const hasTime = parseTime(t) !== null;
  if (!(dow !== '*' || monthly || yearly || daily || hasTime)) throw new Error(`Could not understand "${phrase.trim()}". Try "every 15 minutes", "every day at 9am", "every monday at 08:30" or "on the 1st of every month at noon".`);
  return `${mi} ${h} ${monthly || yearly ? (dom ?? '1') : '*'} ${months.length ? months.join(',') : '*'} ${dow}`;
}
export const cronGenerate = (s: string) => lines(s).map((l) => l.trim()).filter(Boolean).map((l) => {
  const c = englishToCron(l);
  return `${c.padEnd(16)}  # ${l}`;
}).join('\n');

// ---------- type inference shared by the JSON code generators ----------
type Ty = { k: 'str' | 'int' | 'float' | 'bool' | 'null' | 'any' } | { k: 'arr'; of: Ty } | { k: 'obj'; name: string; fields: { key: string; ty: Ty; optional: boolean; nullable: boolean }[] } | { k: 'union'; of: Ty[] };
const pascal = (s: string) => (s.replace(/[^A-Za-z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : '')).replace(/^./, (c) => c.toUpperCase()) || 'Item').replace(/^(\d)/, '_$1');
const singular = (s: string) => (/ies$/i.test(s) ? s.slice(0, -3) + 'y' : /(ss|us)$/i.test(s) ? `${s}Item` : /ses$/i.test(s) ? s.slice(0, -2) : /s$/i.test(s) && s.length > 1 ? s.slice(0, -1) : `${s}Item`);

function infer(root: unknown, rootName: string): { top: Ty; objects: Extract<Ty, { k: 'obj' }>[] } {
  const objects: Extract<Ty, { k: 'obj' }>[] = [];
  const used = new Set<string>();
  const name = (h: string) => { const b = pascal(h); let x = b, i = 2; while (used.has(x)) x = `${b}${i++}`; used.add(x); return x; };
  const go = (vals: unknown[], hint: string): Ty => {
    const nn = vals.filter((v) => v !== null && v !== undefined);
    if (!nn.length) return { k: vals.length ? 'null' : 'any' };
    const kinds: Ty[] = [];
    const objs = nn.filter(isObj), arrs = nn.filter(Array.isArray);
    if (nn.some((v) => typeof v === 'string')) kinds.push({ k: 'str' });
    const nums = nn.filter((v) => typeof v === 'number') as number[];
    if (nums.length) kinds.push({ k: nums.every(Number.isInteger) ? 'int' : 'float' });
    if (nn.some((v) => typeof v === 'boolean')) kinds.push({ k: 'bool' });
    if (objs.length) {
      const o: Extract<Ty, { k: 'obj' }> = { k: 'obj', name: name(hint), fields: [] };
      const keys: string[] = [];
      for (const x of objs) for (const key of Object.keys(x)) if (!keys.includes(key)) keys.push(key);
      for (const key of keys) {
        const present = objs.filter((x) => key in x).map((x) => x[key]);
        o.fields.push({ key, ty: go(present, key), optional: present.length < objs.length, nullable: present.some((v) => v === null) });
      }
      objects.push(o);
      kinds.push(o);
    }
    if (arrs.length) kinds.push({ k: 'arr', of: go((arrs as unknown[][]).flat(), singular(hint)) });
    return kinds.length === 1 ? kinds[0] : { k: 'union', of: kinds };
  };
  const top = go([root], rootName);
  return { top, objects };
}

// ---------- JSON -> Zod ----------
export function jsonToZod(s: string, root = 'Root'): string {
  const d = json(s);
  const z = (t: Ty, ind: string): string => {
    switch (t.k) {
      case 'str': return 'z.string()';
      case 'int': return 'z.number().int()';
      case 'float': return 'z.number()';
      case 'bool': return 'z.boolean()';
      case 'null': return 'z.null()';
      case 'any': return 'z.unknown()';
      case 'arr': return `z.array(${z(t.of, ind)})`;
      case 'union': return `z.union([${t.of.map((x) => z(x, ind)).join(', ')}])`;
      case 'obj': return `z.object({\n${t.fields.map((f) => `${ind}  ${/^[A-Za-z_$][\w$]*$/.test(f.key) ? f.key : q(f.key)}: ${z(f.ty, `${ind}  `)}${f.nullable && f.ty.k !== 'null' ? '.nullable()' : ''}${f.optional ? '.optional()' : ''},`).join('\n')}\n${ind}})`;
    }
  };
  const { top } = infer(d, root);
  const n = pascal(root);
  return `import { z } from 'zod';\n\nexport const ${n}Schema = ${z(top, '')};\n\nexport type ${n} = z.infer<typeof ${n}Schema>;`;
}

// ---------- JSON -> Python dataclasses ----------
const PY_KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
const snake = (s: string) => {
  let x = s.replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase() || 'field';
  if (/^\d/.test(x)) x = `f_${x}`;
  return PY_KW.has(x) ? `${x}_` : x;
};
export function jsonToPython(s: string, root = 'Root'): string {
  const d = json(s);
  const { top, objects } = infer(d, root);
  const imports = new Set<string>();
  const py = (t: Ty): string => {
    switch (t.k) {
      case 'str': return 'str';
      case 'int': return 'int';
      case 'float': return 'float';
      case 'bool': return 'bool';
      case 'null': imports.add('Any'); return 'Any';
      case 'any': imports.add('Any'); return 'Any';
      case 'arr': imports.add('List'); return `List[${py(t.of)}]`;
      case 'union': imports.add('Union'); return `Union[${t.of.map(py).join(', ')}]`;
      case 'obj': return t.name;
    }
  };
  const classes = objects.map((o) => {
    const fs = o.fields.map((f) => {
      const base = py(f.ty);
      const opt = f.optional || f.nullable;
      if (opt) imports.add('Optional');
      const ty = opt && base !== 'Any' ? `Optional[${base}]` : base;
      const id = snake(f.key);
      return { line: `    ${id}: ${ty}${opt ? ' = None' : ''}${id !== f.key ? `  # JSON key: ${q(f.key)}` : ''}`, opt };
    });
    const sorted = [...fs.filter((f) => !f.opt), ...fs.filter((f) => f.opt)];
    return `@dataclass\nclass ${o.name}:\n${sorted.length ? sorted.map((f) => f.line).join('\n') : '    pass'}`;
  });
  const alias = top.k === 'obj' ? '' : `\n\n${pascal(root)} = ${py(top)}`;
  const head = ['from dataclasses import dataclass', imports.size ? `from typing import ${[...imports].sort().join(', ')}` : ''].filter(Boolean).join('\n');
  return `${head}\n\n\n${classes.join('\n\n\n')}${alias}`.trim();
}

// ---------- JSON -> C# ----------
export function jsonToCsharp(s: string, root = 'Root'): string {
  const d = json(s);
  const { top, objects } = infer(d, root);
  const cs = (t: Ty): string => {
    switch (t.k) {
      case 'str': return 'string';
      case 'int': return 'long';
      case 'float': return 'double';
      case 'bool': return 'bool';
      case 'null': case 'any': case 'union': return 'object';
      case 'arr': return `List<${cs(t.of)}>`;
      case 'obj': return t.name;
    }
  };
  const valueType = (t: Ty) => t.k === 'int' || t.k === 'float' || t.k === 'bool';
  const classes = [...objects].reverse().map((o) => {
    const used = new Set<string>();
    const props = o.fields.map((f) => {
      let p = pascal(f.key);
      if (p === o.name) p = `${p}Value`;
      let x = p, i = 2; while (used.has(x)) x = `${p}${i++}`; used.add(x);
      const base = cs(f.ty);
      const nullable = f.optional || f.nullable || f.ty.k === 'null' || f.ty.k === 'any';
      const ty = nullable ? `${base}?` : base;
      const init = !nullable && !valueType(f.ty) ? (f.ty.k === 'arr' ? ' = new();' : f.ty.k === 'str' ? ' = "";' : f.ty.k === 'obj' ? ' = new();' : '') : '';
      return `    [JsonPropertyName(${q(f.key)})]\n    public ${ty} ${x} { get; set; }${init}`;
    });
    return `public class ${o.name}\n{\n${props.join('\n\n')}\n}`;
  });
  if (top.k !== 'obj' && !(top.k === 'arr' && top.of.k === 'obj')) classes.push(`// Root value type: ${cs(top)}`);
  return ['using System.Collections.Generic;', 'using System.Text.Json.Serialization;', '', ...classes.flatMap((c, i) => (i ? ['', c] : [c]))].join('\n');
}

// ---------- IPv6 ----------
function ipv6Groups(input: string): { groups: number[]; zone: string; prefix: string } {
  let s = input.trim().replace(/^\[|\]$/g, '');
  let prefix = '', zone = '';
  const pm = s.match(/\/(\d{1,3})$/);
  if (pm) { if (Number(pm[1]) > 128) throw new Error(`/${pm[1]} is not a valid IPv6 prefix length (0–128).`); prefix = `/${pm[1]}`; s = s.slice(0, -pm[0].length); }
  const zm = s.match(/%[\w.-]+$/);
  if (zm) { zone = zm[0]; s = s.slice(0, -zm[0].length); }
  const bad = () => new Error(`"${input.trim()}" is not a valid IPv6 address.`);
  if (!/^[0-9a-fA-F:.]+$/.test(s) || (s.match(/::/g) ?? []).length > 1 || /:::/.test(s)) throw bad();
  let tail: number[] = [];
  const v4 = s.match(/(?:^|:)(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (v4) {
    const o = v4[1].split('.').map(Number);
    if (o.some((x) => x > 255)) throw bad();
    tail = [(o[0] << 8) | o[1], (o[2] << 8) | o[3]];
    s = s.slice(0, s.length - v4[1].length);
    if (s.endsWith(':') && !s.endsWith('::')) s = s.slice(0, -1);
  }
  const parse = (part: string) => (part === '' ? [] : part.split(':').map((g) => { if (!/^[0-9a-fA-F]{1,4}$/.test(g)) throw bad(); return parseInt(g, 16); }));
  let groups: number[];
  if (s.includes('::')) {
    const [a, b] = s.split('::');
    const left = parse(a), right = [...parse(b), ...tail];
    const fill = 8 - left.length - right.length;
    if (fill < 1) throw bad();
    groups = [...left, ...Array(fill).fill(0), ...right];
  } else groups = [...parse(s), ...tail];
  if (groups.length !== 8) throw bad();
  return { groups, zone, prefix };
}
export function ipv6Expand(s: string): string {
  return lines(s).map((l) => l.trim()).filter(Boolean).map((l) => {
    const { groups, zone, prefix } = ipv6Groups(l);
    return groups.map((g) => g.toString(16).padStart(4, '0')).join(':') + zone + prefix;
  }).join('\n');
}
export function ipv6Compress(s: string): string {
  return lines(s).map((l) => l.trim()).filter(Boolean).map((l) => {
    const { groups, zone, prefix } = ipv6Groups(l);
    let best = -1, bestLen = 0;
    for (let i = 0; i < 8;) {
      if (groups[i] !== 0) { i++; continue; }
      let j = i; while (j < 8 && groups[j] === 0) j++;
      if (j - i > bestLen) { best = i; bestLen = j - i; }
      i = j;
    }
    const hex = groups.map((g) => g.toString(16));
    const out = bestLen >= 2 ? `${hex.slice(0, best).join(':')}::${hex.slice(best + bestLen).join(':')}` : hex.join(':');
    return out + zone + prefix;
  }).join('\n');
}

// ---------- curl ----------
export interface CurlRequest { url: string; method: string; headers: [string, string][]; body?: string; form?: [string, string][]; user?: string; insecure: boolean }
export function parseCurl(cmd: string): CurlRequest {
  const toks = shellSplit(cmd.trim());
  if (toks[0] !== 'curl') throw new Error('Paste a command that starts with curl.');
  const r: CurlRequest = { url: '', method: '', headers: [], insecure: false };
  const data: string[] = [];
  let get = false, json = false;
  const valueFlags = new Set(['-X', '--request', '-H', '--header', '-d', '--data', '--data-raw', '--data-binary', '--data-ascii', '--data-urlencode', '--json', '-u', '--user', '-A', '--user-agent',
    '-b', '--cookie', '-e', '--referer', '-F', '--form', '--form-string', '--url', '-o', '--output', '-m', '--max-time', '--connect-timeout', '-x', '--proxy', '-w', '--write-out', '--retry', '-T', '--upload-file', '--resolve', '-c', '--cookie-jar', '--cacert', '--cert', '--key']);
  for (let i = 1; i < toks.length; i++) {
    let t = toks[i], v: string | undefined;
    if (t.startsWith('--') && t.includes('=') && valueFlags.has(t.slice(0, t.indexOf('=')))) { v = t.slice(t.indexOf('=') + 1); t = t.slice(0, t.indexOf('=')); }
    else if (/^-[A-Za-z]\S+$/.test(t) && valueFlags.has(t.slice(0, 2))) { v = t.slice(2); t = t.slice(0, 2); }
    if (valueFlags.has(t) && v === undefined) v = toks[++i] ?? '';
    switch (t) {
      case '-X': case '--request': r.method = v!.toUpperCase(); break;
      case '-H': case '--header': { const k = v!.indexOf(':'); if (k > 0) r.headers.push([v!.slice(0, k).trim(), v!.slice(k + 1).trim()]); break; }
      case '-d': case '--data': case '--data-raw': case '--data-binary': case '--data-ascii': data.push(v!); break;
      case '--data-urlencode': { const k = v!.indexOf('='); data.push(k >= 0 ? `${v!.slice(0, k)}=${encodeURIComponent(v!.slice(k + 1))}` : encodeURIComponent(v!)); break; }
      case '--json': data.push(v!); json = true; break;
      case '-u': case '--user': r.user = v; break;
      case '-A': case '--user-agent': r.headers.push(['User-Agent', v!]); break;
      case '-b': case '--cookie': r.headers.push(['Cookie', v!]); break;
      case '-e': case '--referer': r.headers.push(['Referer', v!]); break;
      case '-F': case '--form': case '--form-string': { const k = v!.indexOf('='); (r.form ??= []).push([v!.slice(0, k), v!.slice(k + 1)]); break; }
      case '-G': case '--get': get = true; break;
      case '-k': case '--insecure': r.insecure = true; break;
      case '-I': case '--head': r.method = 'HEAD'; break;
      case '--url': r.url = v!; break;
      default: if (!t.startsWith('-') && !r.url) r.url = t;
    }
  }
  if (!r.url) throw new Error('No URL found in the curl command.');
  if (!/^[a-z]+:\/\//i.test(r.url)) r.url = `http://${r.url}`;
  if (json) {
    if (!r.headers.some(([k]) => k.toLowerCase() === 'content-type')) r.headers.push(['Content-Type', 'application/json']);
    if (!r.headers.some(([k]) => k.toLowerCase() === 'accept')) r.headers.push(['Accept', 'application/json']);
  }
  if (data.length) {
    if (get) r.url += (r.url.includes('?') ? '&' : '?') + data.join('&');
    else {
      r.body = data.join('&');
      if (!json && !r.headers.some(([k]) => k.toLowerCase() === 'content-type')) r.headers.push(['Content-Type', 'application/x-www-form-urlencoded']);
    }
  }
  r.method ||= r.body !== undefined || r.form ? 'POST' : 'GET';
  return r;
}
const isJsonBody = (r: CurlRequest) => {
  if (r.body === undefined) return false;
  const ct = r.headers.find(([k]) => k.toLowerCase() === 'content-type')?.[1] ?? '';
  if (!/json/i.test(ct)) return false;
  try { JSON.parse(r.body); return true; } catch { return false; }
};
export function curlToFetch(s: string): string {
  const r = parseCurl(s);
  const headers = [...r.headers];
  if (r.user) headers.push(['Authorization', `__BASIC__${r.user}`]);
  const opts: string[] = [];
  if (r.method !== 'GET') opts.push(`  method: ${q(r.method)},`);
  if (headers.length) opts.push('  headers: {', ...headers.map(([k, v]) => `    ${q(k)}: ${v.startsWith('__BASIC__') ? `'Basic ' + btoa(${q(v.slice(9))})` : q(v)},`), '  },');
  const pre: string[] = [];
  if (r.form) { pre.push('const form = new FormData();', ...r.form.map(([k, v]) => (v.startsWith('@') ? `form.append(${q(k)}, fileInput.files[0]); // was ${v}` : `form.append(${q(k)}, ${q(v)});`)), ''); opts.push('  body: form,'); }
  else if (r.body !== undefined) opts.push(isJsonBody(r) ? `  body: JSON.stringify(${JSON.stringify(JSON.parse(r.body), null, 2).replace(/\n/g, '\n  ')}),` : `  body: ${q(r.body)},`);
  const accept = r.headers.find(([k]) => k.toLowerCase() === 'accept')?.[1] ?? '';
  const read = /json/.test(accept) || isJsonBody(r) ? 'json' : 'text';
  const note = r.insecure ? '// Note: curl -k (skip TLS checks) has no fetch equivalent.\n' : '';
  return `${note}${pre.join('\n')}${pre.length ? '\n' : ''}const response = await fetch(${q(r.url)}${opts.length ? `, {\n${opts.join('\n')}\n}` : ''});\nconst data = await response.${read}();\nconsole.log(response.status, data);`;
}
const pyLit = (v: unknown, ind = ''): string => {
  if (v === null) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'number' || typeof v === 'string') return JSON.stringify(v);
  const i2 = `${ind}    `;
  if (Array.isArray(v)) return v.length ? `[\n${v.map((x) => i2 + pyLit(x, i2)).join(',\n')},\n${ind}]` : '[]';
  const e = Object.entries(v as Record<string, unknown>);
  return e.length ? `{\n${e.map(([k, x]) => `${i2}${JSON.stringify(k)}: ${pyLit(x, i2)}`).join(',\n')},\n${ind}}` : '{}';
};
export function curlToPython(s: string): string {
  const r = parseCurl(s);
  const out = ['import requests', ''];
  const args = [q(r.url)];
  const jsonBody = isJsonBody(r);
  const headers = jsonBody ? r.headers.filter(([k]) => k.toLowerCase() !== 'content-type') : r.headers;
  if (headers.length) { out.push(`headers = ${pyLit(Object.fromEntries(headers))}`, ''); args.push('headers=headers'); }
  if (r.form) {
    const files = r.form.filter(([, v]) => v.startsWith('@')), fields = r.form.filter(([, v]) => !v.startsWith('@'));
    if (fields.length) { out.push(`data = ${pyLit(Object.fromEntries(fields))}`, ''); args.push('data=data'); }
    if (files.length) { out.push(`files = {\n${files.map(([k, v]) => `    ${q(k)}: open(${q(v.slice(1).split(';')[0])}, "rb"),`).join('\n')}\n}`, ''); args.push('files=files'); }
  } else if (r.body !== undefined) {
    if (jsonBody) { out.push(`json_data = ${pyLit(JSON.parse(r.body))}`, ''); args.push('json=json_data'); }
    else { out.push(`data = ${q(r.body)}`, ''); args.push('data=data'); }
  }
  if (r.user) { const k = r.user.indexOf(':'); args.push(`auth=(${q(k >= 0 ? r.user.slice(0, k) : r.user)}, ${q(k >= 0 ? r.user.slice(k + 1) : '')})`); }
  if (r.insecure) args.push('verify=False');
  const m = r.method.toLowerCase();
  const call = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'].includes(m) ? `requests.${m}(${args.join(', ')})` : `requests.request(${q(r.method)}, ${args.join(', ')})`;
  out.push(`response = ${call}`, 'print(response.status_code)', 'print(response.text)');
  return out.join('\n');
}

// ---------- HTML table -> CSV ----------
const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decodeEntities = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => (e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e.toLowerCase()] ?? m));
const csvCell = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
export function htmlTableToCsv(s: string): string {
  const tables = s.match(/<table[\s\S]*?<\/table>/gi) ?? (/<tr[\s>]/i.test(s) ? [s] : []);
  if (!tables.length) throw new Error('No <table> or <tr> rows found. Paste the HTML source of the table.');
  return tables.map((tb) => (tb.match(/<tr[\s>][\s\S]*?(?=<tr[\s>]|<\/table>|$)/gi) ?? []).map((tr) => {
    const cells: string[] = [];
    for (const m of tr.matchAll(/<(td|th)([^>]*)>([\s\S]*?)(?=<\/?(?:td|th|tr)[\s>]|<\/table>|$)/gi)) {
      const text = decodeEntities(m[3].replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')).replace(/[ \t\r\n]*\n[ \t\r\n]*/g, '\n').replace(/[ \t]+/g, ' ').trim();
      const span = Number(m[2].match(/colspan\s*=\s*["']?(\d+)/i)?.[1] ?? 1);
      cells.push(csvCell(text), ...Array(Math.max(0, Math.min(span, 100) - 1)).fill(''));
    }
    return cells.join(',');
  }).filter((r) => r !== '').join('\n')).join('\n\n');
}

// ---------- ISO 8601 durations ----------
const UNITS: [string, number][] = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]];
export function isoDuration(s: string): string {
  return lines(s).map((l) => l.trim()).filter(Boolean).map((raw) => {
    const m = raw.toUpperCase().match(/^(-)?P(?:(\d+(?:[.,]\d+)?)Y)?(?:(\d+(?:[.,]\d+)?)M)?(?:(\d+(?:[.,]\d+)?)W)?(?:(\d+(?:[.,]\d+)?)D)?(?:T(?:(\d+(?:[.,]\d+)?)H)?(?:(\d+(?:[.,]\d+)?)M)?(?:(\d+(?:[.,]\d+)?)S)?)?$/);
    if (m && raw.length > 1 && !/T$/i.test(raw) && m.slice(2).some(Boolean)) {
      const vals = m.slice(2).map((x) => (x ? Number(x.replace(',', '.')) : 0));
      const parts = vals.map((v, i) => (v ? `${v} ${UNITS[i][0]}${v === 1 ? '' : 's'}` : '')).filter(Boolean);
      const secs = vals.reduce((a, v, i) => a + v * UNITS[i][1], 0);
      const approx = vals[0] || vals[1] ? ' (years counted as 365 days, months as 30 days)' : '';
      return `${raw} → ${m[1] ? 'minus ' : ''}${parts.join(', ')}\nTotal: ${m[1] ? '-' : ''}${+secs.toFixed(3)} seconds = ${+(secs / 60).toFixed(4)} minutes = ${+(secs / 3600).toFixed(4)} hours${approx}`;
    }
    const num = raw.match(/^(-)?(\d+(?:\.\d+)?)\s*(s|sec|secs|seconds?|m|min|mins|minutes?|h|hr|hrs|hours?|d|days?)?$/i);
    if (num) {
      const mult = /^m/i.test(num[3] ?? '') ? 60 : /^h/i.test(num[3] ?? '') ? 3600 : /^d/i.test(num[3] ?? '') ? 86400 : 1;
      let rest = Number(num[2]) * mult;
      const d = Math.floor(rest / 86400); rest -= d * 86400;
      const h = Math.floor(rest / 3600); rest -= h * 3600;
      const mi = Math.floor(rest / 60); rest = +(rest - mi * 60).toFixed(3);
      const time = `${h ? `${h}H` : ''}${mi ? `${mi}M` : ''}${rest ? `${rest}S` : ''}`;
      const iso = `${num[1] ?? ''}P${d ? `${d}D` : ''}${time ? `T${time}` : ''}`;
      return `${raw} → ${iso === 'P' || iso === '-P' ? 'PT0S' : iso}`;
    }
    throw new Error(`"${raw}" is not an ISO 8601 duration such as PT1H30M, or a number of seconds.`);
  }).join('\n\n');
}

// ---------- JSON Lines ----------
export function jsonlToJson(s: string): string {
  const out: unknown[] = [];
  lines(s).forEach((l, i) => {
    if (!l.trim()) return;
    try { out.push(JSON.parse(l)); } catch (e) { throw new Error(`Line ${i + 1} is not valid JSON: ${(e as Error).message}`); }
  });
  return JSON.stringify(out, null, 2);
}

export const devExtraOps: Record<string, TextOp> = {
  'csv-to-sql-insert': (s, o) => csvToSqlInsert(s, String(o.table ?? 'my_table')),
  'json-to-sql-insert': (s, o) => jsonToSqlInsert(s, String(o.table ?? 'my_table')),
  'http-status': (s) => httpStatus(s),
  'mime-lookup': (s) => mimeLookup(s),
  'user-agent-parse': (s) => userAgent(s),
  'robots-txt': (s) => robotsTxt(s),
  'meta-tags': (s) => metaTags(s),
  'og-tags': (s) => ogTags(s),
  'htaccess-redirects': (s) => htaccessRedirects(s),
  'nginx-redirects': (s) => nginxRedirects(s),
  gitignore: (s) => gitignore(s),
  'docker-run-to-compose': (s) => dockerRunToCompose(s),
  'svg-to-data-uri': (s) => svgToDataUri(s),
  'markdown-table-format': (s) => formatMarkdownTable(s),
  'markdown-to-text': (s) => markdownToText(s),
  'cron-generate': (s) => cronGenerate(s),
  'json-to-zod': (s) => jsonToZod(s),
  'json-to-python': (s) => jsonToPython(s),
  'json-to-csharp': (s) => jsonToCsharp(s),
  'ipv6-expand': (s) => ipv6Expand(s),
  'ipv6-compress': (s) => ipv6Compress(s),
  'curl-to-fetch': (s) => curlToFetch(s),
  'curl-to-python': (s) => curlToPython(s),
  'html-table-to-csv': (s) => htmlTableToCsv(s),
  'iso-duration': (s) => isoDuration(s),
  'jsonl-to-json': (s) => jsonlToJson(s),
};
