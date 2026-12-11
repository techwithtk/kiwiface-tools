import type { TextOp } from './types';

/** Prettier parsers we expose, with the plugin modules each needs. Loaded on demand. */
const PRETTIER: Record<string, () => Promise<unknown>[]> = {
  babel: () => [import('prettier/plugins/babel'), import('prettier/plugins/estree')],
  typescript: () => [import('prettier/plugins/typescript'), import('prettier/plugins/estree')],
  css: () => [import('prettier/plugins/postcss')],
  scss: () => [import('prettier/plugins/postcss')],
  less: () => [import('prettier/plugins/postcss')],
  html: () => [import('prettier/plugins/html'), import('prettier/plugins/babel'), import('prettier/plugins/estree'), import('prettier/plugins/postcss')],
  vue: () => [import('prettier/plugins/html'), import('prettier/plugins/babel'), import('prettier/plugins/estree'), import('prettier/plugins/postcss')],
  angular: () => [import('prettier/plugins/angular'), import('prettier/plugins/html'), import('prettier/plugins/babel'), import('prettier/plugins/estree'), import('prettier/plugins/postcss')],
  markdown: () => [import('prettier/plugins/markdown')],
  yaml: () => [import('prettier/plugins/yaml')],
  graphql: () => [import('prettier/plugins/graphql')],
};

/** First line of a parser error, with prettier's "(line:col)" kept: the code frame below it is noise in a small box. */
const tidy = (e: unknown) => new Error(String((e as Error)?.message ?? e).split('\n')[0].replace(/\s+/g, ' ').trim() || 'Could not parse this code.');

const prettier: TextOp = async (input, o) => {
  const parser = String(o.parser ?? 'babel');
  const [{ format }, ...plugins] = await Promise.all([import('prettier/standalone'), ...PRETTIER[parser]()]);
  try {
    return await format(input, {
      parser, plugins: plugins as never[],
      tabWidth: Number(o.tabWidth ?? 2), useTabs: false, printWidth: 100, singleQuote: o.singleQuote === true, proseWrap: 'preserve',
    });
  } catch (e) { throw tidy(e); }
};

const jsMinify: TextOp = async (input) => {
  const { minify } = await import('terser');
  try {
    const r = await minify(input, { compress: true, mangle: true, format: { comments: false }, module: /^\s*(import|export)\s/m.test(input) });
    return r.code ?? '';
  } catch (e) { throw tidy(e); }
};

const cssMinify: TextOp = async (input) => {
  const { minify } = await import('csso');
  try { return minify(input).css; } catch (e) { throw tidy(e); }
};

/** Conservative HTML minifier: drops comments and collapses whitespace, leaving pre, textarea, script and style untouched. */
export function htmlMinify(input: string): string {
  const keep: string[] = [];
  const stash = (m: string) => `\u0000${keep.push(m) - 1}\u0000`;
  let s = input.replace(/<(pre|textarea|script|style)\b[\s\S]*?<\/\1>/gi, stash);
  s = s.replace(/<!--(?!\[if)[\s\S]*?-->/g, '');
  s = s.replace(/\s+/g, ' ');
  s = s.replace(/>\s+</g, (m) => (/\n|  /.test(m) ? '><' : '> <')).replace(/> </g, '><');
  s = s.replace(/\s*(<\/?(?:html|head|body|meta|link|title|div|p|ul|ol|li|section|article|header|footer|nav|main|aside|table|thead|tbody|tr|td|th|h[1-6]|br|hr|form|option|select)\b[^>]*>)\s*/gi, '$1');
  return s.trim().replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
}

/** Collapse SQL whitespace without touching string literals or comments' line ends. */
export function sqlMinify(input: string): string {
  const parts = input.split(/('(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`)/);
  return parts.map((p, i) => (i % 2 ? p : p.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([(),;=<>+*/-])\s*/g, '$1')))
    .join('').trim();
}

const sqlFormat: TextOp = async (input, o) => {
  const { format } = await import('sql-formatter');
  try {
    return format(input, { language: String(o.language ?? 'sql') as never, tabWidth: 2, keywordCase: (o.keywordCase as 'upper') ?? 'upper' });
  } catch (e) { throw tidy(e); }
};

const mdToHtml: TextOp = async (input) => {
  const { marked } = await import('marked');
  return marked.parse(input, { async: false, gfm: true }) as string;
};

const htmlToMd: TextOp = async (input) => {
  const { default: Turndown } = await import('turndown');
  return new Turndown({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-' }).turndown(input);
};

const xmlOpts = { ignoreAttributes: false, preserveOrder: true, commentPropName: '#comment', cdataPropName: '#cdata', processEntities: false, ignoreDeclaration: false, ignorePiTags: false, trimValues: true };
async function xml(input: string, format: boolean) {
  const { XMLParser, XMLBuilder, XMLValidator } = await import('fast-xml-parser');
  const ok = XMLValidator.validate(input);
  if (ok !== true) throw new Error(`Invalid XML at line ${ok.err.line}: ${ok.err.msg}`);
  const tree = new XMLParser(xmlOpts).parse(input);
  return String(new XMLBuilder({ ...xmlOpts, format, indentBy: '  ', suppressEmptyNode: true }).build(tree)).trim();
}

export const codeOps: Record<string, TextOp> = {
  prettier,
  'js-minify': jsMinify,
  'css-minify': cssMinify,
  'html-minify': (s) => htmlMinify(s),
  'sql-format': sqlFormat,
  'sql-minify': (s) => sqlMinify(s),
  'markdown-to-html': mdToHtml,
  'html-to-markdown': htmlToMd,
  'xml-format': (s) => xml(s, true),
  'xml-minify': (s) => xml(s, false),
};
