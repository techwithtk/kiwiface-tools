import type { FaqItem, ToolDef } from '../types';
import { dev } from './helpers';

const LOCAL = 'Your code is processed in your browser and never uploaded, so it is safe for private repositories, client work and code under NDA. The formatting engine loads the first time you use the tool, then works offline.';
interface D { slug: string; title: string; op: string; opts?: Record<string, unknown>; placeholder: string; ext: string; accepts: string[]; summary: string; keywords: string[]; body: string; faq: FaqItem[] }
const d = ({ op, opts, placeholder, ext, body, ...x }: D): ToolDef =>
  dev({ ...x, params: { op, opts, placeholder, outputExt: ext }, body: `${body}\n\n${LOCAL}` });

const PRETTIER = 'Formatting uses Prettier, the open-source code formatter used by most JavaScript projects, so the output matches what your editor and CI would produce with default settings: 2-space indentation and a 100-character line width.';
const ERR = 'If the code has a syntax error, the tool shows the error message with its line and column instead of guessing, so you can fix the mistake.';

interface F { slug: string; title: string; parser: string; lang: string; ext: string; accepts: string[]; placeholder: string; about: string; kw: string[]; faq: FaqItem }
const FORMATTERS: F[] = [
  { slug: 'javascript-formatter', title: 'JavaScript Formatter & Beautifier', parser: 'babel', lang: 'JavaScript', ext: '.js', accepts: ['.js', '.mjs', '.cjs', '.jsx'], placeholder: 'function hello(name){if(!name){return "Hi"}return `Hi ${name}`}',
    about: 'Paste minified, messy or inconsistently indented JavaScript and get clean, readable code. Modern syntax is fully supported: ES modules, classes, async/await, optional chaining, JSX and the latest proposals Babel understands.', kw: ['javascript formatter', 'js beautifier', 'format javascript', 'prettify js', 'unminify javascript'],
    faq: { q: 'Can it unminify JavaScript?', a: 'It restores indentation and line breaks, which makes minified code readable. Variable names that were shortened by a minifier cannot be recovered.' } },
  { slug: 'typescript-formatter', title: 'TypeScript Formatter', parser: 'typescript', lang: 'TypeScript', ext: '.ts', accepts: ['.ts', '.tsx', '.mts', '.cts'], placeholder: 'interface User{id:number;name?:string}\nconst greet=(u:User):string=>`Hi ${u.name??"there"}`',
    about: 'Format TypeScript and TSX with types, interfaces, generics, enums, decorators and satisfies expressions laid out cleanly. It uses the official TypeScript parser, so new syntax is handled correctly.', kw: ['typescript formatter', 'ts formatter', 'format typescript', 'tsx formatter', 'typescript beautifier'],
    faq: { q: 'Does it type-check my code?', a: 'No. It only parses and reformats. Type errors are not reported, but syntax errors are.' } },
  { slug: 'jsx-formatter', title: 'JSX & React Code Formatter', parser: 'babel', lang: 'JSX', ext: '.jsx', accepts: ['.jsx', '.js'], placeholder: 'export default function App(){return <div className="app"><h1>Hello</h1><Button onClick={()=>alert("hi")}>Click</Button></div>}',
    about: 'Format React components written in JSX. Long element trees are broken across lines with attributes aligned, and wrapping parentheses are added around multi-line JSX the way most React codebases expect.', kw: ['jsx formatter', 'react formatter', 'format jsx', 'react code beautifier'],
    faq: { q: 'Does it support TSX?', a: 'Use the TypeScript Formatter for .tsx files: it understands both types and JSX.' } },
  { slug: 'css-formatter', title: 'CSS Formatter & Beautifier', parser: 'css', lang: 'CSS', ext: '.css', accepts: ['.css'], placeholder: '.btn{color:#fff;background:#6aa84f;padding:8px 16px}.btn:hover{background:#4e7d3a}@media(max-width:600px){.btn{width:100%}}',
    about: 'Turn compressed or messy CSS into neatly indented rules, one declaration per line. Media queries, nesting, custom properties, @layer and @container rules are all supported.', kw: ['css formatter', 'css beautifier', 'format css', 'prettify css', 'unminify css'],
    faq: { q: 'Will it change my styles?', a: 'No. Only whitespace and formatting change. Selectors, values and their order stay exactly the same.' } },
  { slug: 'scss-formatter', title: 'SCSS Formatter', parser: 'scss', lang: 'SCSS', ext: '.scss', accepts: ['.scss'], placeholder: '$brand:#6aa84f;@mixin btn($c){color:$c;padding:8px}.card{.title{@include btn($brand);&:hover{opacity:.8}}}',
    about: 'Format Sass files written in SCSS syntax: variables, mixins, includes, nesting, maps, @use and @forward. Nested selectors get consistent indentation so the structure is easy to follow.', kw: ['scss formatter', 'sass formatter', 'format scss', 'scss beautifier'],
    faq: { q: 'Does it support the indented Sass syntax?', a: 'No. It supports SCSS (with braces and semicolons), which is what most projects use.' } },
  { slug: 'less-formatter', title: 'LESS Formatter', parser: 'less', lang: 'LESS', ext: '.less', accepts: ['.less'], placeholder: '@brand:#6aa84f;.mixin(@c){color:@c}.card{.title{.mixin(@brand);&:hover{opacity:.8}}}',
    about: 'Format LESS stylesheets with variables, mixins, guards, operations and nested rules laid out consistently. Useful for older Bootstrap themes and projects that still use LESS.', kw: ['less formatter', 'less beautifier', 'format less css'],
    faq: { q: 'Does it compile LESS to CSS?', a: 'No. It reformats LESS source. Use your build tool to compile it.' } },
  { slug: 'html-formatter', title: 'HTML Formatter & Beautifier', parser: 'html', lang: 'HTML', ext: '.html', accepts: ['.html', '.htm'], placeholder: '<!doctype html><html><head><title>Kiwi</title><style>body{margin:0}</style></head><body><nav><a href="/">Home</a><a href="/about">About</a></nav><main><h1>Hello</h1><p>Welcome</p></main></body></html>',
    about: 'Indent HTML so the nesting of elements is clear. Embedded <script> and <style> blocks are formatted as JavaScript and CSS too. Whitespace-sensitive inline elements are handled carefully so the page renders the same as before.', kw: ['html formatter', 'html beautifier', 'format html', 'prettify html', 'indent html'],
    faq: { q: 'Why does it sometimes put > on its own line?', a: 'Prettier avoids adding whitespace between inline elements, because that would change how the page looks. Breaking inside the tag keeps rendering identical.' } },
  { slug: 'vue-formatter', title: 'Vue SFC Formatter', parser: 'vue', lang: 'Vue', ext: '.vue', accepts: ['.vue'], placeholder: '<template><div class="card"><h1>{{title}}</h1><button @click="count++">{{count}}</button></div></template><script setup>import {ref} from "vue";const count=ref(0);const title="Hi"</script>',
    about: 'Format Vue single-file components: the template, script and style blocks are each formatted with the right rules, including interpolations, directives like v-if and @click, and <script setup>.', kw: ['vue formatter', 'format vue file', 'vue sfc beautifier'],
    faq: { q: 'Does it support TypeScript in Vue files?', a: 'Plain JavaScript script blocks are fully supported. For lang="ts" blocks, format the script part with the TypeScript Formatter.' } },
  { slug: 'markdown-formatter', title: 'Markdown Formatter', parser: 'markdown', lang: 'Markdown', ext: '.md', accepts: ['.md', '.markdown'], placeholder: '# Title\nSome *text* here.\n* item one\n* item two\n\n|a|b|\n|-|-|\n|1|2|',
    about: 'Tidy Markdown files: consistent list markers, blank lines around headings and code blocks, aligned tables and normalised emphasis. Line wrapping of paragraphs is left as you wrote it.', kw: ['markdown formatter', 'format markdown', 'markdown beautifier', 'md formatter', 'markdown table formatter'],
    faq: { q: 'Does it align tables?', a: 'Yes. Table columns are padded so they line up in plain text.' } },
  { slug: 'yaml-formatter', title: 'YAML Formatter', parser: 'yaml', lang: 'YAML', ext: '.yaml', accepts: ['.yaml', '.yml'], placeholder: 'name:   kiwi\nservices:\n    web:\n        image: nginx\n        ports: [ "80:80" ]',
    about: 'Re-indent YAML with consistent 2-space indentation and spacing. Comments, anchors, aliases and multi-document files are kept. Handy for Kubernetes manifests, Docker Compose files, GitHub Actions workflows and config files.', kw: ['yaml formatter', 'yaml beautifier', 'format yaml', 'yml formatter', 'yaml prettify'],
    faq: { q: 'Does it validate YAML?', a: 'Yes. Invalid YAML shows a parse error with the line number instead of output.' } },
  { slug: 'graphql-formatter', title: 'GraphQL Formatter', parser: 'graphql', lang: 'GraphQL', ext: '.graphql', accepts: ['.graphql', '.gql'], placeholder: 'query GetUser($id:ID!){user(id:$id){id name posts(first:5){edges{node{title}}}}}',
    about: 'Format GraphQL queries, mutations, fragments and schema definitions. Nested selection sets are indented one level per depth, which makes large queries copied from network tools readable again.', kw: ['graphql formatter', 'format graphql query', 'graphql beautifier', 'gql formatter'],
    faq: { q: 'Does it work with schema files?', a: 'Yes. Type definitions, enums, inputs, directives and SDL comments are all supported.' } },
];
const formatters = FORMATTERS.map((f) => d({
  slug: f.slug, title: f.title, op: 'prettier', opts: { parser: f.parser }, placeholder: f.placeholder, ext: f.ext, accepts: [...f.accepts, 'text/plain'],
  summary: `Format and beautify ${f.lang} code online with Prettier. Paste or open a file, get clean code to copy or download.`,
  keywords: f.kw,
  body: `${f.about}\n\n${PRETTIER}\n\n${ERR} You can open a ${f.accepts[0]} file directly and download the result with the same extension.`,
  faq: [f.faq, { q: 'Which style does it use?', a: 'Prettier defaults: 2 spaces, double quotes, semicolons and a 100-character print width.' }],
}));

