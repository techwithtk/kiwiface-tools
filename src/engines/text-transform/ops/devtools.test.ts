import { describe, it, expect } from 'vitest';
import { devtoolOps as o, jsonToTs, jsonToGo, csvToMarkdown, punyEncodeLabel, punyDecodeLabel, toPunycode, fromPunycode, subnet, crc32, base32Encode, base32Decode, base58Encode, base58Decode, numberToWords, luhn, iban, isbn, chmod, htmlToJsx, flatten, unflatten, envToJson } from './devtools';

describe('devtools ops', () => {
  it('json to typescript/go', () => {
    const ts = jsonToTs('{"id":1,"tags":["a"],"owner":{"name":"x"},"items":[{"a":1},{"a":2,"b":true}]}');
    expect(ts).toContain('export interface Root {');
    expect(ts).toContain('tags: string[];');
    expect(ts).toContain('owner: Owner;');
    expect(ts).toContain('b?: boolean;');
    const go = jsonToGo('{"user_id":1,"price":2.5,"name":"x"}');
    expect(go).toMatch(/UserID\s+int64\s+`json:"user_id"`/);
    expect(go).toMatch(/Price\s+float64/);
  });
  it('tables', () => {
    expect(csvToMarkdown('a,b\n1,"x|y"')).toBe('| a | b |\n| --- | --- |\n| 1 | x\\|y |');
    expect(o['tsv-to-csv']('a\tb\n1\tx,y', {})).toBe('a,b\n1,"x,y"');
  });
  it('punycode round trip', () => {
    expect(punyEncodeLabel('münchen')).toBe('mnchen-3ya');
    expect(punyDecodeLabel('mnchen-3ya')).toBe('münchen');
    expect(toPunycode('bücher.example')).toBe('xn--bcher-kva.example');
    expect(fromPunycode('xn--bcher-kva.example')).toBe('bücher.example');
    expect(fromPunycode(toPunycode('日本語.jp'))).toBe('日本語.jp');
  });
  it('subnet', () => {
    const s = subnet('192.168.1.10/24');
    expect(s).toMatch(/Network address\s+192\.168\.1\.0/);
    expect(s).toMatch(/Broadcast address\s+192\.168\.1\.255/);
    expect(s).toMatch(/Usable hosts\s+254/);
    expect(subnet('10.0.0.5 255.255.255.252')).toMatch(/CIDR\s+10\.0\.0\.4\/30/);
  });
  it('checksums and bases', () => {
    expect(crc32('The quick brown fox jumps over the lazy dog')).toBe('414fa339');
    expect(base32Encode('foobar')).toBe('MZXW6YTBOI======');
    expect(base32Decode('MZXW6YTBOI======')).toBe('foobar');
    expect(base58Encode('hello world')).toBe('StV1DL6CwTryKyV');
    expect(base58Decode('StV1DL6CwTryKyV')).toBe('hello world');
  });
  it('validators and words', () => {
    expect(numberToWords('1234567')).toMatch(/^one million two hundred thirty-four thousand five hundred sixty-seven/);
    expect(numberToWords('12.05')).toMatch(/^twelve point zero five/);
    expect(luhn('4111 1111 1111 1111')).toMatch(/PASS/);
    expect(luhn('4111 1111 1111 1112')).toMatch(/FAIL/);
    expect(iban('GB82 WEST 1234 5698 7654 32')).toMatch(/Valid:\s+YES/);
    expect(iban('GB82 WEST 1234 5698 7654 33')).toMatch(/Valid:\s+NO/);
    expect(isbn('0-306-40615-2')).toMatch(/valid ✓[\s\S]*9780306406157/);
    expect(isbn('9780306406157')).toMatch(/ISBN-10:\s+0306406152/);
  });
  it('chmod, jsx, flatten, env', () => {
    expect(chmod('755')).toMatch(/rwxr-xr-x/);
    expect(chmod('rw-r--r--')).toMatch(/Octal:\s+644/);
    expect(htmlToJsx('<label class="a" for="x" style="font-size: 12px; color: red">Hi<br></label>')).toBe(`<label className="a" htmlFor="x" style={{ fontSize: '12px', color: 'red' }}>Hi<br /></label>`);
    expect(flatten({ a: { b: 1, c: [2, 3] } })).toEqual({ 'a.b': 1, 'a.c.0': 2, 'a.c.1': 3 });
    expect(unflatten({ 'a.b': 1, 'a.c.0': 2 })).toEqual({ a: { b: 1, c: [2] } });
    expect(JSON.parse(envToJson('# c\nA=1\nexport B="x y" # note\nC=\'q\''))).toEqual({ A: '1', B: 'x y', C: 'q' });
  });
  it('async ops: cron, toml', async () => {
    expect(await o.cron('*/5 * * * *', {})).toMatch(/Every 5 minutes/);
    const toml = await o['json-to-toml']('{"title":"x","db":{"port":5432}}', {});
    expect(toml).toContain('[db]');
    expect(JSON.parse(await o['toml-to-json'](toml, {}))).toEqual({ title: 'x', db: { port: 5432 } });
  });
});
