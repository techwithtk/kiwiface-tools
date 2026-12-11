import type { FaqItem, ToolDef } from '../types';
import {
  NAMED, contrast, describe, formats, fromHex, rgbToHsl, scheme, toHex, type RGBA, type Scheme, type Space,
} from '../../engines/color/colors';

const PRIV = 'Everything runs in your browser. Nothing you enter or upload is sent to a server, and the tool keeps working offline once the page has loaded.';
interface C { slug: string; title: string; params: Record<string, unknown>; summary: string; keywords: string[]; body: string; faq: FaqItem[] }
const c = ({ body, ...d }: C): ToolDef => ({ ...d, category: 'color', engine: 'color', body: `${body}\n\n${PRIV}` });

// ---------- format converters ----------
const SPACE: Record<Space, { short: string; long: string; about: string }> = {
  hex: { short: 'HEX', long: 'hexadecimal', about: 'HEX writes a colour as #RRGGBB: three pairs of base-16 digits for red, green and blue, each from 00 to FF. It is the most common colour format on the web, in CSS, design tools and brand guidelines. A short form #RGB doubles each digit, and an optional fourth pair sets transparency.' },
  rgb: { short: 'RGB', long: 'red, green, blue', about: 'RGB gives the amount of red, green and blue light from 0 to 255. Screens make every colour by mixing these three, so RGB maps directly to what a display shows. CSS writes it as rgb(255, 99, 71), with rgba() adding an alpha value for transparency.' },
  hsl: { short: 'HSL', long: 'hue, saturation, lightness', about: 'HSL describes a colour by hue (0 to 360 degrees around the colour wheel), saturation (0% grey to 100% full colour) and lightness (0% black, 50% pure colour, 100% white). Designers like it because making a colour lighter, darker or more muted means changing one number.' },
  hsv: { short: 'HSV', long: 'hue, saturation, value', about: 'HSV, also called HSB (hue, saturation, brightness), is the model behind most colour pickers in Photoshop, Figma and other design apps. Value 100% is the brightest version of the hue, and saturation 0% is grey or white. It is similar to HSL but treats brightness differently.' },
  cmyk: { short: 'CMYK', long: 'cyan, magenta, yellow, key (black)', about: 'CMYK is the ink model used in printing: cyan, magenta, yellow and black percentages. Converting from screen colours gives a starting point for print, but real results depend on the paper and the printer profile, so check proofs for brand-critical work.' },
  name: { short: 'Colour name', long: 'CSS named colour', about: 'CSS defines 148 named colours such as tomato, steelblue and rebeccapurple (139 distinct shades plus grey spellings and aliases like aqua and fuchsia). Any browser understands them, which makes them handy for quick prototypes and readable stylesheets.' },
};
const PAIRS: [Space, Space][] = [
  ['hex', 'rgb'], ['rgb', 'hex'], ['hex', 'hsl'], ['hsl', 'hex'], ['rgb', 'hsl'], ['hsl', 'rgb'], ['hex', 'cmyk'], ['cmyk', 'hex'],
  ['rgb', 'cmyk'], ['cmyk', 'rgb'], ['hex', 'hsv'], ['hsv', 'hex'], ['rgb', 'hsv'], ['hsv', 'rgb'], ['hsl', 'hsv'], ['hsv', 'hsl'],
  ['name', 'hex'], ['hex', 'name'],
];
const slugOf = (s: Space) => (s === 'name' ? 'color-name' : s);
const converters = PAIRS.map(([from, to]): ToolDef => {
  const A = SPACE[from], B = SPACE[to];
  return c({
    slug: `${slugOf(from)}-to-${slugOf(to)}`,
    title: `${A.short} to ${B.short} Converter`,
    params: { mode: 'convert', from, to },
    summary: `Convert ${A.short} colour codes to ${B.short} instantly, with a live swatch, every other format and one-click copy.`,
    keywords: [`${A.short} to ${B.short}`, `convert ${A.short} to ${B.short}`, `${A.short.toLowerCase()} ${B.short.toLowerCase()} converter`, 'color converter', 'colour code'],
    body: `Type or paste a ${A.long} colour and the ${B.short} value appears straight away, along with a preview swatch and the same colour in HEX, RGB, HSL, HSV and CMYK. You can also use the colour picker next to the input.\n\n${A.about}\n\n${B.about}\n\nThe converter is forgiving about input: commas, spaces, percentage signs and the function name are all optional, so "${from === 'hex' ? 'ff6347' : from === 'name' ? 'Tomato' : '255 99 71'}" works as well as the full CSS form. It also shows the nearest CSS colour name and the contrast against black and white, which helps when choosing text colours.`,
    faq: [
      { q: `How do I convert ${A.short} to ${B.short}?`, a: `Enter the ${A.short} value in the box. The ${B.short} result updates as you type, and the Copy button puts it on your clipboard.` },
      { q: 'Is the conversion exact?', a: 'HEX and RGB are exact. HSL, HSV and CMYK are rounded to whole numbers, so converting back can differ by one step in a channel, which is not visible to the eye.' },
      { q: 'Does it support transparency?', a: 'Yes. An 8-digit HEX or an rgba()/hsla() value keeps its alpha, and the result shows the rgba or hsla form.' },
    ],
  });
});

