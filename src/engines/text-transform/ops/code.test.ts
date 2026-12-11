import { describe, it, expect } from 'vitest';
import { codeOps, htmlMinify, sqlMinify } from './code';

const run = (op: string, s: string, o: Record<string, unknown> = {}) => Promise.resolve(codeOps[op](s, o));
describe('code ops', () => {
  it('prettier formats every parser', async () => {
    expect(await run('prettier', 'const a={b:1}', { parser: 'babel' })).toBe('const a = { b: 1 };\n');
    expect(await run('prettier', 'let x:number=1', { parser: 'typescript' })).toBe('let x: number = 1;\n');
    expect(await run('prettier', 'a{color:red}', { parser: 'css' })).toBe('a {\n  color: red;\n}\n');
    expect(await run('prettier', '$c:red;a{b{color:$c}}', { parser: 'scss' })).toContain('  b {');
    expect(await run('prettier', '@c:red;a{color:@c}', { parser: 'less' })).toContain('color: @c;');
    expect(await run('prettier', '<div><p>hi</p></div>', { parser: 'html' })).toBe('<div><p>hi</p></div>\n');
    expect(await run('prettier', '<template><div>{{a}}</div></template>', { parser: 'vue' })).toContain('{{ a }}');
    expect(await run('prettier', '# Hi\n* a\n* b', { parser: 'markdown' })).toBe('# Hi\n\n- a\n- b\n');
    expect(await run('prettier', 'a:   1\nb:\n    - x', { parser: 'yaml' })).toBe('a: 1\nb:\n  - x\n');
    expect(await run('prettier', 'query{a{b}}', { parser: 'graphql' })).toBe('query {\n  a {\n    b\n  }\n}\n');
    await expect(run('prettier', 'const = ;', { parser: 'babel' })).rejects.toThrow(/\(1:7\)|Unexpected/);
  });
  it('minifies', async () => {
    expect(await run('js-minify', 'function add(first, second) { return first + second; }\nconsole.log(add(1, 2));')).toMatch(/^function add\((\w),(\w)\)\{return \1\+\2\}console\.log\(add\(1,2\)\);$/);
    expect(await run('css-minify', 'a {  color: #ff0000 ; }\n/* x */ b{margin:0px}')).toBe('a{color:red}b{margin:0}');
    expect(htmlMinify('<div>\n  <!-- c -->\n  <p>Hello   <b>world</b></p>\n  <pre>  keep\n  me </pre>\n</div>')).toBe('<div><p>Hello <b>world</b></p><pre>  keep\n  me </pre></div>');
    expect(sqlMinify("SELECT a ,  b\nFROM t -- c\nWHERE x = 'a  b'")).toBe("SELECT a,b FROM t WHERE x='a  b'");
  });
  it('sql formats per dialect', async () => {
    expect(await run('sql-format', 'select a,b from t where x=1', { language: 'postgresql' })).toBe('SELECT\n  a,\n  b\nFROM\n  t\nWHERE\n  x = 1');
    await expect(run('sql-format', 'select from where (', {})).rejects.toThrow();
  });
  it('markdown, html and xml', async () => {
    expect(await run('markdown-to-html', '# Hi\n\n**b**')).toBe('<h1>Hi</h1>\n<p><strong>b</strong></p>\n');
    expect(await run('html-to-markdown', '<h1>Hi</h1><p><strong>b</strong> <a href="https://x.y">l</a></p>')).toBe('# Hi\n\n**b** [l](https://x.y)');
    expect(await run('xml-format', '<?xml version="1.0"?><a x="1"><b>t</b><c/></a>')).toBe('<?xml version="1.0"?>\n<a x="1">\n  <b>t</b>\n  <c/>\n</a>');
    expect(await run('xml-minify', '<a>\n  <b>t</b>\n</a>')).toBe('<a><b>t</b></a>');
    await expect(run('xml-format', '<a><b></a>')).rejects.toThrow(/line 1/);
  });
});
