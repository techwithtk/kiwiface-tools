import { img, LOCAL } from './helpers';
import type { ToolDef } from '../types';

type In = 'png' | 'jpg' | 'webp' | 'gif' | 'bmp' | 'svg' | 'avif' | 'heic';
type Out = 'png' | 'jpg' | 'webp' | 'bmp' | 'ico';

const FMT: Record<In | Out, { label: string; accepts: string[]; have: string; want: string }> = {
  png: {
    label: 'PNG', accepts: ['.png', 'image/png'],
    have: 'PNG files are lossless and support transparency, which is why screenshots, logos and graphics exported from design tools are usually PNG. The catch is size: a PNG photo can be several times larger than the same photo as JPG or WebP.',
    want: 'PNG is lossless, so the converted image keeps every pixel exactly, and it supports transparency. It is the safest choice for screenshots, text, logos and anything you plan to edit again.',
  },
  jpg: {
    label: 'JPG', accepts: ['.jpg', '.jpeg', 'image/jpeg'],
    have: 'JPG (or JPEG) is the format cameras and phones use for photos. It compresses well but cannot store transparency, and every re-save loses a little detail.',
    want: 'JPG is understood by every device, app, printer and upload form, which makes it the most compatible choice for photos. Use the quality slider to balance size against detail; 75 to 85 percent is a good range for most photos.',
  },
  webp: {
    label: 'WebP', accepts: ['.webp', 'image/webp'],
    have: 'WebP is Google\'s modern image format. Websites use it because it is small, but many desktop apps, older phones and some upload forms still refuse it.',
    want: 'WebP files are typically 25 to 35 percent smaller than JPG at the same visual quality, support transparency, and work in all current browsers. It is a strong choice for images on websites, where smaller files load faster and help Core Web Vitals.',
  },
  gif: {
    label: 'GIF', accepts: ['.gif', 'image/gif'],
    have: 'GIF is an old format limited to 256 colours, mostly used today for short animations and simple graphics. Only the first frame of an animated GIF is converted.',
    want: '',
  },
  bmp: {
    label: 'BMP', accepts: ['.bmp', 'image/bmp'],
    have: 'BMP is an uncompressed Windows bitmap format. It is simple but huge: a single photo can be tens of megabytes, which makes it awkward to email or upload.',
    want: 'BMP is an uncompressed bitmap that old Windows software, some embedded devices, label printers and microcontroller projects still require. Files are large, and transparent areas are filled with white because 24-bit BMP has no alpha channel.',
  },
  svg: {
    label: 'SVG', accepts: ['.svg', 'image/svg+xml'],
    have: 'SVG is a vector format made of shapes rather than pixels, so it stays sharp at any size. Many apps, social networks and document tools do not accept SVG, though, so you often need a pixel version. Use the width and height boxes to choose how large the rendered image should be.',
    want: '',
  },
  avif: {
    label: 'AVIF', accepts: ['.avif', 'image/avif'],
    have: 'AVIF is a newer, highly efficient image format based on the AV1 video codec. It is excellent for the web, but many editors, messaging apps and older systems still cannot open it.',
    want: '',
  },
  heic: {
    label: 'HEIC', accepts: ['.heic', '.heif', 'image/heic', 'image/heif'],
    have: 'HEIC (also called HEIF) is the format iPhones and iPads use for photos since iOS 11. It keeps photos small, but Windows, many websites, upload forms and older Android phones cannot open it. KiwiFace decodes HEIC with the open-source libheif library running inside your browser, so it works in Chrome, Edge and Firefox as well as Safari.',
    want: '',
  },
  ico: {
    label: 'ICO', accepts: [],
    have: '',
    want: 'ICO is the Windows icon format used for favicons and desktop shortcuts. The image is fitted inside a square of up to 256×256 pixels with a transparent background. For a full set of website icons in every size, use the Favicon Generator.',
  },
};

const LOSES_ALPHA: Out[] = ['jpg', 'bmp'];
const HAS_ALPHA: In[] = ['png', 'webp', 'gif', 'svg', 'avif'];
const OUT_FORMAT = { png: 'png', jpg: 'jpeg', webp: 'webp', bmp: 'bmp', ico: 'ico' } as const;

function convertTool(from: In, to: Out): ToolDef {
  const f = FMT[from], t = FMT[to];
  const alphaNote = LOSES_ALPHA.includes(to) && HAS_ALPHA.includes(from)
    ? ` ${t.label} cannot store transparency, so any transparent areas in your ${f.label} become white.`
    : '';
  const lossy = to === 'jpg' || to === 'webp';
  return img({
    slug: `${from}-to-${to}`,
    title: `${f.label} to ${t.label} Converter`,
    params: { output: OUT_FORMAT[to], controls: lossy ? ['quality', 'resize'] : ['resize'], quality: 85 },
    summary: `Convert ${f.label} images to ${t.label} in your browser. Batch convert, resize, no upload, no watermark.`,
    keywords: [f.label.toLowerCase(), t.label.toLowerCase(), 'convert', 'converter', 'image', `${from} to ${to}`],
    accepts: f.accepts,
    body: `${f.have}

${t.want}${alphaNote}

To convert, drop one or more ${f.label} files above, optionally set a new width or height, then click Convert and download each ${t.label} file. You can add many files at once and download them all in one go. Each result shows the file size before and after, so you can see exactly what changed.

${LOCAL}`,
    faq: [
      { q: `How do I convert ${f.label} to ${t.label}?`, a: `Drop your ${f.label} files into the box above, click Convert, then download the ${t.label} files. Nothing is uploaded.` },
      {
        q: lossy ? `Will converting ${f.label} to ${t.label} reduce quality?` : `Is ${f.label} to ${t.label} conversion lossless?`,
        a: lossy
          ? `${t.label} is a lossy format, so some fine detail is discarded. At 80 percent quality or higher the difference is hard to see. Raise the quality slider if you notice artefacts.`
          : `${t.label} stores pixels without lossy compression, so the converted image matches what your browser decoded from the ${f.label}.${alphaNote}`,
      },
      { q: 'Can I convert several files at once?', a: 'Yes. Add as many images as you like, then use Download all.' },
    ],
  });
}

const INPUTS: In[] = ['png', 'jpg', 'webp', 'gif', 'bmp', 'svg', 'avif'];
const OUTPUTS: Out[] = ['png', 'jpg', 'webp', 'bmp', 'ico'];

export const convertTools: ToolDef[] = [
  ...INPUTS.flatMap((a) => OUTPUTS.filter((b) => b !== a).map((b) => convertTool(a, b))),
  // iPhone photos: only the useful targets.
  ...(['jpg', 'png', 'webp'] as Out[]).map((b) => convertTool('heic', b)),
];