// ---------- palette schemes ----------
const SCHEME_TEXT: Record<Scheme, [string, string, string]> = {
  complementary: ['complementary-color-generator', 'Complementary Color Generator', 'Complementary colours sit opposite each other on the colour wheel, 180 degrees apart. Together they give the strongest contrast, which makes one colour stand out against the other: useful for call-to-action buttons, highlights and sports branding.'],
  analogous: ['analogous-color-generator', 'Analogous Color Generator', 'Analogous colours are neighbours on the colour wheel, here 30 and 60 degrees either side of your base. They feel calm and natural together, as in a sunset or a forest, and work well for backgrounds, illustrations and gentle brand palettes.'],
  triadic: ['triadic-color-generator', 'Triadic Color Generator', 'A triadic scheme uses three colours evenly spaced 120 degrees apart. It is vibrant but balanced. A common approach is to let one colour dominate and use the other two as accents.'],
  tetradic: ['tetradic-color-generator', 'Tetradic Color Generator', 'A tetradic, or square, scheme uses four colours 90 degrees apart. It offers the most variety of any harmony, so it works best with one main colour and the others used sparingly.'],
  'split-complementary': ['split-complementary-color-generator', 'Split-Complementary Color Generator', 'Split-complementary takes your base colour plus the two colours either side of its complement, 150 and 210 degrees away. It has nearly the punch of a complementary pair with less tension, which makes it an easy scheme for beginners.'],
  monochromatic: ['monochromatic-color-generator', 'Monochromatic Color Generator', 'A monochromatic palette keeps one hue and saturation and changes only the lightness, from deep to pale. The result always looks consistent, and it is a quick way to build a set of UI tones from one brand colour.'],
  shades: ['color-shades-generator', 'Color Shades Generator', 'Shades are made by mixing a colour with black. This tool produces ten steps from your colour to near-black, which is useful for hover states, borders, dark mode and building a design-system scale such as 500 to 900.'],
  tints: ['color-tints-generator', 'Color Tints Generator', 'Tints are made by mixing a colour with white. You get ten steps from the full colour towards white, ideal for backgrounds, badges, light mode surfaces and the 50 to 400 end of a design-system scale.'],
};
const paletteTools = (Object.entries(SCHEME_TEXT) as [Scheme, [string, string, string]][]).map(([kind, [slug, title, about]]) => c({
  slug, title, params: { mode: 'palette', scheme: kind },
  summary: `Generate ${kind.replace('-', ' ')} colours from any base colour, with HEX codes and CSS variables to copy.`,
  keywords: [title.toLowerCase(), `${kind} colors`, `${kind} palette`, 'color scheme', 'color harmony'],
  body: `Pick a base colour with the picker or type any HEX, RGB, HSL or colour name, and the ${kind.replace('-', ' ')} palette appears below it. Each swatch has its HEX code and a Copy button, and you can copy the whole palette as CSS custom properties.\n\n${about}\n\nHarmonies are calculated in HSL, rotating the hue while keeping saturation and lightness, so the colours stay at the same visual weight as your base. You can switch to any other scheme from the menu without retyping your colour.`,
  faq: [
    { q: 'Which colour models does it accept?', a: 'HEX, RGB, HSL, HSV, CMYK and all CSS colour names.' },
    { q: 'Can I use the palette in code?', a: 'Yes. Copy each HEX code, or use the CSS variables button to copy a :root block you can paste into a stylesheet.' },
  ],
}));

