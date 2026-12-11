import type { FaqItem, ToolDef } from '../types';
import { BARCODES, type Kind } from '../../engines/qr/payload';

const PRIV = 'Codes are made and read entirely in your browser. Nothing you type, upload or point your camera at is sent to a server, and there are no tracking redirects: the code contains exactly what you entered, so it never expires.';
interface Q { slug: string; title: string; params: Record<string, unknown>; summary: string; keywords: string[]; body: string; faq: FaqItem[] }
const q = ({ body, ...d }: Q): ToolDef => ({ ...d, category: 'qr', engine: 'qr', body: `${body}\n\n${PRIV}` });

const DESIGN = 'Under Design options you can change the colours, size and error correction level. Keep dark code on a light background with strong contrast so every phone can read it. Download a PNG for documents and social posts, or an SVG for print, where it stays sharp at any size.';
const FAQ_STATIC: FaqItem = { q: 'Do these QR codes expire?', a: 'No. They are static codes with your content stored in the pattern itself, not a link through our server, so they work for as long as the content is valid.' };
const FAQ_TEST: FaqItem = { q: 'How do I test the code?', a: 'Point your phone camera at the code on screen. Most iPhone and Android cameras read QR codes without an extra app.' };

const make = (kind: Kind, slug: string, title: string, summary: string, keywords: string[], intro: string, extra: FaqItem[], more: Record<string, unknown> = {}) =>
  q({ slug, title, params: { mode: 'qr', kind, ...more }, summary, keywords, body: `${intro}\n\n${DESIGN}`, faq: [...extra, FAQ_STATIC, FAQ_TEST] });

