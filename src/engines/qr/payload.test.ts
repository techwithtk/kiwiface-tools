import { describe, it, expect } from 'vitest';
import JsBarcode from 'jsbarcode';
import { BARCODES, Incomplete, build, classify, icsDate, normalizeUrl } from './payload';

describe('qr payloads', () => {
  it('urls', () => {
    expect(normalizeUrl('example.com')).toBe('https://example.com');
    expect(normalizeUrl('http://a.b/c')).toBe('http://a.b/c');
    expect(() => normalizeUrl('hello')).toThrow(/web address/);
    expect(() => build('url', {})).toThrow(Incomplete);
  });
  it('profile', () => {
    expect(build('profile', { user: '@kiwi' }, 'https://instagram.com/')).toBe('https://instagram.com/kiwi');
    expect(build('profile', { user: 'https://x.com/kiwi' }, 'https://instagram.com/')).toBe('https://x.com/kiwi');
  });
  it('wifi escapes', () => {
    expect(build('wifi', { ssid: 'My;Net', auth: 'WPA', pass: 'p:a"ss' })).toBe('WIFI:T:WPA;S:My\\;Net;P:p\\:a\\"ss;;');
    expect(build('wifi', { ssid: 'Open', auth: 'nopass', hidden: '1' })).toBe('WIFI:T:nopass;S:Open;H:true;;');
    expect(() => build('wifi', { ssid: 'x', auth: 'WPA' })).toThrow(/password/);
  });
  it('vcard', () => {
    const v = build('vcard', { first: 'Ana', last: 'Lee', phone: '+1 (555) 123', org: 'A, B', city: 'Paris' });
    expect(v).toContain('N:Lee;Ana;;;');
    expect(v).toContain('FN:Ana Lee');
    expect(v).toContain('TEL;TYPE=CELL:+1555123');
    expect(v).toContain('ORG:A\\, B');
    expect(v).toContain('ADR;TYPE=WORK:;;;Paris;;;');
  });
  it('email, sms, phone, whatsapp', () => {
    expect(build('email', { to: 'a@b.co', subject: 'Hi there' })).toBe('mailto:a@b.co?subject=Hi%20there');
    expect(() => build('email', { to: 'nope' })).toThrow();
    expect(build('sms', { phone: '+1 555', body: 'yo' })).toBe('SMSTO:+1555:yo');
    expect(build('phone', { phone: '+44 20 7946' })).toBe('tel:+44207946');
    expect(build('whatsapp', { phone: '+44 7700 900123', body: 'hi' })).toBe('https://wa.me/447700900123?text=hi');
  });
  it('geo, event, upi, bitcoin', () => {
    expect(build('geo', { lat: '51.5', lng: '-0.12' })).toBe('geo:51.5,-0.12');
    expect(build('geo', { lat: '51.5', lng: '-0.12', map: 'google' })).toBe('https://www.google.com/maps?q=51.5,-0.12');
    expect(() => build('geo', { lat: '91', lng: '0' })).toThrow(/Latitude/);
    expect(icsDate('2026-12-11T09:30')).toBe('20261211T093000');
    const e = build('event', { title: 'Party; fun', start: '2026-12-11T19:00', end: '2026-12-11T23:00' });
    expect(e).toContain('SUMMARY:Party\\; fun');
    expect(e).toContain('DTEND:20261211T230000');
    expect(() => build('event', { title: 'x', start: '2026-12-11T19:00', end: '2026-12-11T18:00' })).toThrow(/before/);
    expect(build('upi', { pa: 'kiwi@okbank', pn: 'Kiwi Shop', am: '10' })).toBe('upi://pay?pa=kiwi%40okbank&pn=Kiwi%20Shop&am=10&cu=INR');
    expect(build('bitcoin', { addr: 'bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq', amount: '0.01' })).toBe('bitcoin:bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq?amount=0.01');
  });
  it('classifies', () => {
    expect(classify('https://x.com')).toBe('Web link');
    expect(classify('WIFI:T:WPA;S:a;;')).toBe('Wi-Fi network');
    expect(classify('hello')).toBe('Text');
  });
  it('every barcode example is valid for JsBarcode', () => {
    for (const [fmt, { example }] of Object.entries(BARCODES)) {
      let ok = false;
      const enc = { valid: (v: boolean) => { ok = v; } };
      // JsBarcode needs a render target; an object with an options-only API is enough via the "encodings" call path.
      try { JsBarcode({} as never, example, { format: fmt, ...enc }); } catch { /* renderer missing in node */ }
      expect(ok, fmt).toBe(true);
    }
  });
});
