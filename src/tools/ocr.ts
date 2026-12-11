import type { FaqItem, ToolDef } from './types';
import { OCR_LANGS, SCRIPT_TIP, slugFor } from '../engines/ocr/langs';

const LOCAL = 'Text recognition runs inside your browser with Tesseract, the open-source OCR engine. The first time you use a language, its reader (a few megabytes) is downloaded and kept in your browser; your images and PDFs are never uploaded. That keeps IDs, contracts, medical letters and private notes private. Accuracy depends on image quality: sharp, straight, well-lit text works best, and printed text is read far better than handwriting.';
const IMG = ['image/', '.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif'];
const FAQ_PRIVATE: FaqItem = { q: 'Are my images uploaded?', a: 'No. The images are read on your device. Only the language reader is downloaded, once, from a public CDN.' };
const FAQ_HAND: FaqItem = { q: 'Can it read handwriting?', a: 'Neat block capitals sometimes work, but Tesseract is built for printed text. Expect many mistakes with joined-up handwriting.' };

type Def = Omit<ToolDef, 'category' | 'engine' | 'accepts' | 'body' | 'faq'> & { body: string; faq: FaqItem[]; accepts?: string[] };
function o(t: Def): ToolDef {
  return { ...t, category: 'ocr', engine: 'ocr', accepts: t.accepts ?? [...IMG, 'application/pdf', '.pdf'], body: `${t.body}\n\n${LOCAL}`, faq: [...t.faq, FAQ_PRIVATE, FAQ_HAND] };
}

const general: ToolDef[] = [
  o({
    slug: 'image-to-text',
    title: 'Image to Text Converter (OCR)',
    params: { lang: 'eng', action: 'Extract text' },
    summary: 'Extract text from images, photos, screenshots and scanned PDFs in 39 languages. Free OCR, no upload, no sign-up.',
    keywords: ['image to text', 'ocr', 'extract text from image', 'photo to text', 'picture to text', 'text recognition'],
    body: `Turn the words in a picture into text you can copy, edit and search. Drop a photo of a page, a screenshot, a scanned document or a PDF, pick the language and press Extract text. The recognised text appears in an editable box with Copy and Download buttons.

You can add several images at once, or paste a screenshot straight from the clipboard with Ctrl+V (Cmd+V on a Mac). PDFs that already contain real text are read directly from their text layer, which is instant and exact; scanned pages are recognised with OCR.

Choose a second language when a page mixes two, such as Hindi with English or French with English.`,
    faq: [
      { q: 'Which languages are supported?', a: '39 languages, including English, Spanish, Arabic, Hindi, Urdu, Bengali, Chinese, Japanese and Korean.' },
      { q: 'How do I get the best accuracy?', a: 'Use a sharp, evenly lit photo, hold the camera straight above the page and crop away everything except the text.' },
    ],
  }),
  o({
    slug: 'pdf-ocr',
    title: 'PDF OCR (Scanned PDF to Text)',
    params: { lang: 'eng', action: 'Extract text' },
    summary: 'Extract text from scanned PDFs with OCR, page by page, in 39 languages. Copy or download as TXT. Free and private.',
    keywords: ['pdf ocr', 'scanned pdf to text', 'ocr pdf', 'pdf text extractor', 'image pdf to text'],
    accepts: ['application/pdf', '.pdf'],
    body: `Scanned PDFs are just pictures of pages, so you cannot select, copy or search their text. This tool renders each page at high resolution and runs OCR on it, giving you the text page by page.

Pages that already contain a real text layer are read directly, with no OCR needed, so mixed documents are fast and exact. Up to 50 pages are processed at a time; split longer documents first with the PDF splitter.

Choose the document's language before you start, and add a second language for bilingual documents. You can edit the result and download everything as one TXT file, with page markers.`,
    faq: [
      { q: 'How long does it take?', a: 'Roughly 2 to 6 seconds per page on a laptop, depending on how dense the page is.' },
      { q: 'Does it make the PDF searchable?', a: 'It extracts the text as a TXT file. The original PDF is left unchanged.' },
    ],
  }),
  o({
    slug: 'screenshot-to-text',
    title: 'Screenshot to Text',
    params: { lang: 'eng', mode: 'image', action: 'Extract text' },
    summary: 'Paste a screenshot and copy its text. Grab text from images, videos, apps and locked PDFs. Free, private, instant.',
    keywords: ['screenshot to text', 'copy text from screenshot', 'paste image ocr', 'clipboard ocr', 'snip to text'],
    accepts: IMG,
    body: `Some text cannot be selected: words in a video, an app, an image on a website, or a locked PDF. Take a screenshot (Windows: Win+Shift+S, Mac: Cmd+Shift+4, then copy), come to this page and press Ctrl+V or Cmd+V. The screenshot is read at once and the text appears ready to copy.

Screenshots are ideal OCR input because the text is sharp and perfectly straight, so accuracy is usually very high. You can paste several screenshots in a row; each one is read and the results are listed in order.

Choose the language of the text first if it is not English.`,
    faq: [
      { q: 'How do I paste a screenshot?', a: 'Copy the screenshot to your clipboard, click anywhere on this page and press Ctrl+V (Cmd+V on Mac).' },
      { q: 'Can I drop a saved screenshot file instead?', a: 'Yes. PNG, JPG and WebP files can be dropped or chosen as usual.' },
    ],
  }),
  o({
    slug: 'jpg-to-text',
    title: 'JPG to Text Converter',
    params: { lang: 'eng', mode: 'image', action: 'Extract text' },
    summary: 'Convert JPG photos of documents, receipts and pages into editable text with OCR. 39 languages, no upload.',
    keywords: ['jpg to text', 'jpeg to text', 'photo to text', 'jpg ocr', 'convert jpg to word'],
    accepts: ['image/jpeg', '.jpg', '.jpeg'],
    body: `Phone cameras save photos as JPG, so this is the quickest way to turn a photographed page, receipt, sign, business card or whiteboard into text. Drop one or more JPG files, choose the language and press Extract text.

For the best result, take the photo straight above the page in good light, avoid shadows from your phone and fill the frame with the text. Blurry or tilted photos lose accuracy.

The text appears in an editable box. Copy it into Word, Google Docs, email or notes, or download it as a TXT file.`,
    faq: [
      { q: 'Can I convert the text to Word?', a: 'Copy the result and paste it into Word or Google Docs. Formatting such as bold and columns is not kept.' },
      { q: 'Does it work on receipts?', a: 'Yes, for printed receipts. Faded thermal paper and crumpled receipts reduce accuracy.' },
    ],
  }),
  o({
    slug: 'png-to-text',
    title: 'PNG to Text Converter',
    params: { lang: 'eng', mode: 'image', action: 'Extract text' },
    summary: 'Extract text from PNG images, diagrams and screenshots with OCR. Copy or download as TXT. Free and private.',
    keywords: ['png to text', 'png ocr', 'image text extractor', 'extract text from png'],
    accepts: ['image/png', '.png'],
    body: `PNG is the usual format for screenshots, scanned forms, slides, diagrams and graphics with text. Because PNG is lossless, the edges of letters stay crisp, which gives OCR excellent accuracy.

Drop one or more PNG files, choose the language and press Extract text. Transparent PNGs are handled too. Each image is read in turn and you get its text in an editable box, ready to copy or download.

To grab text from your screen without saving a file, use Screenshot to Text and paste with Ctrl+V.`,
    faq: [
      { q: 'Why is PNG better than JPG for OCR?', a: 'JPG compression blurs letter edges slightly. PNG keeps them sharp, so recognition is more accurate.' },
      { q: 'Can it read text in diagrams?', a: 'Yes, though labels scattered around a picture may come out in an unexpected order.' },
    ],
  }),
];

