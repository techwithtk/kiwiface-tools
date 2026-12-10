import { describe, it, expect } from 'vitest';
import { encodeOps as e } from './encode';

describe('encode ops', () => {
  it('base64 handles UTF-8', () => {
    expect(e['base64-encode']('héllo ✓', {})).toBe('aMOpbGxvIOKckw==');
    expect(e['base64-decode']('aMOpbGxvIOKckw==', {})).toBe('héllo ✓');
  });
  it('url encodes', () => {
    expect(e['url-encode']('a b&c', {})).toBe('a%20b%26c');
    expect(e['url-decode']('a+b%26c', {})).toBe('a b&c');
  });
  it('html entities', () => {
    expect(e['html-encode']('<a href="x">&</a>', {})).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
    expect(e['html-decode']('&lt;b&gt; &#65;&#x42; &amp;', {})).toBe('<b> AB &');
  });
  it('hashes', async () => {
    expect(await e.md5('abc', {})).toBe('900150983cd24fb0d6963f7d28e17f72');
    expect(await e.sha1('abc', {})).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
    expect(await e.sha256('abc', {})).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});
