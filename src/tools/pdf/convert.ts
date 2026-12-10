import { pdf, PRIVATE } from './helpers';
import type { ToolDef } from '../types';

function toPdf(slug: string, title: string, label: string, accepts: string[], extra: string, faq: { q: string; a: string }[]): ToolDef {
  return pdf({
    slug, title, accepts,
    params: { op: 'images', pageSize: 'a4' },
    summary: `Convert ${label} images to PDF: one image per page, in any order, on A4, Letter or the image's own size.`,
    keywords: [label.toLowerCase(), 'to pdf', 'convert', 'image to pdf', 'photo to pdf', 'combine images'],
    body: `Turning ${label} images into a PDF makes them easy to email, print and upload to forms that only accept PDF, such as visa portals, insurance claims and school assignments. Several images become one tidy document with one image on each page.

Drop one or many images, then arrange them with the arrows or Sort A–Z. Choose the page size: A4 or US Letter for printing, or Same as image to make each page exactly fit its picture. Orientation set to Automatic puts wide images on landscape pages. Add a margin if you want a white border.

${extra}

${PRIVATE}`,
    faq,
  });
}

function fromPdf(slug: string, title: string, label: string, format: 'jpeg' | 'png' | 'webp', extra: string, faq: { q: string; a: string }[]): ToolDef {
  return pdf({
    slug, title, engine: 'pdf-render',
    params: { mode: 'image', format, dpi: 150, action: `Convert to ${label}` },
    summary: `Convert PDF pages to ${label} images at 72, 150 or 300 dpi. Pick pages, download singly or as a ZIP.`,
    keywords: [label.toLowerCase(), 'pdf to image', 'convert', 'export pages', 'pdf to picture'],
    body: `Converting PDF pages to ${label} lets you post a page on social media, put it in a slide deck, send a preview in a chat app, or use it anywhere that does not accept PDFs.

Open the PDF, choose which pages to convert (all of them at first, or type ranges such as 1-3, 5) and pick a resolution. 72 dpi is enough for screens and keeps files small. 150 dpi is a sharp all-rounder. 300 dpi is print quality but makes large files. Each page becomes one image named after the PDF with its page number.

${extra} With several pages, download each image separately or all of them in one ZIP.

${PRIVATE}`,
    faq,
  });
}

