/** Builds the text encoded in a QR code for each content type. Pure functions, no DOM. */
export type Kind = 'text' | 'url' | 'profile' | 'wifi' | 'vcard' | 'email' | 'sms' | 'phone' | 'whatsapp' | 'geo' | 'event' | 'upi' | 'bitcoin';
export type Vals = Record<string, string>;
export interface Field { key: string; label: string; type?: 'text' | 'textarea' | 'select' | 'checkbox' | 'datetime-local'; options?: [string, string][]; placeholder?: string; def?: string; optional?: boolean }

export class Incomplete extends Error {}
const need = (v: Vals, ...keys: string[]) => { for (const k of keys) if (!v[k]?.trim()) throw new Incomplete(k); };

/** Escape for WIFI: and MECARD-style payloads. */
const wifiEsc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
/** Escape for vCard / iCalendar text values. */
const icsEsc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([;,])/g, '\\$1');
const digits = (s: string) => s.replace(/[^\d+]/g, '');

export function normalizeUrl(s: string): string {
  const t = s.trim();
  if (!t) throw new Incomplete('url');
  if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return t;
  if (!/^[^\s/]+\.[^\s]{2,}/.test(t)) throw new Error('Enter a web address like example.com or https://example.com.');
  return `https://${t}`;
}

/** "2026-12-11T10:00" -> "20261211T100000" (floating local time). */
export function icsDate(s: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s);
  if (!m) throw new Error('Enter a valid date and time.');
  return `${m[1]}${m[2]}${m[3]}T${m[4]}${m[5]}00`;
}

export const FIELDS: Record<Kind, Field[]> = {
  text: [{ key: 'text', label: 'Text', type: 'textarea', placeholder: 'Any text, up to about 2,900 characters' }],
  url: [{ key: 'url', label: 'Website address', placeholder: 'https://example.com' }],
  profile: [{ key: 'user', label: 'Username or profile link', placeholder: 'yourname' }],
  wifi: [
    { key: 'ssid', label: 'Network name (SSID)', placeholder: 'MyHomeWiFi' },
    { key: 'auth', label: 'Security', type: 'select', options: [['WPA', 'WPA / WPA2 / WPA3'], ['WEP', 'WEP'], ['nopass', 'None (open network)']], def: 'WPA' },
    { key: 'pass', label: 'Password', optional: true },
    { key: 'hidden', label: 'Hidden network', type: 'checkbox', def: '' },
  ],
  vcard: [
    { key: 'first', label: 'First name' }, { key: 'last', label: 'Last name', optional: true },
    { key: 'phone', label: 'Mobile', optional: true, placeholder: '+1 555 123 4567' }, { key: 'email', label: 'Email', optional: true },
    { key: 'org', label: 'Company', optional: true }, { key: 'title', label: 'Job title', optional: true },
    { key: 'url', label: 'Website', optional: true }, { key: 'street', label: 'Street', optional: true },
    { key: 'city', label: 'City', optional: true }, { key: 'zip', label: 'Postcode', optional: true }, { key: 'country', label: 'Country', optional: true },
  ],
  email: [{ key: 'to', label: 'Email address', placeholder: 'name@example.com' }, { key: 'subject', label: 'Subject', optional: true }, { key: 'body', label: 'Message', type: 'textarea', optional: true }],
  sms: [{ key: 'phone', label: 'Phone number', placeholder: '+1 555 123 4567' }, { key: 'body', label: 'Message', type: 'textarea', optional: true }],
  phone: [{ key: 'phone', label: 'Phone number', placeholder: '+1 555 123 4567' }],
  whatsapp: [{ key: 'phone', label: 'WhatsApp number with country code', placeholder: '+44 7700 900123' }, { key: 'body', label: 'Pre-filled message', type: 'textarea', optional: true }],
  geo: [{ key: 'lat', label: 'Latitude', placeholder: '51.5007' }, { key: 'lng', label: 'Longitude', placeholder: '-0.1246' }, { key: 'map', label: 'Open in', type: 'select', options: [['geo', 'Phone\'s default map app'], ['google', 'Google Maps link']], def: 'geo' }],
  event: [
    { key: 'title', label: 'Event title' }, { key: 'start', label: 'Starts', type: 'datetime-local' }, { key: 'end', label: 'Ends', type: 'datetime-local', optional: true },
    { key: 'location', label: 'Location', optional: true }, { key: 'desc', label: 'Description', type: 'textarea', optional: true },
  ],
  upi: [{ key: 'pa', label: 'UPI ID (VPA)', placeholder: 'name@bank' }, { key: 'pn', label: 'Payee name', optional: true }, { key: 'am', label: 'Amount (INR)', optional: true }, { key: 'tn', label: 'Note', optional: true }],
  bitcoin: [{ key: 'addr', label: 'Bitcoin address' }, { key: 'amount', label: 'Amount (BTC)', optional: true }, { key: 'label', label: 'Label', optional: true }],
};