const SQL_DIALECTS: [string, string, string, string][] = [
  ['sql', 'sql-formatter', 'SQL Formatter', 'Standard SQL works for most databases. If your query uses vendor-specific syntax, pick the matching dialect page for the best result.'],
  ['mysql', 'mysql-formatter', 'MySQL Formatter', 'The MySQL dialect understands backtick-quoted identifiers, LIMIT offset syntax, ON DUPLICATE KEY UPDATE, user variables and MySQL functions.'],
  ['postgresql', 'postgresql-formatter', 'PostgreSQL Formatter', 'The PostgreSQL dialect handles :: casts, dollar-quoted strings, RETURNING, JSONB operators like -> and ->>, array syntax and window functions.'],
  ['sqlite', 'sqlite-formatter', 'SQLite Formatter', 'The SQLite dialect supports SQLite keywords, ? and :name parameters, UPSERT and the type-flexible syntax used in mobile and embedded apps.'],
  ['transactsql', 'sql-server-formatter', 'SQL Server (T-SQL) Formatter', 'The T-SQL dialect understands square-bracket identifiers, TOP, @variables, GO batch separators, CROSS APPLY and Microsoft SQL Server functions.'],
  ['plsql', 'oracle-sql-formatter', 'Oracle PL/SQL Formatter', 'The PL/SQL dialect handles Oracle syntax such as CONNECT BY, ROWNUM, :bind variables, q-quoted strings and the DUAL table.'],
  ['bigquery', 'bigquery-sql-formatter', 'BigQuery SQL Formatter', 'The BigQuery dialect supports backtick table paths like `project.dataset.table`, STRUCT and ARRAY types, UNNEST, QUALIFY and @parameters.'],
  ['snowflake', 'snowflake-sql-formatter', 'Snowflake SQL Formatter', 'The Snowflake dialect understands $variables, : path access for semi-structured data, QUALIFY, FLATTEN and Snowflake functions.'],
  ['mariadb', 'mariadb-formatter', 'MariaDB Formatter', 'The MariaDB dialect follows MySQL syntax plus MariaDB extensions such as RETURNING on INSERT and DELETE, and sequences.'],
  ['redshift', 'redshift-sql-formatter', 'Amazon Redshift SQL Formatter', 'The Redshift dialect follows PostgreSQL syntax with Redshift additions such as DISTKEY, SORTKEY, UNLOAD and COPY options.'],
  ['spark', 'spark-sql-formatter', 'Spark SQL Formatter', 'The Spark SQL dialect understands Databricks and Apache Spark syntax, including LATERAL VIEW, CLUSTER BY, backtick identifiers and higher-order functions.'],
  ['duckdb', 'duckdb-sql-formatter', 'DuckDB SQL Formatter', 'The DuckDB dialect supports DuckDB extras such as FROM-first queries, list and struct literals, EXCLUDE and REPLACE in SELECT *, and PIVOT.'],
  ['trino', 'trino-sql-formatter', 'Trino & Presto SQL Formatter', 'The Trino dialect covers Trino and Presto syntax: catalog.schema.table names, ROW and MAP types, UNNEST and lambda expressions.'],
  ['clickhouse', 'clickhouse-sql-formatter', 'ClickHouse SQL Formatter', 'The ClickHouse dialect understands ENGINE clauses, ARRAY JOIN, FINAL, SAMPLE and ClickHouse\'s many functions.'],
];
const sql = SQL_DIALECTS.map(([language, slug, title, about]) => d({
  slug, title, op: 'sql-format', opts: { language }, ext: '.sql', accepts: ['.sql', 'text/plain'],
  placeholder: language === 'transactsql' ? 'select top 10 [id],[name] from [dbo].[users] u left join orders o on o.user_id=u.id where u.active=1 order by [name]'
    : 'select u.id,u.name,count(o.id) as orders from users u left join orders o on o.user_id=u.id where u.active=1 group by u.id,u.name having count(o.id)>2 order by orders desc limit 10',
  summary: `Format ${title.replace(' Formatter', '')} queries online: keywords in uppercase, clauses on new lines, joins and subqueries indented.`.slice(0, 160),
  keywords: [title.toLowerCase(), `format ${language === 'sql' ? 'sql' : title.split(' ')[0].toLowerCase()} query`, 'sql beautifier', 'sql pretty print'],
  body: `Paste a long one-line query and get readable SQL: each clause (SELECT, FROM, JOIN, WHERE, GROUP BY, ORDER BY) starts a new line, column lists are one per line, and subqueries and CASE expressions are indented. Keywords are written in uppercase.\n\n${about}\n\nFormatting uses the open-source sql-formatter library. It only changes whitespace and keyword case, never the logic of the query. If the query cannot be parsed, the error points to where the problem is. You can open a .sql file and download the formatted result.`,
  faq: [
    { q: 'Does it run my query?', a: 'No. It only reformats the text. Nothing connects to a database.' },
    { q: 'Can it format several statements?', a: 'Yes. Statements separated by semicolons are formatted one after another, separated by a blank line.' },
  ],
}));

