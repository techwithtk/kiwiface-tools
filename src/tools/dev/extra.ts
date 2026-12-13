import type { FaqItem, ToolDef } from '../types';
import { dev } from './helpers';

const LOCAL = 'Everything runs in your browser. Nothing you paste is uploaded, logged or stored on a server, so it is safe to use with private data, internal configuration and work under NDA. Paste your input or open a file, and the result updates as you type, ready to copy or download.';

interface U { slug: string; title: string; op: string; opts?: Record<string, unknown>; placeholder: string; ext?: string; accepts?: string[]; summary: string; keywords: string[]; about: string; faq: FaqItem[] }
const u = ({ op, opts, placeholder, ext = '.txt', about, accepts = ['.txt', 'text/plain'], ...x }: U): ToolDef =>
  dev({ ...x, accepts, params: { op, opts, placeholder, outputExt: ext }, body: `${about}\n\n${LOCAL}` });

const JSON_FILES = ['.json', 'application/json'];
const SAMPLE_JSON = '{\n  "id": 42,\n  "name": "Kiwi",\n  "active": true,\n  "price": 9.99,\n  "tags": ["fruit", "green"],\n  "owner": { "name": "Ana", "email": "ana@example.com" },\n  "orders": [{ "id": 1, "total": 20 }, { "id": 2, "total": 35.5, "note": "gift" }],\n  "deleted_at": null\n}';
const CURL = `curl -X POST https://api.example.com/v1/orders \\\n  -H 'Content-Type: application/json' \\\n  -H 'Authorization: Bearer YOUR_TOKEN' \\\n  -d '{"item":"kiwi","qty":3}'`;