const perLanguage: ToolDef[] = OCR_LANGS.filter((l) => l.code !== 'eng').map((l) => o({
  slug: slugFor(l),
  title: `${l.name} OCR: Image to Text`,
  params: { lang: l.code, action: 'Extract text' },
  summary: `Extract ${l.name} text from images, photos and scanned PDFs with free OCR. Copy or download the text. No upload, no sign-up.`,
  keywords: [`${l.name.toLowerCase()} ocr`, `${l.name.toLowerCase()} image to text`, `${l.name.toLowerCase()} text recognition`, l.native, 'ocr', 'image to text'],
  body: `Copy ${l.name} (${l.native}) text out of photos, screenshots and scanned documents. ${l.where} This page uses Tesseract's dedicated ${l.name} model, which knows the letters and spelling of the language, so it is far more accurate than a general reader.

Drop images or a PDF, or paste a screenshot with Ctrl+V, and press Extract text. ${SCRIPT_TIP[l.script]}

The result appears in an editable box. Fix any mistakes, then copy it or download it as a UTF-8 text file that opens correctly in Word, Google Docs and any text editor.`,
  faq: [
    { q: `How accurate is ${l.name} OCR?`, a: `Clean printed ${l.name} text is usually read with very few errors. Low-resolution, blurred or decorative fonts reduce accuracy.` },
    { q: `Can it read ${l.name} mixed with English?`, a: 'Yes. Choose English as the second language and both are recognised on the same page.' },
  ],
}));

export const ocrTools: ToolDef[] = [...general, ...perLanguage];