export const codeTools: ToolDef[] = [
  ...formatters,
  ...sql,
  d({
    slug: 'sql-minifier', title: 'SQL Minifier', op: 'sql-minify', ext: '.sql', accepts: ['.sql', 'text/plain'],
    placeholder: "SELECT id,\n       name -- user name\nFROM users\nWHERE status = 'active  now'\nORDER BY name;",
    summary: 'Compress SQL to a single line: removes comments and extra whitespace while leaving string literals untouched.',
    keywords: ['sql minifier', 'minify sql', 'compress sql', 'sql one line'],
    body: 'Paste SQL and get it on one compact line. Line comments (--) and block comments are removed, runs of spaces and line breaks become a single space, and spaces around commas, brackets and operators are dropped.\n\nText inside single quotes, double quotes and backticks is never changed, so string values and quoted identifiers stay exactly as written.\n\nOne-line SQL is handy for embedding queries in code, JSON config, environment variables, log searches and spreadsheet cells. To make it readable again, use the SQL Formatter.',
    faq: [{ q: 'Can minifying break my query?', a: 'Only whitespace and comments are removed outside quotes, which databases ignore. Test unusual vendor syntax before relying on it.' }, { q: 'Are comments kept?', a: 'No. All comments are removed.' }],
  }),
  d({
    slug: 'javascript-minifier', title: 'JavaScript Minifier', op: 'js-minify', ext: '.min.js', accepts: ['.js', '.mjs', 'text/plain'],
    placeholder: 'function calculateTotal(items) {\n  // add up prices\n  let total = 0;\n  for (const item of items) {\n    total += item.price * item.quantity;\n  }\n  return total;\n}\nconsole.log(calculateTotal([{ price: 2, quantity: 3 }]));',
    summary: 'Minify JavaScript with Terser: removes whitespace and comments, shortens names and compresses code for production.',
    keywords: ['javascript minifier', 'minify js', 'js compressor', 'uglify javascript', 'terser online'],
    body: 'Paste JavaScript and get a minified version that loads faster. The tool uses Terser, the minifier behind most modern bundlers, to strip whitespace and comments, rename local variables to short names and apply safe compressions such as removing dead code and folding constants.\n\nFiles with import or export statements are minified as ES modules, so top-level names are kept for other modules. Plain scripts are treated as classic scripts. Modern syntax up to the latest ECMAScript is supported.\n\nMinified code is hard to read, so keep your original source. Typical savings are 30 to 60 percent before gzip compression.',
    faq: [{ q: 'Will the minified code behave the same?', a: 'Yes. Terser only applies transformations that keep behaviour the same for standard JavaScript.' }, { q: 'Does it create a source map?', a: 'Not in this tool. Use a bundler such as Vite or esbuild when you need source maps.' }],
  }),
  d({
    slug: 'css-minifier', title: 'CSS Minifier', op: 'css-minify', ext: '.min.css', accepts: ['.css', 'text/plain'],
    placeholder: '/* Buttons */\n.button {\n  color: #ffffff;\n  background-color: #ff0000;\n  margin: 0px 0px 0px 0px;\n}\n.button:hover {\n  background-color: #cc0000;\n}',
    summary: 'Minify CSS with CSSO: strips whitespace and comments, shortens colours and values and merges duplicate rules.',
    keywords: ['css minifier', 'minify css', 'css compressor', 'compress css online'],
    body: 'Paste CSS and get a smaller file for production. The tool uses CSSO, which goes beyond removing whitespace: it shortens colours (#ffffff becomes #fff), drops unnecessary units (0px becomes 0), collapses shorthand values and merges rules with identical selectors or declarations where it is safe.\n\nComments are removed, except /*! important */ comments, which are kept for licence notices.\n\nSmaller CSS downloads and parses faster, which helps your page render sooner and improves Core Web Vitals. Keep the original file for editing and serve the minified version.',
    faq: [{ q: 'Can minifying break my CSS?', a: 'CSSO only applies restructuring it can prove is safe. If something looks different, report the CSS and minify without restructuring in your build tool.' }, { q: 'Are licence comments kept?', a: 'Yes. Comments starting with /*! are preserved.' }],
  }),
  d({
    slug: 'html-minifier', title: 'HTML Minifier', op: 'html-minify', ext: '.min.html', accepts: ['.html', '.htm', 'text/plain'],
    placeholder: '<!DOCTYPE html>\n<html>\n  <head>\n    <!-- page title -->\n    <title>Kiwi</title>\n  </head>\n  <body>\n    <p>Hello    <b>world</b></p>\n    <pre>  spacing kept\n  here </pre>\n  </body>\n</html>',
    summary: 'Minify HTML: removes comments and collapses whitespace while leaving pre, textarea, script and style blocks intact.',
    keywords: ['html minifier', 'minify html', 'compress html', 'html compressor'],
    body: 'Paste HTML and get a compact version with comments removed and whitespace collapsed. Spaces between block elements such as div, p, li and table cells are removed entirely, while a single space is kept between inline elements so words do not run together.\n\nContent inside <pre>, <textarea>, <script> and <style> is left exactly as it is, because whitespace matters there. Conditional comments for old Internet Explorer are kept.\n\nThis is a conservative minifier designed never to change how a page looks. For JavaScript and CSS inside the page, use the JavaScript Minifier and CSS Minifier on those parts.',
    faq: [{ q: 'Is my inline JavaScript minified?', a: 'No. Script and style blocks are kept unchanged for safety. Minify them separately.' }, { q: 'How much smaller will my HTML get?', a: 'Typically 10 to 25 percent, depending on how much indentation and how many comments the file has.' }],
  }),
  d({
    slug: 'xml-formatter', title: 'XML Formatter & Validator', op: 'xml-format', ext: '.xml', accepts: ['.xml', '.svg', '.rss', '.xsd', 'text/plain'],
    placeholder: '<?xml version="1.0" encoding="UTF-8"?><catalog><book id="b1"><title>Kiwi Guide</title><price currency="USD">9.99</price></book><book id="b2"><title>Fruit Facts</title></book></catalog>',
    summary: 'Format and validate XML: pretty-print with 2-space indentation, or see the line and reason when the XML is invalid.',
    keywords: ['xml formatter', 'xml beautifier', 'format xml', 'xml validator', 'pretty print xml'],
    body: 'Paste XML on one line or with messy indentation and get it pretty-printed with one element per line and 2-space indentation. Attributes, the XML declaration, comments and CDATA sections are kept.\n\nBefore formatting, the XML is checked for well-formedness: unclosed tags, mismatched names, bad attributes and duplicate attributes are reported with the line number, so it doubles as a quick XML validator.\n\nWorks for SOAP messages, RSS and Atom feeds, sitemaps, SVG files, Android layouts, Maven pom.xml files and configuration files.',
    faq: [{ q: 'Does it validate against a schema (XSD)?', a: 'No. It checks that the XML is well-formed, not that it matches a schema.' }, { q: 'Are comments kept?', a: 'Yes. Comments and CDATA sections are kept in place.' }],
  }),
  d({
    slug: 'xml-minifier', title: 'XML Minifier', op: 'xml-minify', ext: '.xml', accepts: ['.xml', '.svg', 'text/plain'],
    placeholder: '<catalog>\n  <book id="b1">\n    <title>Kiwi Guide</title>\n  </book>\n</catalog>',
    summary: 'Minify XML by removing indentation and line breaks between elements. Checks that the XML is well-formed first.',
    keywords: ['xml minifier', 'minify xml', 'compress xml', 'xml one line'],
    body: 'Paste formatted XML and get it on a single line with the whitespace between elements removed. Text content inside elements is trimmed, and attributes, comments and CDATA sections are kept.\n\nThe XML is validated first, so you get a clear error with a line number instead of broken output if a tag is not closed or names do not match.\n\nCompact XML is useful for API payloads, embedding XML in JSON or code, storing it in a database column, and reducing the size of config files and feeds sent over the network.',
    faq: [{ q: 'Is whitespace inside text kept?', a: 'Leading and trailing whitespace in text nodes is trimmed. Spaces between words are kept.' }, { q: 'Can I make it readable again?', a: 'Yes. Use the XML Formatter.' }],
  }),
  d({
    slug: 'markdown-to-html', title: 'Markdown to HTML Converter', op: 'markdown-to-html', ext: '.html', accepts: ['.md', '.markdown', 'text/plain'],
    placeholder: '# Release notes\n\nVersion **2.0** adds:\n\n- Dark mode\n- [Faster search](https://kiwiface.com)\n\n```js\nconsole.log("hi")\n```\n\n| Plan | Price |\n|------|-------|\n| Free | $0 |',
    summary: 'Convert Markdown to clean HTML, including GitHub-style tables, task lists, fenced code blocks and autolinks.',
    keywords: ['markdown to html', 'md to html', 'convert markdown', 'markdown converter', 'markdown parser'],
    body: 'Paste Markdown and get the matching HTML to copy into a website, CMS, email template or documentation page. The converter uses marked with GitHub Flavored Markdown, so tables, strikethrough, task lists, fenced code blocks and automatic links work as they do on GitHub.\n\nThe output is plain semantic HTML (h1 to h6, p, ul, ol, table, pre and code) with no classes or inline styles, ready for your own CSS.\n\nRaw HTML inside the Markdown is passed through as written. If you convert Markdown from people you do not trust, sanitise the HTML before putting it on a website.',
    faq: [{ q: 'Does it add syntax highlighting?', a: 'No. Code blocks get a language-xxx class so you can add a highlighter such as Prism or highlight.js.' }, { q: 'Which Markdown flavour is supported?', a: 'CommonMark with GitHub Flavored Markdown extensions.' }],
  }),
  d({
    slug: 'html-to-markdown', title: 'HTML to Markdown Converter', op: 'html-to-markdown', ext: '.md', accepts: ['.html', '.htm', 'text/plain'],
    placeholder: '<h1>Welcome</h1><p>This is <strong>bold</strong> and <em>italic</em> with a <a href="https://kiwiface.com">link</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm install</code></pre>',
    summary: 'Convert HTML to Markdown: headings, links, lists, emphasis, images and code blocks become clean Markdown.',
    keywords: ['html to markdown', 'convert html to md', 'html2md', 'html to markdown converter'],
    body: 'Paste HTML from a web page, CMS or email and get readable Markdown for README files, wikis, static site generators, note apps and AI prompts. Headings become # lines, links become [text](url), lists become - items and code blocks become fenced ``` blocks.\n\nThe conversion uses Turndown, a well-tested open-source library. Elements Markdown cannot represent, such as layout divs and spans, are reduced to their text content.\n\nTip: to convert part of a web page, select it in your browser, copy, and use the HTML view of your clipboard, or right-click the element in developer tools and copy its outer HTML.',
    faq: [{ q: 'Are tables converted?', a: 'Simple tables become text rows. For complex tables, Markdown may not be the right format.' }, { q: 'Are images kept?', a: 'Yes. Images become ![alt](src) with the original image address.' }],
  }),
];