const generators: ToolDef[] = [
  make('url', 'qr-code-generator', 'Free QR Code Generator', 'Make a free QR code for any link. No sign-up, no expiry, no tracking. Download as PNG or SVG.',
    ['qr code generator', 'free qr code', 'make qr code', 'qr code maker', 'create qr code'],
    'Type a web address and your QR code appears instantly. Scanning it opens the page on any phone. Addresses without http:// get https:// added automatically.\n\nMany "free" QR sites send your code through their own short link, so they can track scans and switch the code off unless you pay. This generator puts your link directly into the code, with no middleman and no limits.\n\nFor other content, see the Wi-Fi, contact card, email, SMS, WhatsApp, location and calendar event generators.',
    [{ q: 'Is it really free?', a: 'Yes. There are no accounts, watermarks, scan limits or paid tiers.' }]),
  make('url', 'url-to-qr-code', 'URL to QR Code', 'Turn any website address into a QR code that opens the page when scanned. PNG and SVG download.',
    ['url to qr code', 'link to qr code', 'website qr code', 'qr code for website'],
    'Paste a URL and get a QR code that opens it. Use it on flyers, posters, menus, packaging, business cards and slides so people can visit a page without typing.\n\nShorter addresses make simpler codes with bigger squares, which scan more reliably from a distance. If your link is long, consider using a cleaner page address before generating.',
    [{ q: 'Can I change where the code points later?', a: 'No. A static code cannot be edited. If you need to change the destination later, point it to a page you control and update that page instead.' }]),
  make('text', 'text-to-qr-code', 'Text to QR Code', 'Encode any plain text in a QR code: notes, serial numbers, instructions or messages. Works offline.',
    ['text to qr code', 'qr code with text', 'plain text qr', 'message qr code'],
    'Type or paste any text and it is encoded straight into the QR code. When scanned, the phone shows the text. No internet connection is needed to read it.\n\nA QR code can hold about 2,900 characters at the lowest error correction level, though codes with that much data become dense and harder to scan. For anything longer than a paragraph, link to a web page instead.\n\nUseful for equipment labels, scavenger hunts, Wi-Fi-free instructions, inventory notes and hidden messages.',
    [{ q: 'How much text fits?', a: 'Up to about 2,900 Latin characters. Accented letters and other alphabets use more space each.' }]),
  make('wifi', 'wifi-qr-code-generator', 'Wi-Fi QR Code Generator', 'Make a QR code that connects phones to your Wi-Fi without typing the password. Works on iPhone and Android.',
    ['wifi qr code', 'wifi qr code generator', 'share wifi password', 'qr code for wifi', 'guest wifi qr'],
    'Enter your network name, password and security type, and guests can join by scanning the code with their camera. No more spelling out long passwords.\n\nThe code uses the standard WIFI: format that iPhone (iOS 11 and later) and Android cameras understand. Special characters in your network name or password are escaped correctly. Your password stays on your device: it is never sent anywhere while the code is made.\n\nPrint it for your home, office, café, Airbnb or event, and put it where guests can see it.',
    [{ q: 'Which security type should I choose?', a: 'Choose WPA for almost every modern router, including WPA2 and WPA3. Use WEP only for very old equipment, and None for open networks.' },
      { q: 'Is it safe to print my Wi-Fi password as a QR code?', a: 'Anyone who scans it can join your network, the same as if they read the password. Use a guest network if you put the code in a public place.' }]),
  make('vcard', 'vcard-qr-code-generator', 'vCard QR Code Generator (Contact Card)', 'Create a contact QR code. Scanning it saves your name, phone, email, company and address to the phone.',
    ['vcard qr code', 'contact qr code', 'business card qr code', 'digital business card'],
    'Fill in your details and the QR code holds a vCard, the standard contact format. When someone scans it, their phone offers to save you as a new contact with all the fields filled in.\n\nOnly the first name is required. Leave out anything you do not want to share. The more you add, the denser the code gets, so skip fields you do not need for a cleaner print.\n\nAdd it to business cards, email signatures, conference badges, shop counters and CVs.',
    [{ q: 'Does it work on iPhone and Android?', a: 'Yes. vCard 3.0 is understood by the built-in cameras and contacts apps on both.' }]),
  make('email', 'email-qr-code-generator', 'Email QR Code Generator', 'Create a QR code that opens a new email with the address, subject and message already filled in.',
    ['email qr code', 'mailto qr code', 'qr code for email'],
    'Enter an email address and, if you like, a subject and message. Scanning the code opens the phone\'s email app with everything filled in, ready to send.\n\nThis works well for support requests, feedback forms, RSVP replies, newsletter sign-ups and contest entries, where you want people to send a specific message with one tap.',
    [{ q: 'Does the email send automatically?', a: 'No. The phone opens a draft and the person taps Send. Nothing is sent without their action.' }]),
  make('sms', 'sms-qr-code-generator', 'SMS QR Code Generator', 'Make a QR code that opens a text message to a number with your message pre-filled.',
    ['sms qr code', 'text message qr code', 'qr code sms'],
    'Enter a phone number and an optional message. When scanned, the phone opens its messaging app with the number and text filled in, ready to send.\n\nUse it for text-to-join campaigns, voting, appointment confirmations and contact-us cards. Include the country code (for example +1 or +44) so the code works for visitors from abroad.',
    [{ q: 'Which format does it use?', a: 'The widely supported SMSTO:number:message format, which iPhone and Android cameras recognise.' }]),
  make('phone', 'phone-number-qr-code', 'Phone Number QR Code Generator', 'Create a QR code that dials a phone number when scanned. Ideal for flyers, signs and business cards.',
    ['phone number qr code', 'call qr code', 'tel qr code', 'qr code to call'],
    'Enter a phone number and scanning the code opens the dialler with the number ready to call. People only need to tap the call button.\n\nInclude the international dialling code, such as +1 or +61, so the number works from any country. Spaces, brackets and dashes are removed automatically.',
    [{ q: 'Will it call automatically?', a: 'No. The phone shows the number and the person decides whether to call.' }]),
  make('whatsapp', 'whatsapp-qr-code-generator', 'WhatsApp QR Code Generator', 'Make a QR code that opens a WhatsApp chat with your number and an optional pre-filled message.',
    ['whatsapp qr code', 'whatsapp chat qr', 'click to chat qr', 'whatsapp business qr'],
    'Enter your WhatsApp number with the country code, plus an optional first message. Scanning the code opens WhatsApp straight into a chat with you, so customers do not need to save your number first.\n\nIt uses WhatsApp\'s official click-to-chat link (wa.me). Ideal for shops, restaurants, tutors, delivery services and support desks.',
    [{ q: 'Do I need WhatsApp Business?', a: 'No. Click-to-chat links work with personal and business accounts.' }]),
  make('geo', 'location-qr-code-generator', 'Location QR Code Generator', 'Create a QR code that opens a map at a set location, using coordinates or a Google Maps link.',
    ['location qr code', 'google maps qr code', 'map qr code', 'gps qr code'],
    'Enter a latitude and longitude, and choose whether the code opens the phone\'s default map app or a Google Maps link. Scanning it shows the exact spot, ready for directions.\n\nTo find coordinates, right-click a place in Google Maps and click the numbers at the top of the menu to copy them. Use it for event venues, parking, hidden entrances, property listings and wedding invitations.',
    [{ q: 'Which option works best?', a: 'The Google Maps link works on every phone with a browser. The geo: option opens the default map app, which suits Android well but may not open on every iPhone.' }]),
  make('event', 'event-qr-code-generator', 'Calendar Event QR Code Generator', 'Make a QR code that adds an event with title, time, place and details to a phone calendar.',
    ['event qr code', 'calendar qr code', 'add to calendar qr', 'ical qr code'],
    'Fill in the event title, start time and optional end time, location and description. When scanned, the phone offers to add the event to its calendar.\n\nThe code uses the iCalendar VEVENT format. Times are stored as local time without a time zone, which suits in-person events where everyone is in the same place.\n\nPut it on invitations, posters, tickets and webinar slides so nobody forgets the date.',
    [{ q: 'Does it work with Google Calendar and Apple Calendar?', a: 'Most Android and iPhone scanners recognise VEVENT codes and offer to add them. Some third-party scanner apps show the text instead.' }]),
  make('upi', 'upi-qr-code-generator', 'UPI QR Code Generator', 'Create a UPI payment QR code for your UPI ID with an optional fixed amount. Works with GPay, PhonePe and Paytm.',
    ['upi qr code', 'upi qr code generator', 'payment qr code india', 'gpay qr code', 'phonepe qr code'],
    'Enter your UPI ID (VPA), your name and, if you want, a fixed amount and note. Customers scan the code with any UPI app, such as Google Pay, PhonePe, Paytm or BHIM, and the payment screen opens with your details filled in.\n\nLeave the amount empty to let the payer type any amount, which suits a shop counter. Set an amount for invoices and fixed-price items. Always check a test payment of a small amount before printing.',
    [{ q: 'Does KiwiFace take a fee?', a: 'No. The code points straight to your UPI ID. Money goes from the payer\'s bank to yours, and we never see it.' }]),
  make('bitcoin', 'bitcoin-qr-code-generator', 'Bitcoin QR Code Generator', 'Make a QR code for your Bitcoin address with an optional amount and label (BIP21 format).',
    ['bitcoin qr code', 'btc qr code', 'crypto qr code', 'bitcoin address qr'],
    'Paste your Bitcoin address and optionally an amount and label. The code uses the standard bitcoin: URI format (BIP21) that wallet apps understand, so the payer\'s wallet opens with your address and amount filled in.\n\nThe address is checked for a valid shape, but always confirm it matches your wallet before sharing, since crypto payments cannot be reversed.',
    [{ q: 'Which address types are supported?', a: 'Legacy (starting with 1), script (3) and SegWit or Taproot (bc1) addresses.' }]),
];

