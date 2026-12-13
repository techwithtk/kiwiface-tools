import { describe, it, expect } from 'vitest';
import {
  devExtraOps as o, csvToSqlInsert, jsonToSqlInsert, httpStatus, mimeLookup, parseUserAgent, robotsTxt, metaTags, ogTags, htaccessRedirects, nginxRedirects, gitignore,
  shellSplit, dockerRunToCompose, svgToDataUri, formatMarkdownTable, markdownToText, englishToCron, jsonToZod, jsonToPython, jsonToCsharp, ipv6Expand, ipv6Compress,
  parseCurl, curlToFetch, curlToPython, htmlTableToCsv, isoDuration, jsonlToJson,
} from './devextra';

describe('dev extra ops', () => {
  it('csv and json to SQL inserts', () => {
    expect(csvToSqlInsert('First Name,age,note\nAna,30,"It\'s ok"\nBen,,007')).toBe(
      "INSERT INTO my_table (first_name, age, note) VALUES ('Ana', 30, 'It''s ok');\nINSERT INTO my_table (first_name, age, note) VALUES ('Ben', NULL, '007');");
    expect(jsonToSqlInsert('[{"id":1,"ok":true,"tags":["a"]},{"id":2,"name":null}]', 'users')).toBe(
      "INSERT INTO users (id, ok, tags, name) VALUES (1, TRUE, '[\"a\"]', NULL);\nINSERT INTO users (id, ok, tags, name) VALUES (2, NULL, NULL, NULL);");
    expect(() => csvToSqlInsert('only,header')).toThrow(/header row/);
  });
  it('http status lookup', () => {
    expect(httpStatus('404')).toMatch(/^404 Not Found \(Client error\)\n/);
    expect(httpStatus('299')).toMatch(/not a standard status code/);
    expect(httpStatus('teapot')).toMatch(/^418 I'm a teapot/);
    expect(httpStatus('')).toBe('');
  });
  it('mime lookup both ways', () => {
    expect(mimeLookup('.png\nreport.PDF\nfoo')).toBe('.png → image/png\n.pdf → application/pdf\n.foo → unknown (servers usually fall back to application/octet-stream)');
    expect(mimeLookup('image/jpeg')).toBe('image/jpeg → .jpg, .jpeg');
  });
  it('parses user agents', () => {
    const chrome = parseUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    expect(chrome).toMatchObject({ browser: 'Chrome', version: '120.0.0.0', os: 'Windows 10 or 11', engine: 'Blink', device: 'Desktop', bot: false });
    const safari = parseUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1');
    expect(safari).toMatchObject({ browser: 'Safari', version: '17.2', os: 'iOS 17.2', engine: 'WebKit', device: 'Mobile' });
    expect(parseUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.2210.91').browser).toBe('Microsoft Edge');
    expect(parseUserAgent('Mozilla/5.0 (X11; Linux x86_64; rv:121.0) Gecko/20100101 Firefox/121.0')).toMatchObject({ browser: 'Firefox', os: 'Linux', engine: 'Gecko' });
    expect(parseUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)')).toMatchObject({ browser: 'Googlebot', bot: true, device: 'Bot or crawler' });
  });
  it('robots.txt', () => {
    expect(robotsTxt('/admin/\n+/admin/public/\nhttps://example.com/sitemap.xml')).toBe('User-agent: *\nDisallow: /admin/\nAllow: /admin/public/\n\nSitemap: https://example.com/sitemap.xml');
    expect(robotsTxt('block-ai')).toMatch(/^User-agent: \*\nAllow: \/\n\n# AI training[\s\S]*User-agent: GPTBot[\s\S]*Disallow: \/$/);
    expect(robotsTxt('block-all\n/x')).toBe('User-agent: *\nDisallow: /');
    expect(() => robotsTxt('nonsense here')).toThrow(/Could not read/);
  });
  it('meta and Open Graph tags', () => {
    const m = metaTags('Title: Kiwi & Co\nDescription: Fresh fruit delivered to your door every week, picked ripe.\nURL: https://kiwi.example/\nImage: https://kiwi.example/card.png\nTwitter: kiwico');
    expect(m).toContain('<title>Kiwi &amp; Co</title>');
    expect(m).toContain('<link rel="canonical" href="https://kiwi.example/">');
    expect(m).toContain('<meta property="og:image" content="https://kiwi.example/card.png">');
    expect(m).toContain('<meta name="twitter:card" content="summary_large_image">');
    expect(m).toContain('<meta name="twitter:site" content="@kiwico">');
    expect(metaTags(`Title: ${'x'.repeat(70)}`)).toMatch(/^<!-- Title is 70 characters/);
    const og = ogTags('Title: Hi\nImage: /card.png');
    expect(og).toMatch(/^<!-- og:image should be an absolute/);
    expect(og).toContain('<meta property="og:type" content="website">');
    expect(() => ogTags('nothing useful')).toThrow();
  });
  it('redirect generators', () => {
    expect(htaccessRedirects('/old /new\nhttps://site.com/a.html, https://site.com/b 302')).toBe('Redirect 301 /old /new\nRedirect 302 /a.html https://site.com/b');
    expect(htaccessRedirects('/page.php?id=5 -> /page/5')).toBe('# Paths with a query string need mod_rewrite\nRewriteEngine On\nRewriteCond %{QUERY_STRING} ^id=5$\nRewriteRule ^page\\.php$ /page/5? [R=301,L]');
    expect(nginxRedirects('/old /new')).toBe('location = /old {\n    return 301 /new;\n}');
    expect(() => htaccessRedirects('/only')).toThrow(/needs an old path/);
  });
  it('gitignore templates', () => {
    const g = gitignore('node, macos\nnode js unknownthing');
    expect(g.startsWith('# Node.js\nnode_modules/')).toBe(true);
    expect(g).toContain('# macOS\n.DS_Store');
    expect(g.match(/# Node\.js/g)).toHaveLength(1);
    expect(g).toContain('# Unknown template: unknownthing');
  });
  it('shell splitting', () => {
    expect(shellSplit(`curl -H 'A: b c' "x \\"y\\"" a\\ b \\\n  --flag $'l1\\nl2'`)).toEqual(['curl', '-H', 'A: b c', 'x "y"', 'a b', '--flag', 'l1\nl2']);
    expect(() => shellSplit("echo 'oops")).toThrow(/Unclosed/);
  });
  it('docker run to compose', () => {
    const y = dockerRunToCompose('docker run -d --name web -p 8080:80 -v ./site:/usr/share/nginx/html:ro -v data:/data -e TZ=UTC --restart unless-stopped -it nginx:1.25 nginx -g "daemon off;"');
    expect(y).toBe([
      'services:', '  web:', '    image: nginx:1.25', '    container_name: web', '    restart: unless-stopped', '    ports:', '      - "8080:80"', '    volumes:',
      '      - "./site:/usr/share/nginx/html:ro"', '      - "data:/data"', '    environment:', '      - "TZ=UTC"', '    stdin_open: true', '    tty: true',
      '    command: ["nginx", "-g", "daemon off;"]', '', 'volumes:', '  data:',
    ].join('\n'));
    expect(() => dockerRunToCompose('ls -la')).toThrow(/docker run/);
  });
  it('svg to data uri', () => {
    const r = svgToDataUri('<svg viewBox="0 0 1 1"><path fill="#f00" d="M0 0h1v1z"/></svg>');
    expect(r).toContain("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3Cpath fill='%23f00' d='M0 0h1v1z'/%3E%3C/svg%3E");
    expect(r).toContain('data:image/svg+xml;base64,PHN2ZyB4bWxucz0i');
    expect(() => svgToDataUri('<div/>')).toThrow(/<svg/);
  });
  it('markdown table formatter and plain text', () => {
    expect(formatMarkdownTable('Intro\n|a|bbb|\n|:-|-:|\n|cccc|d|')).toBe('Intro\n| a    | bbb |\n| :--- | --: |\n| cccc |   d |');
    expect(markdownToText('# Title\n\nSome **bold** and _italic_ with [a link](http://x.y) and `code`.\n\n- item one\n> quote\n\n```js\nlet x = 1;\n```'))
      .toBe('Title\n\nSome bold and italic with a link and code.\n\n• item one\nquote\n\nlet x = 1;');
  });
  it('english to cron', () => {
    expect(englishToCron('every minute')).toBe('* * * * *');
    expect(englishToCron('every 15 minutes')).toBe('*/15 * * * *');
    expect(englishToCron('every 2 hours')).toBe('0 */2 * * *');
    expect(englishToCron('every day at 9am')).toBe('0 9 * * *');
    expect(englishToCron('every weekday at 6:30 pm')).toBe('30 18 * * 1-5');
    expect(englishToCron('every monday and friday at 08:15')).toBe('15 8 * * 1,5');
    expect(englishToCron('on the 1st of every month at noon')).toBe('0 12 1 * *');
    expect(englishToCron('every year on january 15 at midnight')).toBe('0 0 15 1 *');
    expect(englishToCron('every sunday')).toBe('0 0 * * 0');
    expect(() => englishToCron('whenever you like')).toThrow(/Could not understand/);
    expect(o['cron-generate']('every 5 minutes', {})).toBe('*/5 * * * *       # every 5 minutes');
  });
  const SAMPLE = '{"id":1,"full name":"A","price":2.5,"tags":["x"],"owner":{"email":"e"},"items":[{"sku":"a"},{"sku":"b","qty":2}],"note":null}';
  it('json to zod', () => {
    const z = jsonToZod(SAMPLE);
    expect(z).toContain("import { z } from 'zod';");
    expect(z).toContain('id: z.number().int(),');
    expect(z).toContain('"full name": z.string(),');
    expect(z).toContain('price: z.number(),');
    expect(z).toContain('tags: z.array(z.string()),');
    expect(z).toContain('qty: z.number().int().optional(),');
    expect(z).toContain('note: z.null(),');
    expect(z).toContain('export type Root = z.infer<typeof RootSchema>;');
  });
  it('json to python dataclasses', () => {
    const p = jsonToPython(SAMPLE);
    expect(p).toContain('from dataclasses import dataclass');
    expect(p).toContain('from typing import Any, List, Optional');
    expect(p.indexOf('class Owner:')).toBeLessThan(p.indexOf('class Root:'));
    expect(p).toContain('    full_name: str  # JSON key: "full name"');
    expect(p).toContain('    items: List[Item]');
    expect(p).toMatch(/class Item:\n {4}sku: str\n {4}qty: Optional\[int\] = None/);
    expect(p).toContain('    note: Any = None');
  });
  it('json to C#', () => {
    const c = jsonToCsharp(SAMPLE);
    expect(c).toContain('using System.Text.Json.Serialization;');
    expect(c.indexOf('public class Root')).toBeLessThan(c.indexOf('public class Owner'));
    expect(c).toContain('    [JsonPropertyName("full name")]\n    public string FullName { get; set; } = "";');
    expect(c).toContain('    public long Id { get; set; }');
    expect(c).toContain('    public List<Item> Items { get; set; } = new();');
    expect(c).toContain('    public long? Qty { get; set; }');
    expect(c).toContain('    public object? Note { get; set; }');
  });
  it('ipv6 expand and compress', () => {
    expect(ipv6Expand('2001:db8::1')).toBe('2001:0db8:0000:0000:0000:0000:0000:0001');
    expect(ipv6Expand('::ffff:192.0.2.1')).toBe('0000:0000:0000:0000:0000:ffff:c000:0201');
    expect(ipv6Expand('fe80::1%eth0\n2001:db8::/32')).toBe('fe80:0000:0000:0000:0000:0000:0000:0001%eth0\n2001:0db8:0000:0000:0000:0000:0000:0000/32');
    expect(ipv6Compress('2001:0DB8:0000:0000:0000:0000:0000:0001')).toBe('2001:db8::1');
    expect(ipv6Compress('2001:db8:0:0:1:0:0:1')).toBe('2001:db8::1:0:0:1');
    expect(ipv6Compress('2001:db8:0:1:1:1:1:1')).toBe('2001:db8:0:1:1:1:1:1');
    expect(ipv6Compress('0:0:0:0:0:0:0:0')).toBe('::');
    expect(() => ipv6Expand('1::2::3')).toThrow(/not a valid IPv6/);
    expect(() => ipv6Expand('12345::')).toThrow(/not a valid IPv6/);
  });
  it('curl parsing and conversion', () => {
    const cmd = `curl -X POST https://api.example.com/v1/items \\\n  -H 'Content-Type: application/json' \\\n  -H "Authorization: Bearer abc" \\\n  -d '{"name":"kiwi","qty":2}'`;
    const r = parseCurl(cmd);
    expect(r).toMatchObject({ url: 'https://api.example.com/v1/items', method: 'POST', body: '{"name":"kiwi","qty":2}' });
    const f = curlToFetch(cmd);
    expect(f).toContain('const response = await fetch("https://api.example.com/v1/items", {\n  method: "POST",');
    expect(f).toContain('"Authorization": "Bearer abc",');
    expect(f).toContain('body: JSON.stringify({\n    "name": "kiwi",\n    "qty": 2\n  }),');
    expect(curlToFetch('curl example.com')).toBe('const response = await fetch("http://example.com");\nconst data = await response.text();\nconsole.log(response.status, data);');
    const p = curlToPython(cmd);
    expect(p).toContain('headers = {\n    "Authorization": "Bearer abc",\n}');
    expect(p).toContain('json_data = {\n    "name": "kiwi",\n    "qty": 2,\n}');
    expect(p).toContain('response = requests.post("https://api.example.com/v1/items", headers=headers, json=json_data)');
    expect(curlToPython('curl -u bob:secret -G https://x.io/s -d q=a -k')).toContain('requests.get("https://x.io/s?q=a", auth=("bob", "secret"), verify=False)');
    expect(parseCurl('curl -F name=x -F file=@a.png https://u.io').method).toBe('POST');
    expect(() => parseCurl('wget x')).toThrow(/starts with curl/);
  });
  it('html table to csv', () => {
    expect(htmlTableToCsv('<table><thead><tr><th>Name</th><th>Note</th></tr></thead><tbody><tr><td><b>Ana</b></td><td>a, b &amp; c</td></tr><tr><td colspan="2">Total</td></tr></tbody></table>'))
      .toBe('Name,Note\nAna,"a, b & c"\nTotal,');
    expect(() => htmlTableToCsv('plain text')).toThrow(/No <table>/);
  });
  it('iso 8601 durations', () => {
    expect(isoDuration('PT1H30M')).toBe('PT1H30M → 1 hour, 30 minutes\nTotal: 5400 seconds = 90 minutes = 1.5 hours');
    expect(isoDuration('P1DT0.5S')).toMatch(/^P1DT0\.5S → 1 day, 0\.5 seconds\nTotal: 86400\.5 seconds/);
    expect(isoDuration('5400')).toBe('5400 → PT1H30M');
    expect(isoDuration('90061')).toBe('90061 → P1DT1H1M1S');
    expect(isoDuration('0')).toBe('0 → PT0S');
    expect(isoDuration('2h')).toBe('2h → PT2H');
    expect(() => isoDuration('PT')).toThrow();
    expect(() => isoDuration('banana')).toThrow();
  });
  it('json lines', () => {
    expect(jsonlToJson('{"a":1}\n\n{"a":2}\n')).toBe('[\n  {\n    "a": 1\n  },\n  {\n    "a": 2\n  }\n]');
    expect(() => jsonlToJson('{"a":1}\n{oops}')).toThrow(/Line 2/);
  });
});