const qs = (o: Record<string, string | undefined>) =>
  Object.entries(o).filter(([, v]) => v?.trim()).map(([k, v]) => `${k}=${encodeURIComponent(v!.trim())}`).join('&');
const num = (s: string, lo: number, hi: number, what: string) => {
  const n = Number(s.trim());
  if (!Number.isFinite(n) || n < lo || n > hi) throw new Error(`${what} must be a number between ${lo} and ${hi}.`);
  return n;
};

export function build(kind: Kind, v: Vals, prefix = ''): string {
  switch (kind) {
    case 'text': need(v, 'text'); return v.text;
    case 'url': return normalizeUrl(v.url ?? '');
    case 'profile': {
      need(v, 'user');
      const u = v.user.trim();
      if (/^https?:\/\//i.test(u) || u.includes('.')) return normalizeUrl(u);
      return prefix + u.replace(/^@/, '');
    }
    case 'wifi': {
      need(v, 'ssid');
      const auth = v.auth || 'WPA';
      if (auth !== 'nopass' && !v.pass) throw new Error('Enter the Wi-Fi password, or choose "None" for an open network.');
      return `WIFI:T:${auth};S:${wifiEsc(v.ssid)};${auth !== 'nopass' ? `P:${wifiEsc(v.pass)};` : ''}${v.hidden ? 'H:true;' : ''};`;
    }
    case 'vcard': {
      need(v, 'first');
      const e = (k: string) => icsEsc(v[k]?.trim() ?? '');
      const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${e('last')};${e('first')};;;`, `FN:${[e('first'), e('last')].filter(Boolean).join(' ')}`];
      if (v.org) lines.push(`ORG:${e('org')}`);
      if (v.title) lines.push(`TITLE:${e('title')}`);
      if (v.phone) lines.push(`TEL;TYPE=CELL:${digits(v.phone)}`);
      if (v.email) lines.push(`EMAIL:${v.email.trim()}`);
      if (v.url) lines.push(`URL:${normalizeUrl(v.url)}`);
      if (v.street || v.city || v.zip || v.country) lines.push(`ADR;TYPE=WORK:;;${e('street')};${e('city')};;${e('zip')};${e('country')}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }
    case 'email': {
      need(v, 'to');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.to.trim())) throw new Error('Enter a valid email address.');
      const q = qs({ subject: v.subject, body: v.body });
      return `mailto:${v.to.trim()}${q ? `?${q}` : ''}`;
    }
    case 'sms': need(v, 'phone'); return `SMSTO:${digits(v.phone)}:${v.body ?? ''}`;
    case 'phone': need(v, 'phone'); return `tel:${digits(v.phone)}`;
    case 'whatsapp': {
      need(v, 'phone');
      const d = v.phone.replace(/\D/g, '');
      if (d.length < 8) throw new Error('Enter the full number including the country code, for example +44 7700 900123.');
      const q = qs({ text: v.body });
      return `https://wa.me/${d}${q ? `?${q}` : ''}`;
    }
    case 'geo': {
      need(v, 'lat', 'lng');
      const lat = num(v.lat, -90, 90, 'Latitude'), lng = num(v.lng, -180, 180, 'Longitude');
      return v.map === 'google' ? `https://www.google.com/maps?q=${lat},${lng}` : `geo:${lat},${lng}`;
    }
    case 'event': {
      need(v, 'title', 'start');
      const lines = ['BEGIN:VEVENT', `SUMMARY:${icsEsc(v.title.trim())}`, `DTSTART:${icsDate(v.start)}`];
      if (v.end) {
        if (v.end < v.start) throw new Error('The end time is before the start time.');
        lines.push(`DTEND:${icsDate(v.end)}`);
      }
      if (v.location) lines.push(`LOCATION:${icsEsc(v.location.trim())}`);
      if (v.desc) lines.push(`DESCRIPTION:${icsEsc(v.desc.trim())}`);
      lines.push('END:VEVENT');
      return lines.join('\n');
    }
    case 'upi': {
      need(v, 'pa');
      if (!/^[\w.-]+@[\w.-]+$/.test(v.pa.trim())) throw new Error('A UPI ID looks like name@bank.');
      if (v.am?.trim()) num(v.am, 0.01, 1e7, 'Amount');
      return `upi://pay?${qs({ pa: v.pa, pn: v.pn, am: v.am, cu: 'INR', tn: v.tn })}`;
    }
    case 'bitcoin': {
      need(v, 'addr');
      if (!/^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/.test(v.addr.trim())) throw new Error('That does not look like a Bitcoin address.');
      if (v.amount?.trim()) num(v.amount, 0, 21e6, 'Amount');
      const q = qs({ amount: v.amount, label: v.label });
      return `bitcoin:${v.addr.trim()}${q ? `?${q}` : ''}`;
    }
  }
}