const PROFILES: [string, string, string, string][] = [
  ['instagram', 'Instagram', 'https://instagram.com/', 'Grow your followers from posters, packaging, menus and business cards.'],
  ['youtube', 'YouTube', 'https://youtube.com/@', 'Send people to your channel or a specific video from print, merch or slides. Paste a video link to link to one video.'],
  ['facebook', 'Facebook', 'https://facebook.com/', 'Link to your page or profile from shop windows, flyers and receipts.'],
  ['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/', 'Put your professional profile on CVs, name badges and business cards.'],
  ['tiktok', 'TikTok', 'https://www.tiktok.com/@', 'Turn foot traffic and packaging into TikTok followers.'],
  ['x', 'X (Twitter)', 'https://x.com/', 'Share your X profile at events, on slides and on printed material.'],
  ['telegram', 'Telegram', 'https://t.me/', 'Open a chat, channel or group on Telegram with one scan.'],
  ['github', 'GitHub', 'https://github.com/', 'Share your GitHub profile or a repository on CVs, slides and conference badges.'],
];
const profiles = PROFILES.map(([id, name, prefix, why]) => make('profile', `${id}-qr-code-generator`, `${name} QR Code Generator`,
  `Make a QR code that opens your ${name} profile. Enter a username or paste a link. Free PNG and SVG download.`,
  [`${id} qr code`, `${name.toLowerCase()} qr code generator`, `qr code for ${id}`, `${id} profile qr`],
  `Type your ${name} username, with or without the @, and the code links to ${prefix}username. You can also paste a full link to a post, video or page. ${why}\n\nThe code opens the link in the ${name} app if it is installed, or in the browser if not. It works without the ${name} account having to be connected to anything, and nobody tracks the scans.`,
  [{ q: `Can I link to a specific ${name} post?`, a: 'Yes. Paste the full link to the post instead of your username.' }], { prefix }));

