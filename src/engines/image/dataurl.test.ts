import { describe, it, expect } from 'vitest';
import { parseDataUrl } from './dataurl';

const PNG = 'iVBORw0KGgo=';

describe('parseDataUrl', () => {
  it('reads data URLs', () => {
    const r = parseDataUrl(`data:image/png;base64,${PNG}`);
    expect(r.mime).toBe('image/png');
    expect(r.bytes[1]).toBe(0x50);
  });
  it('sniffs bare Base64', () => {
    expect(parseDataUrl(PNG).mime).toBe('image/png');
    expect(parseDataUrl(btoa('\xff\xd8\xff')).mime).toBe('image/jpeg');
  });
  it('rejects junk', () => {
    expect(() => parseDataUrl('%%%')).toThrow(/Base64/);
  });
});