const tools: ToolDef[] = [
  c({
    slug: 'color-picker', title: 'Color Picker & Color Code Finder', params: { mode: 'info', color: '#6aa84f' },
    summary: 'Pick any colour and get its HEX, RGB, HSL, HSV and CMYK codes, the nearest CSS colour name and contrast ratios.',
    keywords: ['color picker', 'colour picker', 'color code', 'hex color picker', 'rgb color picker', 'html color codes'],
    body: 'Click the swatch to open your system colour picker, or type a colour in any format. The tool shows a large preview and the same colour as HEX, RGB, HSL, HSV/HSB and CMYK, each with a Copy button.\n\nIt also tells you the nearest of the CSS named colours, describes the colour in plain words, and gives its contrast ratio against white and black so you know which text colour is readable on it.\n\nUse it to grab a code for CSS, translate a brand colour between design tools and print, or check what an unfamiliar code looks like.',
    faq: [
      { q: 'Can I pick a colour from my screen?', a: 'In Chrome and Edge the colour picker includes an eyedropper that can sample anywhere on screen. To pick from a photo, use the Image Color Picker.' },
      { q: 'What formats can I type?', a: 'HEX (#RGB, #RRGGBB, #RRGGBBAA), rgb(), hsl(), hsv(), cmyk() and the CSS colour names.' },
    ],
  }),
  c({
    slug: 'color-contrast-checker', title: 'Color Contrast Checker (WCAG)', params: { mode: 'contrast' },
    summary: 'Check text and background colour contrast against WCAG 2 AA and AAA, with a live preview of normal and large text.',
    keywords: ['contrast checker', 'wcag contrast', 'color contrast', 'accessibility contrast', 'aa aaa contrast ratio'],
    body: 'Enter a text colour and a background colour to see their contrast ratio and a live preview. The checker shows pass or fail for each WCAG 2 level: AA needs 4.5:1 for normal text and 3:1 for large text, AAA needs 7:1 and 4.5:1, and icons and form borders need 3:1.\n\nThe ratio uses the relative luminance formula from the WCAG specification, which weights green most heavily because our eyes are most sensitive to it. Large text means at least 24 pixels, or 18.66 pixels if bold.\n\nGood contrast helps people with low vision, colour blindness, or anyone reading on a phone in bright sunlight. Many accessibility laws and procurement rules point to WCAG AA as the minimum.',
    faq: [
      { q: 'What ratio do I need?', a: 'For most websites, aim for WCAG AA: at least 4.5:1 for body text and 3:1 for large headings and interface elements.' },
      { q: 'Does it work with transparent colours?', a: 'It compares the solid colours. For semi-transparent text, check the colour that actually appears after blending with the background.' },
      { q: 'Can I swap the colours?', a: 'Yes. The Swap button exchanges text and background. The ratio is the same either way.' },
    ],
  }),
  c({
    slug: 'color-palette-generator', title: 'Color Palette Generator', params: { mode: 'palette' },
    summary: 'Build colour palettes from one base colour: complementary, analogous, triadic, tetradic, monochromatic, shades and tints.',
    keywords: ['color palette generator', 'color scheme generator', 'palette maker', 'color harmony', 'brand colors'],
    body: 'Choose a base colour and a harmony, and the palette is generated instantly. Switch between complementary, analogous, triadic, tetradic, split-complementary, monochromatic, shades and tints to compare them.\n\nEvery swatch has its HEX code ready to copy, and one click copies the whole palette as CSS custom properties for your stylesheet or design tokens.\n\nColour harmonies come from classic colour theory: they rotate the hue around the wheel while keeping saturation and lightness, so the colours belong together. Shades and tints mix your colour with black or white to make the darker and lighter steps a design system needs.',
    faq: [
      { q: 'Which harmony should I choose?', a: 'Analogous and monochromatic are calm and safe. Complementary and triadic are bold. For a website, pick one main colour and use the others for accents.' },
      { q: 'Can I export the palette?', a: 'Use the CSS variables button to copy all colours as a :root block, or copy individual HEX codes.' },
    ],
  }),
  ...paletteTools,
  c({
    slug: 'css-gradient-generator', title: 'CSS Gradient Generator', params: { mode: 'gradient' },
    summary: 'Make linear and radial CSS gradients from two colours, set the angle and copy the background CSS.',
    keywords: ['css gradient generator', 'gradient maker', 'linear gradient', 'radial gradient', 'background gradient'],
    body: 'Pick a start and an end colour, choose linear or radial, and drag the angle slider. The preview updates live and the CSS line is ready to copy into your stylesheet as a background.\n\nLinear gradients run in a straight line at the angle you choose: 90 degrees goes left to right, 180 degrees top to bottom. Radial gradients spread out from the centre in a circle.\n\nBelow the preview you get five evenly spaced colours along the gradient, which are useful when you need matching solid colours for borders, icons or text.\n\nCSS gradients are drawn by the browser, so they stay sharp at any size and add no download weight compared with an image.',
    faq: [
      { q: 'Do CSS gradients work in all browsers?', a: 'Yes. linear-gradient() and radial-gradient() are supported by every current browser without prefixes.' },
      { q: 'How do I use the code?', a: 'Paste the copied line into a CSS rule, for example .hero { background: linear-gradient(90deg, #6aa84f, #1e90ff); }.' },
    ],
  }),
  c({
    slug: 'random-color-generator', title: 'Random Color Generator', params: { mode: 'random' },
    summary: 'Generate random colours with HEX, RGB, HSL and CMYK codes. One click for six new colours.',
    keywords: ['random color generator', 'random hex color', 'random colour', 'color inspiration'],
    body: 'Press New colours to get six random colours, each with its HEX code and a Copy button. The first colour is shown in full with RGB, HSL, HSV, CMYK, the nearest CSS name and contrast ratios.\n\nColours are picked with your browser\'s cryptographic random number generator, so every one of the 16.7 million RGB colours is equally likely.\n\nUse it for design inspiration, placeholder colours in prototypes, test data, generative art, or to break out of always choosing the same blue.',
    faq: [
      { q: 'Are the colours truly random?', a: 'Yes. They use crypto.getRandomValues, the same source browsers use for security keys.' },
      { q: 'Can I get a random colour in a specific range?', a: 'Not yet. For related colours, take a random colour you like and open it in the Color Palette Generator.' },
    ],
  }),
  c({
    slug: 'image-color-picker', title: 'Image Color Picker', params: { mode: 'picker' },
    summary: 'Upload an image, click any pixel to get its HEX, RGB and HSL code, and see the main colours in the picture.',
    keywords: ['image color picker', 'pick color from image', 'color from photo', 'eyedropper', 'get hex from image'],
    body: 'Drop in a photo, screenshot or logo, then click anywhere on it to read that pixel\'s colour in HEX, RGB, HSL, HSV and CMYK. The tool also extracts the image\'s main colours as a palette you can copy.\n\nThe picture is drawn into a canvas in your browser and never uploaded. Large images are scaled down to 800 pixels for speed, which does not change the colours.\n\nThis is handy for matching a brand colour from a logo, taking a palette from a photo you like, or checking the exact colour of an element in a screenshot.',
    faq: [
      { q: 'Which image formats work?', a: 'Any image your browser can display: JPG, PNG, WebP, GIF, AVIF, SVG and BMP.' },
      { q: 'How are the main colours chosen?', a: 'Pixels are grouped into similar colour buckets, the biggest groups are averaged, and near-duplicates are dropped so you get distinct colours.' },
    ],
  }),
  c({
    slug: 'color-palette-from-image', title: 'Color Palette From Image', params: { mode: 'picker' },
    summary: 'Extract a colour palette from any photo or picture: the main colours with HEX codes, done in your browser.',
    keywords: ['palette from image', 'extract colors from image', 'image palette generator', 'photo color palette'],
    body: 'Upload an image and get its eight most important colours as swatches with HEX codes. You can also click on the picture to pick any single pixel.\n\nThe extractor counts the colours in the image, groups similar ones together and keeps the most common distinct colours. Transparent areas are ignored, so logos on a transparent background work well.\n\nDesigners use this to build a website or slide palette that matches a hero photo, to pull brand colours from a logo, or to collect mood-board colours from inspiration pictures. Your image stays on your device.',
    faq: [
      { q: 'How many colours does it find?', a: 'Up to eight distinct colours, ordered from the most common.' },
      { q: 'Is my image uploaded?', a: 'No. It is read in your browser with the Canvas API and never leaves your device.' },
    ],
  }),
  c({
    slug: 'color-mixer', title: 'Color Mixer', params: { mode: 'mixer' },
    summary: 'Mix two colours in any proportion and get the blended HEX, RGB and HSL code, plus steps in between.',
    keywords: ['color mixer', 'mix colors', 'blend colors', 'color blender', 'mix two colors online'],
    body: 'Choose two colours and drag the slider to set how much of the second one goes in. The mixed colour is shown with all its codes, and five steps between the two colours are shown below.\n\nThis mixes light as a screen does, by averaging the red, green and blue values. That is different from mixing paint: blue and yellow light average to grey, not green. For paint-like results, use colours with similar lightness.\n\nIt is useful for making a hover colour, finding a colour halfway between two brand colours, or building a smooth set of steps for a chart.',
    faq: [
      { q: 'Why does mixing blue and yellow not give green?', a: 'Screens mix light (additive colour), while paint mixes pigments (subtractive colour). This tool averages RGB light values.' },
      { q: 'Can I mix more than two colours?', a: 'Mix two, copy the result, then mix it with the third.' },
    ],
  }),
  ...converters,
];