// ---------- barcodes ----------
const BAR_TEXT: Record<string, [string, string, string]> = {
  CODE128: ['code-128-barcode-generator', 'Code 128 Barcode Generator', 'Code 128 is the most versatile 1D barcode. It encodes all 128 ASCII characters and switches between modes automatically for the most compact result. It is widely used for shipping labels (GS1-128), inventory tags and asset tracking.'],
  EAN13: ['ean-13-barcode-generator', 'EAN-13 Barcode Generator', 'EAN-13 is the 13-digit barcode on retail products worldwide. The first digits identify the GS1 country prefix and company, and the last is a check digit. Enter 12 digits and the check digit is calculated for you. For selling in stores you need numbers issued by GS1.'],
  EAN8: ['ean-8-barcode-generator', 'EAN-8 Barcode Generator', 'EAN-8 is a short version of EAN-13 for small packages like sweets, cosmetics and pens, where a full barcode does not fit. It has 7 data digits and a check digit, which the generator adds if you leave it out.'],
  UPC: ['upc-barcode-generator', 'UPC-A Barcode Generator', 'UPC-A is the 12-digit retail barcode used in the United States and Canada. Enter 11 digits and the check digit is added automatically. Retailers require UPC numbers licensed from GS1 US for products sold in their stores.'],
  UPCE: ['upc-e-barcode-generator', 'UPC-E Barcode Generator', 'UPC-E is a compressed 8-digit form of UPC-A for small products. It works by removing zeros from certain UPC-A numbers, so only some UPC-A codes can be written as UPC-E.'],
  CODE39: ['code-39-barcode-generator', 'Code 39 Barcode Generator', 'Code 39 encodes capital letters, digits and a few symbols. It needs no check digit and is easy to print, so it is common for ID badges, automotive and defence labelling, and library and inventory systems.'],
  CODE93: ['code-93-barcode-generator', 'Code 93 Barcode Generator', 'Code 93 is a more compact and more secure successor to Code 39, with two built-in check characters. Canada Post and some logistics systems use it.'],
  ITF14: ['itf-14-barcode-generator', 'ITF-14 Barcode Generator', 'ITF-14 marks outer cartons and cases of products in the supply chain, using the 14-digit GTIN. It prints well on corrugated cardboard. Enter 13 digits and the check digit is added.'],
  ITF: ['interleaved-2-of-5-barcode-generator', 'Interleaved 2 of 5 Barcode Generator', 'Interleaved 2 of 5 encodes pairs of digits, one in the bars and one in the spaces, which makes it compact. It needs an even number of digits and is used in warehousing, distribution and airline tickets.'],
  codabar: ['codabar-barcode-generator', 'Codabar Barcode Generator', 'Codabar is an older, simple barcode still used by libraries, blood banks, FedEx air bills and photo labs. It encodes digits and a few symbols, with optional A, B, C or D start and stop characters.'],
  MSI: ['msi-plessey-barcode-generator', 'MSI Plessey Barcode Generator', 'MSI Plessey encodes digits only and is mainly used for shelf labels and inventory in retail stores and warehouses.'],
  pharmacode: ['pharmacode-generator', 'Pharmacode Generator', 'Pharmacode is used in the pharmaceutical packaging industry to check that the right packaging material is used on the production line. It encodes a single number from 3 to 131070 and is read by machines, not shop scanners.'],
  EAN5: ['ean-5-barcode-generator', 'EAN-5 Add-on Barcode Generator', 'EAN-5 is a 5-digit add-on printed next to an EAN-13 on books, where it usually shows the suggested retail price. It is not used on its own.'],
  EAN2: ['ean-2-barcode-generator', 'EAN-2 Add-on Barcode Generator', 'EAN-2 is a 2-digit add-on printed next to the main barcode on magazines and newspapers to show the issue number.'],
};
const barcodes = Object.entries(BAR_TEXT).map(([fmt, [slug, title, about]]) => q({
  slug, title, params: { mode: 'barcode', format: fmt },
  summary: `Create ${BARCODES[fmt].label} barcodes online for free. Validates your input and downloads as PNG or SVG.`,
  keywords: [`${BARCODES[fmt].label.toLowerCase()} barcode`, `${BARCODES[fmt].label.toLowerCase()} generator`, 'barcode generator', 'free barcode maker'],
  body: `Enter your value and the ${BARCODES[fmt].label} barcode is drawn instantly. Input rule: ${BARCODES[fmt].rule} If the value does not fit the format, you see a message explaining why instead of a broken code.\n\n${about}\n\nYou can set the bar height, show or hide the human-readable text, and switch to any other barcode type from the menu. Download an SVG for print, where it stays sharp at any size, or a high-resolution PNG for documents and labels. Always test-scan a printed sample before a large print run.`,
  faq: [
    { q: `What can I put in a ${BARCODES[fmt].label} barcode?`, a: BARCODES[fmt].rule },
    { q: 'Do I need to buy barcode numbers?', a: 'To sell products in shops (EAN, UPC, ITF-14), use numbers licensed from GS1. For internal use like inventory and asset tags, any value that fits the format is fine.' },
  ],
}));