/** Short human description of a decoded QR payload, for the scanner. */
export function classify(s: string): string {
  if (/^https?:\/\//i.test(s)) return 'Web link';
  if (s.startsWith('WIFI:')) return 'Wi-Fi network';
  if (s.startsWith('BEGIN:VCARD')) return 'Contact card (vCard)';
  if (s.startsWith('BEGIN:VEVENT') || s.startsWith('BEGIN:VCALENDAR')) return 'Calendar event';
  if (/^mailto:/i.test(s)) return 'Email';
  if (/^(smsto?|sms):/i.test(s)) return 'Text message';
  if (/^tel:/i.test(s)) return 'Phone number';
  if (/^geo:/i.test(s)) return 'Location';
  if (/^upi:/i.test(s)) return 'UPI payment';
  if (/^bitcoin:/i.test(s)) return 'Bitcoin payment';
  return 'Text';
}

/** Barcode formats supported by JsBarcode, with a valid example and input rule. */
export const BARCODES: Record<string, { label: string; example: string; rule: string }> = {
  CODE128: { label: 'Code 128', example: 'KIWI-12345', rule: 'Any ASCII text, letters, digits and symbols.' },
  EAN13: { label: 'EAN-13', example: '5901234123457', rule: '12 digits, or 13 with a correct check digit.' },
  EAN8: { label: 'EAN-8', example: '96385074', rule: '7 digits, or 8 with a correct check digit.' },
  UPC: { label: 'UPC-A', example: '123456789999', rule: '11 digits, or 12 with a correct check digit.' },
  UPCE: { label: 'UPC-E', example: '01245714', rule: '6, 7 or 8 digits.' },
  CODE39: { label: 'Code 39', example: 'KIWI 39', rule: 'Capital letters A–Z, digits 0–9, space and - . $ / + %.' },
  CODE93: { label: 'Code 93', example: 'KIWI93', rule: 'Capital letters, digits, space and - . $ / + %.' },
  ITF14: { label: 'ITF-14', example: '15400141288763', rule: '13 digits, or 14 with a correct check digit.' },
  ITF: { label: 'Interleaved 2 of 5', example: '123456', rule: 'An even number of digits.' },
  codabar: { label: 'Codabar', example: 'A40156B', rule: 'Digits and - $ : / . +, optionally wrapped in A, B, C or D start/stop letters.' },
  MSI: { label: 'MSI Plessey', example: '1234567', rule: 'Digits only.' },
  pharmacode: { label: 'Pharmacode', example: '1234', rule: 'A whole number from 3 to 131070.' },
  EAN5: { label: 'EAN-5 add-on', example: '52495', rule: 'Exactly 5 digits.' },
  EAN2: { label: 'EAN-2 add-on', example: '53', rule: 'Exactly 2 digits.' },
};