export const convertTools: ToolDef[] = [
  pdf({
    slug: 'images-to-pdf',
    title: 'Images to PDF',
    accepts: ['image/'],
    params: { op: 'images', pageSize: 'a4' },
    summary: 'Combine JPG, PNG, WebP, GIF and other images into one PDF. Reorder pages, pick A4, Letter or fit.',
    keywords: ['images to pdf', 'image to pdf', 'photos to pdf', 'pictures to pdf', 'scan to pdf', 'combine images'],
    body: `This converter turns photos, screenshots and scans into a single PDF, one image per page. It accepts every format your browser can open, including JPG, PNG, WebP, GIF, AVIF and BMP, and you can mix them in one document.

Drop the images, put them in order with the arrows or Sort A–Z (which handles numbered file names such as scan2 and scan10 correctly), and choose a page size. A4 and US Letter suit printing and forms. Same as image keeps every picture at its natural size with no white space.

Photos taken sideways on a phone are turned upright automatically, using the orientation saved in the photo. JPG and PNG files are embedded without re-compression, so they keep their original quality.

${PRIVATE}`,
    faq: [
      { q: 'How do I combine several photos into one PDF?', a: 'Drop all the photos at once, arrange them, and click Convert to PDF. Each photo becomes one page.' },
      { q: 'Will my photos lose quality?', a: 'JPG and PNG files are embedded as they are. Other formats are converted at high quality first.' },
      { q: 'Why was my photo sideways in other converters?', a: 'Phones store rotation separately from the pixels. This tool reads it and places the photo upright.' },
    ],
  }),
  toPdf('jpg-to-pdf', 'JPG to PDF', 'JPG', ['image/jpeg', '.jpg', '.jpeg'],
    'JPG photos are placed into the PDF without re-compression, so the result looks exactly like your originals. Photos taken in portrait on a phone stay upright, because the orientation saved by the camera is respected.',
    [
      { q: 'Does converting JPG to PDF reduce quality?', a: 'No. Upright JPGs are embedded byte for byte, with no re-compression.' },
      { q: 'Can I put several JPGs in one PDF?', a: 'Yes. Add as many as you like. Each becomes one page in the order shown.' },
    ]),
  toPdf('png-to-pdf', 'PNG to PDF', 'PNG', ['image/png'],
    'PNG screenshots and graphics are embedded losslessly, so text in screenshots stays crisp. Transparent areas show as white on the page.',
    [
      { q: 'Is PNG to PDF lossless?', a: 'Yes. PNG images are embedded without any quality loss.' },
      { q: 'What happens to transparent backgrounds?', a: 'Transparent areas appear white, like the paper of the page.' },
    ]),
  toPdf('webp-to-pdf', 'WebP to PDF', 'WebP', ['image/webp'],
    'PDF cannot store WebP directly, so each image is converted first: photos become high-quality JPG and images with transparency become PNG, keeping the transparent areas clean.',
    [
      { q: 'Can a PDF contain WebP images?', a: 'Not directly. Each WebP is converted to high-quality JPG, or to PNG if it has transparency, then placed in the PDF.' },
      { q: 'Can I mix WebP with other formats?', a: 'Yes. Drop JPG, PNG and other images too. They all go into one PDF.' },
    ]),
  fromPdf('pdf-to-jpg', 'PDF to JPG', 'JPG', 'jpeg',
    'JPG keeps photo-heavy pages small and opens everywhere, from phones to old office software.',
    [
      { q: 'What resolution should I choose?', a: '150 dpi suits most uses. Choose 300 dpi for printing, or 72 dpi for small previews.' },
      { q: 'Can I convert just one page?', a: 'Yes. Type its number in Pages, for example 3.' },
    ]),
  fromPdf('pdf-to-png', 'PDF to PNG', 'PNG', 'png',
    'PNG is lossless, so text, diagrams and charts stay perfectly sharp with no compression artefacts. Files are bigger than JPG.',
    [
      { q: 'Should I choose PNG or JPG?', a: 'PNG for text, charts and diagrams, where sharp edges matter. JPG for photos and smaller files.' },
      { q: 'Is the background transparent?', a: 'No. Pages are rendered on white, like paper, so they look the same everywhere.' },
    ]),
  fromPdf('pdf-to-webp', 'PDF to WebP', 'WebP', 'webp',
    'WebP is the most compact choice for websites: it is usually 25 to 35 percent smaller than JPG at the same visual quality.',
    [
      { q: 'Why convert PDF pages to WebP?', a: 'WebP images are small and load fast on websites, which makes them ideal for page previews.' },
      { q: 'Does every browser support WebP?', a: 'All current browsers do. Some older desktop programs may not open WebP files.' },
    ]),
  pdf({
    slug: 'compress-pdf',
    title: 'Compress PDF',
    engine: 'pdf-render',
    params: { mode: 'compress', level: 'balanced', action: 'Compress PDF' },
    summary: 'Reduce PDF file size for email and upload limits. Lossless or strong compression, fully private.',
    keywords: ['compress', 'reduce size', 'shrink', 'smaller pdf', 'optimize', 'email size', 'pdf compressor'],
    body: `Upload forms and email often cap attachments at 2, 5 or 25 MB, and scanned PDFs blow past those limits easily. This compressor shrinks PDFs on your own device, with three levels to choose from.

Light is lossless: it rebuilds the file structure and removes waste, keeping text selectable and every image unchanged. It helps most with files saved by older software. Balanced renders each page as a 150 dpi image and rebuilds the PDF, which usually shrinks scans dramatically while staying easy to read. Strong goes to 100 dpi with heavier compression for the smallest file, ideal for strict upload limits.

The result shows the size before and after. If compression could not make the file smaller, you are told and offered the original instead. Balanced and Strong flatten text into images, so use Light when the text must stay searchable.

${PRIVATE}`,
    faq: [
      { q: 'How can I make a PDF smaller than 1 MB?', a: 'Try Strong. Scanned documents of a few pages usually end up well under 1 MB.' },
      { q: 'Will the text still be selectable?', a: 'With Light, yes. Balanced and Strong turn pages into images, so the text can no longer be selected or searched.' },
      { q: 'Why did my PDF not get smaller?', a: 'Text-only PDFs are already compact. In that case the tool tells you and gives you the original back.' },
    ],
  }),
  pdf({
    slug: 'grayscale-pdf',
    title: 'Grayscale PDF',
    engine: 'pdf-render',
    params: { mode: 'grayscale', dpi: 150, action: 'Convert to grayscale' },
    summary: 'Convert a colour PDF to black and white (grayscale) to save printer ink or meet submission rules.',
    keywords: ['grayscale', 'greyscale', 'black and white', 'monochrome', 'remove color', 'save ink'],
    body: `Some courts, exam boards and publishers require grayscale submissions, and printing in black and white saves expensive colour ink. This tool converts every page of a PDF to shades of grey.

Open the PDF, choose a resolution (150 dpi is a good balance, 300 dpi for crisp printing) and click Convert to grayscale. Each page is rendered and converted using the standard brightness formula, which keeps contrast natural: reds and greens stay distinguishable as different greys.

The pages are rebuilt as images, so text can no longer be selected afterwards. The original page sizes are kept exactly, so the document prints the same way it did before.

${PRIVATE}`,
    faq: [
      { q: 'Will my grayscale PDF still have selectable text?', a: 'No. Pages are converted to images. Keep the original if you need to copy text from it.' },
      { q: 'Which resolution should I choose?', a: '150 dpi for reading and everyday printing, 300 dpi when fine print must stay crisp.' },
    ],
  }),
  pdf({
    slug: 'pdf-to-text',
    title: 'PDF to Text',
    engine: 'pdf-render',
    params: { mode: 'text', action: 'Extract text' },
    summary: 'Extract all text from a PDF, page by page. Copy it or download a .txt file. No upload, no sign-up.',
    keywords: ['pdf to text', 'extract text', 'copy text', 'pdf to txt', 'text extractor', 'read pdf'],
    body: `Copying text from a PDF often grabs the wrong lines or breaks the formatting. This tool extracts the text of every page in reading order, marks where each page starts, and gives it to you as plain text.

Open the PDF and click Extract text. The result appears in a box below, ready to copy to the clipboard or download as a .txt file. It is useful for quoting from reports, feeding documents to other tools, checking word counts or making a PDF readable on any device.

Text can only be extracted from PDFs that contain real text. If the PDF is a scan, made of photographs of pages, there is no text layer and the tool will say so. Such files need OCR, optical character recognition.

${PRIVATE}`,
    faq: [
      { q: 'Why is no text extracted from my PDF?', a: 'Scanned PDFs are images of pages without a text layer. They need OCR to turn into text.' },
      { q: 'Is the layout preserved?', a: 'Line breaks are kept and pages are marked, but columns, tables and fonts become plain text.' },
    ],
  }),
  pdf({
    slug: 'sign-pdf',
    title: 'Sign PDF',
    engine: 'pdf-sign',
    params: {},
    summary: 'Sign a PDF by drawing, typing or uploading your signature, then click to place it. Free and private.',
    keywords: ['sign', 'signature', 'esign', 'electronic signature', 'sign document', 'fill and sign'],
    body: `Printing a document just to sign it and scan it back wastes time and paper. This tool adds your signature to a PDF in under a minute.

Create your signature in one of three ways. Draw it with a mouse, finger or stylus. Type your name and pick a script style. Or upload a photo of your signature on white paper, where the white background is removed automatically. Choose black or blue ink. Then pick the page (the last page is selected first, where signatures usually go), click where the signature should sit and adjust its size with the slider. Apply it to one page or to every page for initials.

Click Sign PDF to download the signed copy. This is a visual signature, accepted for most everyday agreements. It is not a certificate-based digital signature. Your signature is never stored or sent anywhere.

${PRIVATE}`,
    faq: [
      { q: 'Is this a legally binding signature?', a: 'Electronic signatures like this are accepted for many everyday agreements in most countries. Some documents legally require a certificate-based digital signature.' },
      { q: 'Is my signature saved anywhere?', a: 'No. It exists only in your browser tab and disappears when you close it.' },
      { q: 'Can I sign on a phone?', a: 'Yes. Draw your signature with your finger on the signature pad.' },
    ],
  }),
];