export const qrTools: ToolDef[] = [
  ...generators,
  q({
    slug: 'qr-code-scanner', title: 'QR Code Scanner (From Image or Camera)', params: { mode: 'scan' },
    summary: 'Read a QR code from a photo, screenshot or your camera. Shows the content and the type, such as link, Wi-Fi or contact.',
    keywords: ['qr code scanner', 'qr code reader', 'scan qr code from image', 'read qr code online', 'qr scanner'],
    body: 'Upload a picture that contains a QR code, or press Scan with camera to use your webcam or phone camera. The decoded content appears with a label telling you what it is: a web link, Wi-Fi network, contact card, calendar event, email, phone number, location or plain text.\n\nThis is handy for QR codes in screenshots and PDFs that you cannot point a phone at, or for checking where a code leads before opening it. Links are never opened automatically: you see the full address first.\n\nIf a code will not read, try a sharper image where the code is larger and not cut off at the edges. Inverted (light on dark) codes are also supported.',
    faq: [
      { q: 'Is my camera feed recorded?', a: 'No. Frames are analysed in your browser and discarded. The camera stops as soon as a code is found or you press Stop.' },
      { q: 'Can it read barcodes too?', a: 'This scanner reads QR codes only. Barcode reading may be added later.' },
    ],
  }),
  q({
    slug: 'barcode-generator', title: 'Free Barcode Generator', params: { mode: 'barcode', format: 'CODE128' },
    summary: 'Make barcodes online: Code 128, EAN-13, UPC-A, Code 39, ITF-14, Codabar and more. Download PNG or SVG.',
    keywords: ['barcode generator', 'free barcode generator', 'barcode maker', 'create barcode', 'online barcode'],
    body: 'Choose a barcode type, enter your value, and the barcode is drawn instantly. Fourteen formats are supported: Code 128, EAN-13, EAN-8, UPC-A, UPC-E, Code 39, Code 93, ITF-14, Interleaved 2 of 5, Codabar, MSI Plessey, Pharmacode and the EAN-2 and EAN-5 add-ons.\n\nYour input is checked against the rules of each format, and check digits are added automatically where the format uses them. If a value cannot be encoded, you see what the format expects.\n\nNot sure which to pick? Use Code 128 for internal labels and anything with letters, EAN-13 or UPC-A for retail products, and ITF-14 for shipping cartons. Download SVG for print and PNG for documents.',
    faq: [
      { q: 'Which barcode type should I use?', a: 'Code 128 for general labels and inventory. EAN-13 (worldwide) or UPC-A (North America) for products sold in shops. ITF-14 for outer cartons.' },
      { q: 'Are the barcodes free to use commercially?', a: 'Yes. The images you make are yours to use for any purpose.' },
    ],
  }),
  ...barcodes,
  ...profiles,
];
