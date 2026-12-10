import { describe, it, expect } from 'vitest';
import { dataOps, parseCsv } from './data';

describe('data ops', () => {
  it('formats and minifies JSON', () => {
    expect(dataOps['json-format']('{"a":1}', { indent: 2 })).toBe('{\n  "a": 1\n}');
    expect(dataOps['json-minify']('{ "a" : 1 }', {})).toBe('{"a":1}');
  });
  it('validates JSON', () => {
    expect(dataOps['json-validate']('[1]', {})).toBe('Valid JSON');
    expect(() => dataOps['json-validate']('{', {})).toThrow();
  });
  it('round-trips YAML', () => {
    expect(dataOps['json-to-yaml']('{"a":[1,2]}', {})).toBe('a:\n  - 1\n  - 2\n');
    expect(dataOps['yaml-to-json']('a: 1', {})).toBe('{\n  "a": 1\n}');
  });
  it('parses CSV with quotes', () => {
    expect(parseCsv('a,b\n"x, y","say ""hi"""')).toEqual([['a', 'b'], ['x, y', 'say "hi"']]);
  });
  it('converts CSV <-> JSON', () => {
    expect(JSON.parse(dataOps['csv-to-json']('name,age\nAna,30', {}) as string)).toEqual([{ name: 'Ana', age: '30' }]);
    expect(dataOps['json-to-csv']('[{"a":1,"b":"x,y"}]', {})).toBe('a,b\n1,"x,y"');
    expect(() => dataOps['json-to-csv']('{"a":1}', {})).toThrow(/array/);
  });
  it('converts XML <-> JSON', () => {
    expect(dataOps['json-to-xml']('{"note":{"to":"Ana"}}', {})).toContain('<to>Ana</to>');
    expect(JSON.parse(dataOps['xml-to-json']('<a><b>1</b></a>', {}) as string)).toEqual({ a: { b: 1 } });
  });
});