export const extraDevTools: ToolDef[] = [
  // ---------- ID generators ----------
  dev({
    slug: 'ulid-generator', title: 'ULID Generator', engine: 'generator', params: { kind: 'ulid' },
    summary: 'Generate ULIDs: 26-character, time-sortable unique IDs in Crockford Base32. Up to 1,000 at a time.',
    keywords: ['ulid', 'ulid generator', 'sortable id', 'lexicographic id', 'unique id generator', 'crockford base32'],
    body: `A ULID (Universally Unique Lexicographically Sortable Identifier) is a 128-bit ID written as 26 characters, like 01ARYZ6S41TSV4RRFFQ69G5FAV. The first 10 characters encode the creation time in milliseconds and the last 16 are random, so IDs created later always sort after earlier ones, both as strings and as bytes.

That ordering makes ULIDs a good primary key: new rows go to the end of a database index instead of random places, which keeps inserts fast, and you can read the creation time straight from the ID. They use Crockford's Base32 alphabet, which leaves out I, L, O and U to avoid confusion, so ULIDs are URL-safe and easy to read aloud.

This generator uses your browser's cryptographically secure random number generator. Choose how many you need and click Generate. Nothing is sent to a server.`,
    faq: [
      { q: 'ULID or UUID v7?', a: 'Both are 128-bit and time-ordered. UUID v7 uses the standard 36-character UUID format that databases have a native type for; ULID is shorter (26 characters) and case-insensitive.' },
      { q: 'Are ULIDs created in the same millisecond ordered?', a: 'Not in this generator. IDs from the same millisecond share a time prefix and are ordered randomly among themselves.' },
    ],
  }),
  dev({
    slug: 'nanoid-generator', title: 'NanoID Generator', engine: 'generator', params: { kind: 'nanoid' },
    summary: 'Generate secure, URL-friendly NanoIDs: 21 random characters from A-Z, a-z, 0-9, _ and -. Up to 1,000 at a time.',
    keywords: ['nanoid', 'nano id generator', 'short unique id', 'url safe id', 'random id generator'],
    body: `NanoID is a popular format for short random IDs, like V1StGXR8_Z5jdHi6B-myT. Each ID is 21 characters drawn from a 64-character alphabet of letters, digits, underscore and hyphen, all safe in URLs, file names and HTML attributes without escaping.

21 characters carry about 126 bits of randomness, similar to a UUID v4's 122, so collisions are practically impossible, while the ID is 15 characters shorter than a UUID. That makes NanoIDs a good fit for public links, short slugs, session keys, React keys and document IDs.

This generator matches the default nanoid() output of the JavaScript library and uses your browser's cryptographically secure random source, with rejection sampling so every character is equally likely. Choose how many you need and click Generate.`,
    faq: [
      { q: 'How likely is a collision?', a: 'At 1,000 IDs per second, it would take around 41 million years to reach a 1% chance of a single collision.' },
      { q: 'Are NanoIDs sortable by time?', a: 'No. They are fully random. Use ULID or UUID v7 when you need time-ordered IDs.' },
    ],
  }),
  // ---------- SQL ----------
  u({
    slug: 'csv-to-sql-insert', title: 'CSV to SQL INSERT Statements', op: 'csv-to-sql-insert', ext: '.sql', accepts: ['.csv', 'text/csv'],
    placeholder: 'id,name,email,signup_date\n1,Ana,ana@example.com,2024-03-01\n2,Ben O\'Neil,ben@example.com,\n3,"Chen, Li",chen@example.com,2024-05-17',
    summary: 'Turn CSV rows into SQL INSERT statements. Header names become columns, numbers stay unquoted, blanks become NULL.',
    keywords: ['csv to sql', 'csv to insert statements', 'csv to sql insert', 'generate insert sql', 'import csv to database'],
    about: `Paste a CSV file with a header row and get one INSERT INTO statement per data row, ready to run in MySQL, PostgreSQL, SQLite or SQL Server. Header names are turned into safe snake_case column names (First Name becomes first_name), and duplicate names get a number suffix.

Whole numbers and decimals are written without quotes, empty cells become NULL, and everything else is wrapped in single quotes with embedded quotes doubled, so O'Neil becomes 'O''Neil'. Values with leading zeros such as ZIP codes or 007 stay quoted so they are not turned into numbers. Quoted CSV fields with commas or line breaks are parsed correctly. For example, the row 2,Ben O'Neil,,  becomes INSERT INTO my_table (id, name, email) VALUES (2, 'Ben O''Neil', NULL);

The table is named my_table; replace it in your editor with find and replace.`,
    faq: [
      { q: 'Does it create the table?', a: 'No. It writes INSERT statements only. Create the table first, or check the column names match your existing table.' },
      { q: 'How are dates handled?', a: 'Dates are inserted as quoted strings such as \'2024-03-01\', which every major database converts to a DATE column automatically when the format is ISO.' },
    ],
  }),
  u({
    slug: 'json-to-sql-insert', title: 'JSON to SQL INSERT Statements', op: 'json-to-sql-insert', ext: '.sql', accepts: JSON_FILES,
    placeholder: '[\n  { "id": 1, "name": "Ana", "active": true, "tags": ["admin"] },\n  { "id": 2, "name": "Ben", "active": false, "manager_id": 1 }\n]',
    summary: 'Convert a JSON array of objects into SQL INSERT statements, with NULL, TRUE/FALSE and nested values handled.',
    keywords: ['json to sql', 'json to insert', 'json to sql insert statements', 'json to database', 'convert json to sql'],
    about: `Paste a JSON array of objects, or a single object, and get an INSERT INTO statement for each one. The column list is the union of all keys in the order they first appear, so objects with missing keys get NULL for those columns and every statement has the same shape.

Numbers are written as numbers, booleans as TRUE and FALSE, null as NULL, and strings in single quotes with embedded quotes doubled. Nested objects and arrays are stored as JSON text, which suits JSON or JSONB columns in PostgreSQL and JSON columns in MySQL. For example, {"id": 2, "name": "Ben", "manager_id": 1} becomes INSERT INTO my_table (id, name, active, tags, manager_id) VALUES (2, 'Ben', NULL, NULL, 1); when other rows have more keys.

Key names are converted to snake_case column names, and the table is called my_table so you can rename it in one step.`,
    faq: [
      { q: 'Does SQLite accept TRUE and FALSE?', a: 'Yes, since version 3.23. Older versions need 1 and 0 instead.' },
      { q: 'What about very large files?', a: 'It handles thousands of rows comfortably. For millions, use your database\'s bulk loader, such as COPY in PostgreSQL.' },
    ],
  }),
  // ---------- lookups ----------
  u({
    slug: 'http-status-code-lookup', title: 'HTTP Status Code Lookup', op: 'http-status', placeholder: '404',
    summary: 'Look up any HTTP status code, or search by name, to see what it means and when servers send it.',
    keywords: ['http status codes', 'http status code lookup', '404 meaning', '503 error', 'http response codes', 'status code list'],
    about: `Type an HTTP status code such as 404, 429 or 503 to see its official name, its class and a plain explanation of when servers send it and what to do. You can enter several codes separated by commas or new lines, or search by word: typing "redirect" lists every redirect code and "teapot" finds 418.

The list covers every code registered with IANA, from 100 Continue to 511 Network Authentication Required, plus the WebDAV codes. Codes are grouped by their first digit: 1xx informational, 2xx success, 3xx redirection, 4xx client errors and 5xx server errors. For example, 429 Too Many Requests means you hit a rate limit and should wait for the time in the Retry-After header.

Unknown codes in a valid range are reported with their class, which helps with vendor-specific codes such as Cloudflare's 520.`,
    faq: [
      { q: 'What is the difference between 401 and 403?', a: '401 means you are not authenticated: log in or send a valid token. 403 means the server knows who you are but you are not allowed.' },
      { q: 'Should I use 301 or 308 for a permanent redirect?', a: 'Use 301 for normal page moves. Use 308 when the method and body must be kept, such as a POST to an API endpoint that moved.' },
    ],
  }),
  u({
    slug: 'mime-type-lookup', title: 'MIME Type Lookup', op: 'mime-lookup', placeholder: '.webp\nreport.pdf\nwoff2\napplication/json',
    summary: 'Find the MIME type (Content-Type) for a file extension, or the extensions for a MIME type. Covers 120+ formats.',
    keywords: ['mime type', 'mime type lookup', 'content type', 'file extension to mime type', 'media type list'],
    about: `Servers send a MIME type, also called a media type or Content-Type, with every file so browsers know how to handle it. Get it wrong and fonts fail to load, scripts are blocked or downloads open as text. Type an extension, a file name or a MIME type, one per line, to look it up.

Extensions return their standard type, so .webp gives image/webp and report.pdf gives application/pdf. MIME types return their usual extensions, so image/jpeg gives .jpg and .jpeg. The table covers web files, images, audio, video, fonts, documents, archives, 3D models and subtitles, using the IANA-registered names, such as text/javascript, which replaced the older application/javascript.

Unknown extensions are reported with the safe fallback, application/octet-stream, which tells browsers to download the file.`,
    faq: [
      { q: 'What MIME type should JavaScript files use?', a: 'text/javascript. RFC 9239 made it the official type in 2022, replacing application/javascript.' },
      { q: 'Why are my web fonts not loading?', a: 'Check that the server sends font/woff2 for .woff2 files and that CORS headers allow your site if the fonts are on another domain.' },
    ],
  }),
  u({
    slug: 'user-agent-parser', title: 'User Agent Parser', op: 'user-agent-parse',
    placeholder: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
    summary: 'Parse a user agent string to see the browser, version, rendering engine, operating system, device type and bot status.',
    keywords: ['user agent parser', 'parse user agent', 'what is my browser', 'user agent string', 'detect browser from ua', 'bot detection'],
    about: `Browsers identify themselves with a long user agent string full of historical tokens: nearly every one claims to be "Mozilla/5.0" and many mention Safari and Chrome at once. Paste one or more user agents, one per line, from your server logs or analytics, and this parser tells you what they really are.

It identifies Chrome, Edge, Firefox, Safari, Opera, Samsung Internet, Vivaldi and others, with version numbers, the engine (Blink, WebKit or Gecko), the operating system and version (Windows, macOS, iOS, Android, ChromeOS, Linux), and whether the device is a phone, tablet or desktop. Crawlers such as Googlebot and Bingbot and tools such as curl are flagged as bots. For example, an iPhone string reports Safari 17.2 on iOS 17.2, WebKit, Mobile.

Windows 10 and 11 send the same token, so the parser reports "Windows 10 or 11".`,
    faq: [
      { q: 'Why does Chrome on iPhone show as WebKit?', a: 'Apple requires every iOS browser to use WebKit, so Chrome, Firefox and Edge on iPhone all run on Safari\'s engine.' },
      { q: 'Can user agents be faked?', a: 'Yes. Any client can send any string, so never rely on the user agent for security.' },
    ],
  }),
  // ---------- web config generators ----------
  u({
    slug: 'robots-txt-generator', title: 'Robots.txt Generator', op: 'robots-txt', placeholder: '/admin/\n/cart\n+/admin/help/\nblock-ai\nhttps://example.com/sitemap.xml',
    summary: 'Build a robots.txt file from a simple list of paths, with optional sitemap links and AI crawler blocking.',
    keywords: ['robots.txt generator', 'create robots.txt', 'robots txt', 'block ai crawlers', 'disallow', 'block gptbot'],
    about: `Write one rule per line and get a valid robots.txt file. A path such as /admin/ becomes a Disallow rule for all crawlers. Put + in front of a path to allow it, which lets you open a sub-folder inside a blocked one. A full https:// URL is added as a Sitemap line. The keyword block-ai adds a group that blocks AI training and answer crawlers such as GPTBot, ClaudeBot, Google-Extended, CCBot and PerplexityBot, and block-all blocks every crawler, which is useful for staging sites.

You can also write standard lines directly, such as User-agent: Bingbot, Disallow: /search or Crawl-delay: 10, to build groups for particular bots. For example, "/admin/" and "https://example.com/sitemap.xml" give User-agent: *, Disallow: /admin/ and a Sitemap line.

Upload the result as robots.txt at the root of your domain. Remember that robots.txt is a request, not access control: private pages still need a login.`,
    faq: [
      { q: 'Does Disallow remove a page from Google?', a: 'No. It stops crawling, but a blocked URL can still be indexed from links. Use a noindex meta tag on a crawlable page to remove it.' },
      { q: 'Does blocking GPTBot stop ChatGPT from seeing my site?', a: 'It stops OpenAI\'s crawlers that respect robots.txt. The block-ai group also covers ChatGPT-User and OAI-SearchBot.' },
    ],
  }),
  u({
    slug: 'meta-tag-generator', title: 'Meta Tag Generator', op: 'meta-tags', ext: '.html',
    placeholder: 'Title: Fresh Kiwi Delivered | Kiwi & Co\nDescription: Sun-ripened kiwi fruit delivered to your door every week. Free shipping on orders over $30.\nURL: https://kiwi.example/\nImage: https://kiwi.example/og-card.png\nSite name: Kiwi & Co\nTwitter: kiwico\nTheme color: #6aa84f',
    summary: 'Generate SEO meta tags, canonical link, Open Graph and Twitter card tags for an HTML page from a few simple fields.',
    keywords: ['meta tag generator', 'seo meta tags', 'html meta tags', 'meta description generator', 'head tags generator'],
    about: `Write a few fields, one per line as "Field: value", and get the complete set of head tags for a web page: charset and viewport, title, meta description, robots, canonical link, theme colour, Open Graph tags for Facebook, LinkedIn and messaging apps, and Twitter card tags for X.

Supported fields are Title, Description, URL, Image, Image alt, Site name, Type, Locale, Author, Keywords, Robots, Theme color and Twitter. Only the tags you have values for are written, and every value is HTML-escaped, so an ampersand in "Kiwi & Co" becomes &amp;. If you add an Image, the Twitter card switches to the large image layout.

The generator also warns, in HTML comments, when the title is over 60 characters or the description over 160, the points where Google usually cuts them off in search results.`,
    faq: [
      { q: 'Does Google still use the keywords meta tag?', a: 'No. Google ignores it. It is only written if you fill in Keywords, for internal search or other tools that read it.' },
      { q: 'Which image size works best for sharing?', a: '1200×630 pixels, under 5 MB, as an absolute https URL. That size displays well on Facebook, LinkedIn, X and Slack.' },
    ],
  }),
  u({
    slug: 'open-graph-tag-generator', title: 'Open Graph Meta Tag Generator', op: 'og-tags', ext: '.html',
    placeholder: 'Title: How We Grow Kiwi Fruit\nDescription: A behind-the-scenes look at our orchards in New Zealand.\nURL: https://kiwi.example/blog/orchards\nImage: https://kiwi.example/img/orchard-1200x630.jpg\nImage alt: Rows of kiwi vines at sunrise\nType: article\nSite name: Kiwi & Co',
    summary: 'Create og: and twitter: meta tags so links to your page show a title, description and image when shared.',
    keywords: ['open graph generator', 'og tags', 'og meta tags', 'social share tags', 'twitter card generator', 'link preview'],
    about: `When someone shares a link on Facebook, LinkedIn, X, Slack, Discord, WhatsApp or iMessage, the preview card comes from Open Graph and Twitter card meta tags in the page's head. Write your fields as "Field: value" lines and this tool produces the tags.

It writes og:type, og:title, og:description, og:url, og:image, og:image:alt, og:site_name and og:locale, plus twitter:card, twitter:site, twitter:title, twitter:description and twitter:image. With an image, the card uses summary_large_image for a big preview. For example, "Type: article" marks a blog post, and "Twitter: kiwico" becomes twitter:site with an @ added.

The tool warns when the image is missing or is not an absolute https URL, the two most common reasons previews show no picture. After publishing, use each platform's sharing debugger to refresh its cached preview.`,
    faq: [
      { q: 'Why does my link preview show an old image?', a: 'Platforms cache previews. Use the Facebook Sharing Debugger or LinkedIn Post Inspector to fetch the page again.' },
      { q: 'Does X need its own tags if Open Graph is present?', a: 'X falls back to og: tags, but twitter:card is required to choose the card layout, so it is always included.' },
    ],
  }),
  u({
    slug: 'htaccess-redirect-generator', title: '.htaccess Redirect Generator', op: 'htaccess-redirects',
    placeholder: '/old-page.html /new-page/\n/blog/2019/hello https://example.com/posts/hello\n/products.php?id=12 /products/kiwi/\n/temporary-sale /sale/ 302',
    summary: 'Generate Apache .htaccess 301 and 302 redirect rules from a list of old and new URLs, including query string redirects.',
    keywords: ['htaccess redirect generator', '301 redirect htaccess', 'apache redirect', 'bulk redirects', 'redirect old urls'],
    about: `Moving pages or a whole site? List each redirect on its own line as the old path, then the new path or URL, separated by a space, comma, tab or ->. Add a third value of 302, 307 or 308 to change the status code; the default is 301, the permanent redirect that passes search ranking to the new URL.

Simple paths become mod_alias lines such as Redirect 301 /old-page.html /new-page/. Full old URLs are reduced to their path. Old URLs with a query string, such as /products.php?id=12, cannot be matched by Redirect, so they get a mod_rewrite block with a RewriteCond on the query string and a trailing ? that stops the old query being passed on.

Paste the rules near the top of the .htaccess file in your site root, then test a few old URLs in a private window.`,
    faq: [
      { q: 'Should I use 301 or 302?', a: 'Use 301 when the move is permanent, which is most migrations. Use 302 only for temporary moves such as a short sale page.' },
      { q: 'Why do my redirects not work on Nginx?', a: '.htaccess files are only read by Apache and LiteSpeed. Use the Nginx Redirect Generator for Nginx.' },
    ],
  }),
  u({
    slug: 'nginx-redirect-generator', title: 'Nginx Redirect Generator', op: 'nginx-redirects', ext: '.conf',
    placeholder: '/old-page.html /new-page/\n/blog/2019/hello https://example.com/posts/hello\n/temporary-sale /sale/ 302',
    summary: 'Generate Nginx location blocks that 301 or 302 redirect old paths to new URLs, from a simple list.',
    keywords: ['nginx redirect generator', 'nginx 301 redirect', 'nginx rewrite', 'bulk redirects nginx', 'nginx return 301'],
    about: `List each redirect on its own line: the old path, then the new path or URL, separated by a space, comma, tab or ->. An optional third value sets the status code (301, 302, 307 or 308); 301 is the default.

Each line becomes an exact-match location block with a return directive, which is the fastest and clearest way to redirect in Nginx:
location = /old-page.html { return 301 /new-page/; }
Exact matches are checked before prefix and regex locations, so these rules will not be overridden by your other blocks. Old URLs given as full addresses are reduced to their path. A path with a query string gets an if check on $args inside its location block.

Paste the blocks inside the server block for your domain, run nginx -t to check the syntax, then reload Nginx.`,
    faq: [
      { q: 'Is return better than rewrite for redirects?', a: 'Yes. return is simpler and faster for fixed redirects. rewrite is only needed when you capture parts of the path with a regex.' },
      { q: 'Where do these blocks go?', a: 'Inside the server { } block for the site, usually in /etc/nginx/sites-available/ or /etc/nginx/conf.d/.' },
    ],
  }),
  u({
    slug: 'gitignore-generator', title: '.gitignore Generator', op: 'gitignore', placeholder: 'node\nmacos\nvscode\nenv',
    summary: 'Build a .gitignore file by combining templates for Node, Python, Java, Go, Rust, IDEs and operating systems.',
    keywords: ['gitignore generator', 'gitignore template', 'create gitignore', 'node gitignore', 'python gitignore'],
    about: `Type the languages, frameworks, editors and operating systems in your project, separated by spaces, commas or new lines, and get a combined .gitignore. Each template is added under a comment heading and rules that appear in more than one template are only written once.

Available templates: node, python, java, go, rust, dotnet, php, laravel, ruby, django, react (also vite, vue, svelte), next, astro, flutter, android, ios (also swift, xcode), unity, terraform, macos, windows, linux, vscode, jetbrains, env (secrets and .env files) and logs. Common aliases such as typescript, golang, csharp and intellij are understood. For example, "node macos env" ignores node_modules/, .DS_Store and .env while keeping .env.example.

Save the output as .gitignore in your repository root. Files that Git already tracks stay tracked; remove them with git rm --cached.`,
    faq: [
      { q: 'Why is a file still tracked after adding it to .gitignore?', a: '.gitignore only affects untracked files. Run git rm --cached <file> and commit to stop tracking it.' },
      { q: 'Should I commit .env files?', a: 'No. They usually hold secrets. The env template ignores them but keeps .env.example so others know which variables to set.' },
    ],
  }),
  u({
    slug: 'docker-run-to-docker-compose', title: 'Docker Run to Docker Compose Converter', op: 'docker-run-to-compose', ext: '.yml',
    placeholder: 'docker run -d --name web --restart unless-stopped -p 8080:80 -v ./site:/usr/share/nginx/html:ro -v cache:/var/cache/nginx -e TZ=Europe/London nginx:1.27',
    summary: 'Convert a docker run command into a docker-compose.yml service with ports, volumes, environment and restart policy.',
    keywords: ['docker run to docker compose', 'docker compose converter', 'composerize', 'docker run to yaml', 'compose file generator'],
    about: `Paste a docker run command, including multi-line commands with backslashes, and get the equivalent compose.yaml service. Options are mapped to their Compose keys: --name to container_name, -p to ports, -v to volumes, -e to environment, --env-file, --restart, --network to network_mode, -w, -u, --hostname, --entrypoint, labels, devices, capabilities, extra hosts, DNS, memory and CPU limits, -it to stdin_open and tty, --privileged and --gpus.

Anything after the image name becomes the command. Named volumes, such as cache in -v cache:/var/cache/nginx, are also declared in a top-level volumes section so docker compose up works straight away. Ports and volume strings are quoted, avoiding the YAML trap where 22:22 is read as a number. Options that have no Compose equivalent, such as --rm and -d, are dropped, and anything unrecognised is listed in a comment at the end.

Save the result as compose.yaml and run docker compose up -d.`,
    faq: [
      { q: 'Does it handle several containers?', a: 'It converts one docker run command into one service. Convert each command and combine the services under one services: key.' },
      { q: 'Where did -d and --rm go?', a: 'Compose runs services detached with docker compose up -d and manages container removal itself, so those flags are not needed.' },
    ],
  }),
  // ---------- converters ----------
  u({
    slug: 'svg-to-data-uri', title: 'SVG to Data URI Converter', op: 'svg-to-data-uri', accepts: ['.svg', 'image/svg+xml'],
    placeholder: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#2e7d32" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"/></svg>',
    summary: 'Convert SVG code into a compact URL-encoded data URI for CSS backgrounds and img tags, plus a Base64 version.',
    keywords: ['svg to data uri', 'svg to css background', 'svg data url', 'encode svg for css', 'svg to base64'],
    about: `Inline SVG as a data URI saves an HTTP request for small icons, bullets and background patterns. Paste SVG markup or open an .svg file to get three ready-made versions: a URL-encoded data URI, the same value wrapped in a CSS background-image declaration, and a Base64 data URI.

The URL-encoded version is usually 20 to 30% smaller than Base64 and stays readable. To get there, comments and the XML declaration are removed, whitespace between tags is collapsed, double quotes are swapped for single quotes, and only the characters that must be escaped (#, %, <, >, braces) are encoded, which is the approach recommended for CSS. For example, fill="#2e7d32" becomes fill='%232e7d32'. A missing xmlns attribute is added, because browsers will not render an SVG data URI without it.

Each output shows its length so you can compare.`,
    faq: [
      { q: 'Should I use URL encoding or Base64 for SVG?', a: 'URL encoding. It is smaller for SVG text and compresses better with gzip. Base64 is mainly useful where a tool demands it.' },
      { q: 'Why is my SVG not showing in CSS?', a: 'The usual cause is an unescaped # in a colour or a missing xmlns attribute. Both are fixed by this converter.' },
    ],
  }),
  u({
    slug: 'markdown-table-formatter', title: 'Markdown Table Formatter', op: 'markdown-table-format', ext: '.md', accepts: ['.md', 'text/markdown', '.txt'],
    placeholder: 'Our prices:\n\n|Fruit|Price|Stock|\n|:--|--:|:-:|\n|Kiwi|1.20|yes|\n|Dragon fruit|4.50|no|\n|Fig|0.80|yes|',
    summary: 'Align the columns of Markdown tables so the source is easy to read, keeping left, right and center alignment.',
    keywords: ['markdown table formatter', 'format markdown table', 'align markdown table', 'prettify markdown table', 'markdown table beautifier'],
    about: `Markdown tables render the same whether or not the pipes line up, but in the source file a ragged table is hard to read and edit. Paste a Markdown document or just a table and every table is reformatted with padded cells so the columns line up.

The alignment row is kept and rewritten to match the column widths: :--- for left, ---: for right and :---: for centered columns, and cells are padded on the correct side. Missing cells are added so every row has the same number of columns, escaped pipes (\\|) inside cells are respected, and text outside tables is left exactly as it was. For example, |Kiwi|1.20| under a right-aligned price column becomes | Kiwi         |  1.20 |.

It is a quick way to tidy README files, documentation and pull request descriptions before committing.`,
    faq: [
      { q: 'Does formatting change how the table renders?', a: 'No. Only spaces in the source change. GitHub, GitLab and other renderers show the same table.' },
      { q: 'How do I create a table from a spreadsheet?', a: 'Copy the cells as CSV and use CSV to Markdown Table, then format it here if needed.' },
    ],
  }),
  u({
    slug: 'markdown-to-plain-text', title: 'Markdown to Plain Text Converter', op: 'markdown-to-text', accepts: ['.md', 'text/markdown', '.txt'],
    placeholder: '# Release notes\n\nVersion **2.0** adds _dark mode_ and a [new dashboard](https://example.com/dash).\n\n- Faster sync\n- `--verbose` flag\n\n> Thanks to everyone who tested the beta!',
    summary: 'Strip Markdown formatting (headings, bold, links, code, lists, quotes) and keep clean readable text.',
    keywords: ['markdown to text', 'strip markdown', 'remove markdown formatting', 'markdown to plain text', 'convert md to txt'],
    about: `Paste Markdown and get the plain text a reader would see, without the symbols. Heading marks are removed, bold, italic and strikethrough markers are dropped, links keep their text and lose their URL, images keep their alt text, inline code loses its backticks, fenced code blocks keep their contents, block quote markers are removed and list items get a • bullet. HTML tags and comments are stripped too.

For example, "Version **2.0** adds _dark mode_ and a [new dashboard](https://example.com/dash)." becomes "Version 2.0 adds dark mode and a new dashboard."

Use it to paste release notes into a plain-text email or app store listing, prepare AI chat output for a form that does not support formatting, or count words in a document without the syntax getting in the way.`,
    faq: [
      { q: 'What happens to tables?', a: 'Table rows are kept as text with their pipe characters, so the data stays readable.' },
      { q: 'Can I convert Markdown to HTML instead?', a: 'Yes, with the Markdown to HTML converter.' },
    ],
  }),
  u({
    slug: 'cron-expression-generator', title: 'Cron Expression Generator (Plain English to Cron)', op: 'cron-generate',
    placeholder: 'every 15 minutes\nevery day at 9am\nevery weekday at 6:30 pm\nevery monday and friday at 08:15\non the 1st of every month at noon',
    summary: 'Turn plain-English schedules like "every weekday at 9am" into cron expressions for crontab, Kubernetes and CI.',
    keywords: ['cron expression generator', 'crontab generator', 'english to cron', 'cron schedule builder', 'cron maker'],
    about: `Write a schedule in plain English, one per line, and get a standard five-field cron expression (minute, hour, day of month, month, day of week) with the original phrase as a comment.

It understands "every minute", "every N minutes", "every hour", "every N hours", "every day at 9am", "daily at 21:30", "every weekday" or "weekends", named days ("every monday and friday at 08:15"), "on the 1st of every month", "every year on january 15", and times such as 7pm, 07:00, noon and midnight. When no time is given, midnight is used. For example, "every weekday at 6:30 pm" becomes 30 18 * * 1-5.

The output works in crontab, GitHub Actions, GitLab CI, Kubernetes CronJobs and most schedulers. Cron runs in the server's time zone (GitHub Actions uses UTC), so convert times if needed. To check an existing expression, use the Cron Expression Explainer.`,
    faq: [
      { q: 'How do I run a job on the last day of the month?', a: 'Standard cron has no "last day" field. The tool suggests running on days 28–31 and checking the date in your script.' },
      { q: 'Does it support seconds?', a: 'No. Standard cron has five fields with a one-minute resolution. Quartz and some libraries add a seconds field.' },
    ],
  }),
  // ---------- code from JSON ----------
  u({
    slug: 'json-to-zod-schema', title: 'JSON to Zod Schema Generator', op: 'json-to-zod', placeholder: SAMPLE_JSON, ext: '.ts', accepts: JSON_FILES,
    summary: 'Generate a Zod validation schema and TypeScript type from a JSON sample, with optional and nullable fields detected.',
    keywords: ['json to zod', 'zod schema generator', 'generate zod schema', 'json to zod schema', 'typescript validation schema'],
    about: `Zod validates data at runtime and gives you the TypeScript type for free. Paste a JSON sample, such as an API response, and get a ready-to-use schema: export const RootSchema = z.object({ ... }) followed by export type Root = z.infer<typeof RootSchema>.

Strings become z.string(), whole numbers z.number().int(), decimals z.number(), booleans z.boolean() and arrays z.array(...). Nested objects are written inline. When an array holds several objects, their shapes are merged: a key missing from some items gets .optional(), and a key that is sometimes null gets .nullable(). Mixed types become z.union([...]), and keys that are not valid identifiers are quoted.

For example, {"qty": 2} in one item and nothing in another becomes qty: z.number().int().optional(). Refine the result with formats such as .email() or .datetime() where you know more than the sample shows.`,
    faq: [
      { q: 'Does it detect emails, URLs or dates?', a: 'No. It types them as z.string(). Add .email(), .url() or .datetime() yourself.' },
      { q: 'Which Zod version does it target?', a: 'The output uses the core API shared by Zod 3 and Zod 4, so it works with either.' },
    ],
  }),
  u({
    slug: 'json-to-python-dataclass', title: 'JSON to Python Dataclass', op: 'json-to-python', placeholder: SAMPLE_JSON, ext: '.py', accepts: JSON_FILES,
    summary: 'Convert JSON into Python @dataclass definitions with type hints, nested classes and Optional fields.',
    keywords: ['json to python', 'json to dataclass', 'python dataclass generator', 'json to python class', 'generate python types from json'],
    about: `Paste a JSON sample and get Python dataclasses with type hints. Each nested object becomes its own class, defined before the class that uses it so the module runs as is. Strings become str, whole numbers int, decimals float, booleans bool and arrays List[...]; objects inside arrays get a singular class name, so "orders" becomes Order.

Keys are converted to snake_case attribute names that are valid Python, with a comment showing the original JSON key when it changed, and Python keywords get a trailing underscore. Fields missing from some samples, or holding null, become Optional[...] = None and are placed after required fields, because dataclasses do not allow a required field after one with a default. For example, "deleted_at": null becomes deleted_at: Any = None.

The imports from dataclasses and typing are added at the top.`,
    faq: [
      { q: 'How do I load JSON into these classes?', a: 'For flat data, Root(**data) works. For nested data, use a library such as dacite or convert the classes to Pydantic models.' },
      { q: 'Can I get Pydantic models instead?', a: 'Change @dataclass to inherit from BaseModel. The type hints are the same.' },
    ],
  }),
  u({
    slug: 'json-to-csharp-class', title: 'JSON to C# Class Generator', op: 'json-to-csharp', placeholder: SAMPLE_JSON, ext: '.cs', accepts: JSON_FILES,
    summary: 'Generate C# classes from JSON with PascalCase properties, JsonPropertyName attributes, List<T> and nullable types.',
    keywords: ['json to c#', 'json to csharp', 'json to c# class', 'generate c# class from json', 'json to poco'],
    about: `Paste a JSON sample to get C# classes for System.Text.Json. Every property gets a PascalCase name and a [JsonPropertyName] attribute with the original key, so deserialisation works whatever the JSON casing, even for keys with spaces or dashes.

Whole numbers become long, decimals double, booleans bool, strings string, arrays List<T> and nested objects their own classes, named after their key. Fields that are missing from some samples or are null get nullable types (long?, string?), while required reference types are initialised to "" or new() so the code compiles cleanly with nullable reference types enabled. For example, "orders": [{ "id": 1, "total": 20 }] becomes public List<Order> Orders { get; set; } = new(); plus an Order class.

Deserialise with JsonSerializer.Deserialize<Root>(json).`,
    faq: [
      { q: 'Does it work with Newtonsoft.Json?', a: 'Yes, after replacing [JsonPropertyName] with [JsonProperty] and the using directive with Newtonsoft.Json.' },
      { q: 'Why long instead of int?', a: 'long is safe for any whole number in a JSON sample, including large IDs. Change it to int where you know values are small.' },
    ],
  }),
  // ---------- networking ----------
  u({
    slug: 'ipv6-address-expander', title: 'IPv6 Address Expander', op: 'ipv6-expand', placeholder: '2001:db8::1\n::ffff:192.0.2.1\nfe80::1%eth0\n2001:db8:abcd::/48',
    summary: 'Expand shortened IPv6 addresses to the full 8-group, 32-digit form, with validation. Prefixes and zone IDs are kept.',
    keywords: ['ipv6 expand', 'expand ipv6 address', 'ipv6 full form', 'uncompress ipv6', 'ipv6 validator'],
    about: `IPv6 addresses are usually written in a shortened form: leading zeros in each group are dropped and one run of zero groups becomes ::. That is convenient to type but awkward to compare, sort or use in firewall rules and reverse DNS. Paste one address per line to get the full form, with all eight groups written as four hex digits.

For example, 2001:db8::1 expands to 2001:0db8:0000:0000:0000:0000:0000:0001. IPv4-mapped addresses such as ::ffff:192.0.2.1 have their IPv4 part converted to hex, zone IDs like %eth0 and prefix lengths like /48 are kept on the end, and square brackets from URLs are removed.

Every address is validated as it is expanded, so invalid input, such as two :: runs or a group with five digits, is reported instead of silently producing a wrong result.`,
    faq: [
      { q: 'Why expand an IPv6 address?', a: 'The full form makes addresses easy to compare and sort as text, and some tools, such as ip6.arpa reverse DNS, need every digit.' },
      { q: 'How do I shorten one again?', a: 'Use the IPv6 Address Compressor, which follows the RFC 5952 rules.' },
    ],
  }),
  u({
    slug: 'ipv6-address-compressor', title: 'IPv6 Address Compressor (RFC 5952)', op: 'ipv6-compress', placeholder: '2001:0db8:0000:0000:0000:0000:0000:0001\n2001:db8:0:0:1:0:0:1\nFE80:0000:0000:0000:0202:B3FF:FE1E:8329',
    summary: 'Shorten IPv6 addresses to their canonical compressed form following RFC 5952, and validate them.',
    keywords: ['ipv6 compress', 'shorten ipv6', 'ipv6 canonical form', 'rfc 5952', 'ipv6 short form'],
    about: `The same IPv6 address can be written many ways, which makes logs and configs hard to search. RFC 5952 defines one canonical text form, and this tool converts each address you paste, one per line, into it.

The rules: hex digits are lowercase, leading zeros in each group are removed, and the longest run of two or more all-zero groups is replaced with ::. When two runs are the same length, the first one is shortened, and a single zero group is never replaced. For example, 2001:db8:0:0:1:0:0:1 becomes 2001:db8::1:0:0:1, and FE80:0000:0000:0000:0202:B3FF:FE1E:8329 becomes fe80::202:b3ff:fe1e:8329.

Prefix lengths and zone IDs are kept, IPv4-mapped tails are accepted, and invalid addresses are reported rather than guessed.`,
    faq: [
      { q: 'Why not compress the single zero group?', a: 'RFC 5952 says :: must replace at least two groups, so 2001:db8:0:1:1:1:1:1 keeps its :0:.' },
      { q: 'Is uppercase IPv6 invalid?', a: 'No, but the canonical form is lowercase, which makes text comparisons reliable.' },
    ],
  }),
  // ---------- curl ----------
  u({
    slug: 'curl-to-fetch', title: 'Curl to JavaScript Fetch Converter', op: 'curl-to-fetch', placeholder: CURL, ext: '.js',
    summary: 'Convert a curl command into JavaScript fetch() code with method, headers, JSON body, form data and basic auth.',
    keywords: ['curl to fetch', 'curl to javascript', 'convert curl to fetch', 'curl to js', 'fetch api generator'],
    about: `API docs and browser dev tools ("Copy as cURL") give you curl commands; this converter turns them into fetch() calls for the browser, Node.js 18+, Deno or Bun.

It understands -X, -H, -d, --data-raw, --data-binary, --data-urlencode, --json, -F form fields and file uploads, -u basic auth, -A, -b cookies, -e referer, -G (data moved to the query string), -I and --url, and handles quoting, $'…' strings and backslash line continuations. JSON bodies are pretty-printed inside JSON.stringify so you can edit them as objects, and the response is read with .json() when the request or Accept header is JSON.

For example, curl -X POST … -H 'Content-Type: application/json' -d '{"item":"kiwi"}' becomes await fetch(url, { method: "POST", headers: {…}, body: JSON.stringify({ "item": "kiwi" }) }). Flags with no fetch equivalent, such as -k, are noted in a comment.`,
    faq: [
      { q: 'Will the request work from a web page?', a: 'Only if the API allows your origin with CORS headers. Server-side runtimes such as Node.js are not limited by CORS.' },
      { q: 'Is my API token safe?', a: 'Yes. Conversion happens in your browser and the command is never sent anywhere. Still, rotate any token you have shared in public.' },
    ],
  }),
  u({
    slug: 'curl-to-python-requests', title: 'Curl to Python Requests Converter', op: 'curl-to-python', placeholder: CURL, ext: '.py',
    summary: 'Convert curl commands to Python requests code with headers, JSON, form data, files, auth and query parameters.',
    keywords: ['curl to python', 'curl to python requests', 'convert curl to python', 'python requests generator', 'curl converter'],
    about: `Paste a curl command and get Python code using the requests library. Headers become a dict, JSON bodies become a native Python dict passed with json= (so requests sets the Content-Type for you), form bodies are passed with data=, -F fields and file uploads become data= and files= with open(..., "rb"), -u becomes auth=(user, password) and -k becomes verify=False.

The right method is chosen automatically: requests.get, post, put, patch, delete or head, or requests.request for anything else. JSON is converted to Python literals, so true, false and null become True, False and None. For example, curl -u bob:secret -G https://x.io/s -d q=a becomes requests.get("https://x.io/s?q=a", auth=("bob", "secret")).

Multi-line commands with backslashes, quoted values and $'…' strings from "Copy as cURL" in browser dev tools are handled. Install requests with pip install requests.`,
    faq: [
      { q: 'Why is Content-Type missing from headers?', a: 'When the body is JSON, the code uses json=, which sets Content-Type: application/json automatically.' },
      { q: 'Can I use httpx instead?', a: 'Yes. httpx has the same call style, so replace requests with httpx in the import and calls.' },
    ],
  }),
  // ---------- data ----------
  u({
    slug: 'html-table-to-csv', title: 'HTML Table to CSV Converter', op: 'html-table-to-csv', ext: '.csv', accepts: ['.html', '.htm', 'text/html', '.txt'],
    placeholder: '<table>\n  <tr><th>Fruit</th><th>Price</th><th>Origin</th></tr>\n  <tr><td>Kiwi</td><td>$1.20</td><td>New Zealand</td></tr>\n  <tr><td>Fig</td><td>$0.80</td><td>Turkey, Spain</td></tr>\n</table>',
    summary: 'Extract the rows and cells of HTML tables into CSV you can open in Excel or Google Sheets.',
    keywords: ['html table to csv', 'convert html table', 'table to csv', 'html to excel', 'extract table from html'],
    about: `Paste the HTML source of a page or of a single table, and every <table> is converted into CSV, with a blank line between tables. Header cells (th) and data cells (td) both become columns, tags inside cells such as links and bold are removed, entities like &amp; and &nbsp; are decoded and <br> becomes a line break inside the cell.

Cells are quoted following CSV rules when they contain commas, quotes or line breaks, so "Turkey, Spain" stays one cell. A cell with colspan="2" is followed by an empty cell so the columns stay aligned. Rows written without closing tags, which browsers accept, are handled too.

To get the HTML, right-click the table in your browser, choose Inspect, then right-click the table element and copy its outer HTML. Save the result as a .csv file to open it in Excel, Numbers or Google Sheets.`,
    faq: [
      { q: 'Can it read a table from a URL?', a: 'No. It works only on HTML you paste, and never fetches anything, so copy the table\'s HTML from your browser first.' },
      { q: 'What about rowspan?', a: 'Cells spanning several rows appear only in their first row. Fill the gaps in your spreadsheet if needed.' },
    ],
  }),
  u({
    slug: 'iso-8601-duration-converter', title: 'ISO 8601 Duration Converter', op: 'iso-duration', placeholder: 'PT1H30M\nP1DT12H\nPT45.5S\n5400\n2h',
    summary: 'Convert ISO 8601 durations like PT1H30M into readable time and total seconds, or seconds into ISO 8601.',
    keywords: ['iso 8601 duration', 'pt1h30m', 'duration converter', 'youtube duration format', 'iso duration to seconds'],
    about: `ISO 8601 writes durations as P, then date parts, then T and time parts: PT1H30M is 1 hour 30 minutes and P1DT12H is 1 day 12 hours. You will meet the format in the YouTube Data API, schema.org markup, Java's Duration, .NET's XmlConvert and many calendar and video APIs. Paste one value per line to convert it.

Durations are spelled out in words and totalled in seconds, minutes and hours, with fractional values such as PT45.5S supported. Years and months are approximated as 365 and 30 days, since their real length depends on the start date. In the other direction, a plain number of seconds, or a value like 90m, 2h or 3d, is converted into an ISO 8601 duration, so 5400 becomes PT1H30M and 90061 becomes P1DT1H1M1S.

Invalid values, such as a bare PT, are reported line by line.`,
    faq: [
      { q: 'Why is P1M not 30 days exactly?', a: 'A calendar month varies from 28 to 31 days. Totals use 30 days as an approximation and say so.' },
      { q: 'What does PT0S mean?', a: 'A duration of zero seconds. It is the ISO form for an empty duration.' },
    ],
  }),
  u({
    slug: 'jsonl-to-json', title: 'JSON Lines (JSONL) to JSON Array', op: 'jsonl-to-json', ext: '.json', accepts: ['.jsonl', '.ndjson', '.txt', 'application/x-ndjson'],
    placeholder: '{"id": 1, "event": "signup", "plan": "free"}\n{"id": 2, "event": "upgrade", "plan": "pro"}\n{"id": 3, "event": "cancel", "plan": "pro"}',
    summary: 'Convert JSON Lines (JSONL or NDJSON), one JSON value per line, into a single formatted JSON array.',
    keywords: ['jsonl to json', 'ndjson to json', 'json lines converter', 'jsonl to json array', 'convert jsonl'],
    about: `JSON Lines, also called JSONL or NDJSON, stores one JSON value per line. Logging tools, BigQuery and Elasticsearch exports, OpenAI fine-tuning and batch files, and data pipelines use it because records can be streamed and appended. Many tools only accept a normal JSON array, though, so this converter wraps the lines into one array and pretty-prints it.

Each non-empty line is parsed separately and blank lines are skipped. If a line is not valid JSON, the error tells you its line number, which makes it quick to find a truncated or hand-edited record in a large file. For example, three lines each holding an object become an array of three objects, formatted with two-space indentation.

Open a .jsonl or .ndjson file directly, or paste a few lines, then download the result as a .json file.`,
    faq: [
      { q: 'Is JSONL the same as NDJSON?', a: 'Practically yes. Both mean one JSON value per line, separated by newline characters.' },
      { q: 'How large a file can it handle?', a: 'Files of several megabytes convert quickly. Very large files are limited by your browser\'s memory.' },
    ],
  }),
];