// ---------- CSS named colour pages ----------
const WORDS = 'seashell cornsilk firebrick honeydew burlywood alice antique aqua aquamarine azure beige bisque black blanched almond blue violet brown burly wood cadet chartreuse chocolate coral cornflower corn silk crimson cyan dark golden rod goldenrod gray green khaki magenta olive orange orchid red salmon sea slate turquoise deep pink sky dim dodger fire brick floral white forest gainsboro ghost gold yellow honey dew hot indian indigo ivory lavender blush lawn lemon chiffon light lime linen maroon medium marine purple spring navy old lace drab pale papaya whip peach puff peru plum powder rebecca rosy royal saddle sandy shell sienna silver smoke snow steel tan teal thistle tomato wheat mint cream misty rose moccasin navajo midnight'.split(' ').sort((a, b) => b.length - a.length);
/** "lightgoldenrodyellow" -> "Light Goldenrod Yellow" by greedy longest-match on a vocabulary. */
export function spaced(name: string): string {
  const out: string[] = [];
  let i = 0;
  while (i < name.length) {
    const w = WORDS.find((x) => name.startsWith(x, i));
    if (!w) return name[0].toUpperCase() + name.slice(1);
    out.push(w[0].toUpperCase() + w.slice(1));
    i += w.length;
  }
  return out.join(' ');
}
const ALIAS_OF: Record<string, string> = { cyan: 'aqua', magenta: 'fuchsia' };
const usage = (rgb: RGBA) => {
  const [, s, l] = rgbToHsl(rgb.r, rgb.g, rgb.b);
  if (l > 90) return 'Very light colours like this work as page and card backgrounds, subtle section dividers and soft highlights behind text.';
  if (l < 20) return 'Very dark colours like this suit body text, dark-mode surfaces, footers and strong outlines.';
  if (s > 70) return 'Strong, saturated colours like this draw the eye, so they work best for buttons, links, badges, charts and accents rather than large backgrounds.';
  return 'Mid-tone colours like this are versatile: use them for headings, icons, borders, illustrations and secondary buttons.';
};
const named = Object.entries(NAMED).map(([name, hex]): ToolDef => {
  const rgb = fromHex(hex);
  const f = formats(rgb);
  const Name = spaced(name);
  const comp = toHex(scheme(rgb, 'complementary')[1]).toUpperCase();
  const cw = contrast(rgb, { r: 255, g: 255, b: 255, a: 1 }), cb = contrast(rgb, { r: 0, g: 0, b: 0, a: 1 });
  const text = cw >= cb ? 'white' : 'black';
  const near = Object.entries(NAMED).filter(([n]) => n !== name)
    .map(([n, h]) => { const o = fromHex(h); return [n, Math.abs(o.r - rgb.r) + Math.abs(o.g - rgb.g) + Math.abs(o.b - rgb.b)] as const; })
    .sort((a, b) => a[1] - b[1]).slice(0, 3).map(([n]) => n);
  const alias = ALIAS_OF[name] ? ` It has an identical twin, "${ALIAS_OF[name]}", which is the same colour under another name.` : '';
  const grey = name.includes('gray') ? ` CSS also accepts the British spelling "${name.replace('gray', 'grey')}".` : '';
  return c({
    slug: `${name}-color`,
    title: `${Name} Color: HEX ${f.hex}, RGB, HSL & CMYK`,
    params: { mode: 'info', color: f.hex },
    summary: `${Name} is a CSS named colour, ${f.hex}. Get its RGB, HSL, HSV and CMYK codes, palettes and contrast ratios.`.slice(0, 160),
    keywords: [`${name} color`, `${name} hex`, `${name} rgb`, `${Name.toLowerCase()} color code`, 'css color names'],
    body: `${Name} is one of the named colours built into CSS, so you can write color: ${name}; in any stylesheet and every browser shows the same shade. Its HEX code is ${f.hex}, which is ${f.rgb} in RGB, ${f.hsl} in HSL, ${f.hsv} in HSV and ${f.cmyk} in CMYK.${alias}${grey}\n\nIn plain words it is a ${describe(rgb)}. ${usage(rgb)} Its complementary colour, on the opposite side of the colour wheel, is ${comp}. The closest other named colours are ${near.join(', ')}.\n\nFor readable text on a ${name} background, use ${text}: the contrast ratio is ${(text === 'white' ? cw : cb).toFixed(2)}:1, compared with ${(text === 'white' ? cb : cw).toFixed(2)}:1 for ${text === 'white' ? 'black' : 'white'}. WCAG AA asks for at least 4.5:1 for normal text.\n\nThe tool above is preloaded with ${name}. Change the colour or use the picker to explore nearby shades, and copy any code with one click.`,
    faq: [
      { q: `What is the HEX code for ${name}?`, a: `${f.hex}. In RGB it is ${f.rgb}.` },
      { q: `What text colour works on ${name}?`, a: `${text[0].toUpperCase() + text.slice(1)} text gives the better contrast, ${(text === 'white' ? cw : cb).toFixed(2)}:1.` },
      { q: `Is ${name} supported in all browsers?`, a: 'Yes. All CSS named colours are part of the CSS Color standard and work in every browser.' },
    ],
  });
});

export const colorTools: ToolDef[] = [...tools, ...named];
