import type { CategoryId, FaqItem, ToolDef } from './types';

// Photo looks, frames, text, collages, splitters and quote cards (studio engine).
const LOCAL = 'Everything is drawn by your browser on your own device: your photos are never uploaded, it works offline once the page has loaded, and there is no sign-up, no watermark and no limit.';
const PRIVATE: FaqItem = { q: 'Are my photos uploaded?', a: 'No. They are processed on your device and never sent to KiwiFace or anyone else.' };
const IMG = ['image/'];

type Def = Omit<ToolDef, 'engine' | 'category' | 'accepts'> & { category?: CategoryId; text?: boolean };
const s = (t: Def): ToolDef => {
  const { text, ...rest } = t;
  return { ...rest, category: t.category ?? 'image', engine: 'studio', ...(text ? {} : { accepts: IMG }), body: `${t.body}\n\n${LOCAL}`, faq: [...t.faq, PRIVATE] };
};

// ---------- looks ----------
interface Fx { slug: string; title: string; fx: string; what: string; how: string; kw: string[]; extra?: Record<string, unknown> }
const FX: Fx[] = [
  { slug: 'vintage-photo-filter', title: 'Vintage Photo Filter', fx: 'vintage', what: 'a warm, faded, slightly grainy vintage look, like a print that has sat in an album for decades', how: 'It softens the colours, lifts the blacks, warms the tones and adds a light vignette and grain.', kw: ['vintage filter', 'vintage photo effect', 'old style photo', 'retro filter online'] },
  { slug: 'retro-photo-filter', title: 'Retro 70s Photo Filter', fx: 'retro', what: 'the golden, slightly washed-out colours of 1970s photos', how: 'Shadows get a teal tint, highlights an orange glow, and the whole picture turns warm and soft.', kw: ['retro filter', '70s photo filter', 'retro photo effect', 'seventies look'] },
  { slug: 'film-photo-effect', title: 'Film Photo Effect', fx: 'film', what: 'the look of a photo shot on 35 mm film', how: 'It adds film-like colour toning, gentle contrast, soft blacks and natural grain.', kw: ['film filter', 'film look', '35mm film effect', 'analog photo effect'] },
  { slug: 'warm-photo-filter', title: 'Warm Photo Filter', fx: 'warm', what: 'warmer, sunnier colours', how: 'It shifts the colour balance towards gold and red and adds a little saturation, which also fixes photos that came out too blue indoors.', kw: ['warm filter', 'make photo warmer', 'warm tone photo', 'fix blue photo'] },
  { slug: 'cool-photo-filter', title: 'Cool Photo Filter', fx: 'cool', what: 'a cool, crisp, blue-toned look', how: 'It shifts the colour balance towards blue, which also fixes photos that came out too orange under indoor lights.', kw: ['cool filter', 'blue tone photo', 'make photo cooler', 'fix yellow photo'] },
  { slug: 'dramatic-photo-filter', title: 'Dramatic Photo Filter', fx: 'dramatic', what: 'a moody, high-contrast look with muted colours', how: 'It boosts contrast, pulls back saturation and darkens the edges.', kw: ['dramatic filter', 'moody photo filter', 'high contrast photo', 'dark aesthetic filter'] },
  { slug: 'faded-photo-effect', title: 'Faded Photo Effect', fx: 'faded', what: 'a soft, faded, matte look that is popular on Instagram', how: 'It lifts the blacks, lowers the whites and softens contrast and colour.', kw: ['faded filter', 'faded photo', 'washed out effect', 'soft matte filter'] },
  { slug: 'noir-photo-filter', title: 'Noir Black and White Filter', fx: 'noir', what: 'a dramatic black and white film-noir look', how: 'Unlike a plain greyscale conversion, it adds strong contrast, a dark vignette and fine grain.', kw: ['noir filter', 'black and white high contrast', 'film noir effect', 'dramatic black and white'] },
  { slug: 'lomo-effect', title: 'Lomo Effect', fx: 'lomo', what: 'the punchy colours and dark corners of a toy lomography camera', how: 'It raises saturation and contrast and adds a strong vignette.', kw: ['lomo effect', 'lomography filter', 'toy camera effect', 'vignette saturated'] },
  { slug: 'cross-process-effect', title: 'Cross Process Effect', fx: 'crossprocess', what: 'the unusual colour shifts of film developed in the wrong chemicals', how: 'It bends the red, green and blue curves differently, for yellow-green highlights and blue shadows.', kw: ['cross process', 'cross processing effect', 'xpro filter', 'experimental colour'] },
  { slug: 'golden-hour-filter', title: 'Golden Hour Filter', fx: 'golden', what: 'the glow of the hour before sunset', how: 'It warms the whole picture, adds a soft orange to the highlights and lifts the shadows slightly.', kw: ['golden hour filter', 'sunset filter', 'warm glow photo', 'golden photo effect'] },
  { slug: 'cinematic-photo-filter', title: 'Cinematic Teal and Orange Filter', fx: 'cinematic', what: 'the teal and orange colour grade used in many films', how: 'Shadows go teal and skin tones and highlights go orange, with extra contrast and a light vignette.', kw: ['cinematic filter', 'teal and orange', 'movie color grade', 'cinematic look photo'] },
  { slug: 'pastel-photo-filter', title: 'Pastel Photo Filter', fx: 'pastel', what: 'soft, airy pastel colours', how: 'It lowers saturation, lifts the shadows and adds a hint of pink.', kw: ['pastel filter', 'soft aesthetic filter', 'pastel photo effect', 'light airy edit'] },
  { slug: 'matte-photo-filter', title: 'Matte Photo Filter', fx: 'matte', what: 'a clean matte finish', how: 'The blacks become soft charcoal and the whites slightly muted, while colours stay natural.', kw: ['matte filter', 'matte effect', 'matte photo edit', 'flat look'] },
  { slug: 'y2k-photo-filter', title: 'Y2K Photo Filter', fx: 'y2k', what: 'the bright, slightly blue-pink digital camera look of the early 2000s', how: 'It boosts colour and brightness and adds a cool magenta tint and a little noise.', kw: ['y2k filter', 'y2k aesthetic', 'digital camera effect', '2000s photo filter'] },
  { slug: 'old-photo-effect', title: 'Old Photo Effect', fx: 'old', what: 'an aged, sepia-toned antique photograph', how: 'It turns the picture brown and white, fades it, darkens the edges and adds heavy grain.', kw: ['old photo effect', 'make photo look old', 'antique photo', 'aged photo filter'] },
  { slug: 'duotone-effect', title: 'Duotone Effect', fx: 'duotone', what: 'a bold two-colour duotone graphic', how: 'Dark areas become one colour and light areas another. Pick from ready-made pairs or choose your own two colours.', kw: ['duotone', 'duotone generator', 'two color photo effect', 'spotify style duotone'] },
  { slug: 'glitch-effect', title: 'Glitch Effect', fx: 'glitch', what: 'a digital glitch, with shifted slices and split colour channels', how: 'Horizontal strips slide sideways and red and blue separate. Press Shuffle for a different glitch.', kw: ['glitch effect', 'glitch photo', 'glitch art generator', 'datamosh image'] },
  { slug: 'vhs-effect', title: 'VHS Effect', fx: 'vhs', what: 'a frame from an old VHS tape', how: 'It adds scanlines, colour bleed, noise and a tracking band.', kw: ['vhs effect', 'vhs filter', 'retro tape effect', '90s camcorder look'] },
  { slug: 'color-splash-effect', title: 'Color Splash Effect', fx: 'splash', what: 'a black and white photo where one colour stays', how: 'Pick the colour to keep, such as the red of a dress or a yellow taxi, and everything else turns grey.', kw: ['color splash', 'selective color', 'keep one color', 'black and white with color'], extra: { hue: 0 } },
  { slug: 'halftone-effect', title: 'Halftone Effect', fx: 'halftone', what: 'a comic-book or newspaper halftone print made of dots', how: 'Dark areas turn into big dots and light areas into small ones. Choose the dot size and the two colours.', kw: ['halftone', 'halftone generator', 'dot effect', 'comic print effect'], extra: { c1: '#000000', c2: '#ffffff' } },
  { slug: 'posterize-image', title: 'Posterize Image', fx: 'posterize', what: 'a flat, poster-like picture with only a few colour levels', how: 'Choose from 2 to 8 levels per colour.', kw: ['posterize', 'posterize image', 'reduce colors', 'poster effect'] },
  { slug: 'solarize-effect', title: 'Solarize Effect', fx: 'solarize', what: 'the surreal partly inverted look of a solarised darkroom print', how: 'Bright tones flip to dark while shadows stay. The strength sets where the flip starts.', kw: ['solarize', 'solarization effect', 'sabattier effect', 'surreal photo'] },
  { slug: 'rgb-split-effect', title: 'RGB Split Effect', fx: 'rgbsplit', what: 'chromatic aberration, with red and blue edges pulled apart', how: 'Set how far the channels split.', kw: ['rgb split', 'chromatic aberration', 'color shift effect', 'anaglyph effect'] },
  { slug: 'dreamy-glow-effect', title: 'Dreamy Glow Effect', fx: 'glow', what: 'a soft, glowing, dreamy look', how: 'A blurred copy is blended over the photo so highlights bloom softly.', kw: ['glow effect', 'dreamy filter', 'soft glow photo', 'orton effect'] },
  { slug: 'vignette-effect', title: 'Add Vignette to Photo', fx: 'vignette', what: 'darker edges that pull the eye to the centre', how: 'Set how strong the vignette is.', kw: ['vignette', 'add vignette', 'dark edges photo', 'vignette filter'] },
  { slug: 'film-grain-effect', title: 'Film Grain Effect', fx: 'grain', what: 'natural-looking film grain', how: 'Set how much grain to add. A little grain also hides banding in skies.', kw: ['film grain', 'add grain to photo', 'noise effect', 'grain filter'] },
  { slug: 'color-overlay-image', title: 'Color Overlay on Image', fx: 'overlay', what: 'a colour wash over the whole picture', how: 'Pick any colour and how strong the tint is, for brand-coloured graphics or moody backgrounds.', kw: ['color overlay', 'tint image', 'add color filter', 'colorize photo'], extra: { c1: '#65a30d' } },
  { slug: 'infrared-photo-effect', title: 'Infrared Photo Effect', fx: 'infrared', what: 'false-colour infrared photography, where green leaves turn pink and white', how: 'It swaps and mixes the colour channels the way infrared film does.', kw: ['infrared effect', 'ir photo', 'false color', 'aerochrome look'] },
  { slug: 'thermal-camera-effect', title: 'Thermal Camera Effect', fx: 'thermal', what: 'a heat-camera image in purple, red, orange and yellow', how: 'Brightness is mapped onto a heat colour scale. It shows light, not real temperature.', kw: ['thermal effect', 'heat map photo', 'thermal camera filter', 'predator vision'] },
];
const fxTools = FX.map((f) => s({
  slug: f.slug,
  title: f.title,
  params: { op: 'look', fx: f.fx, ...f.extra },
  summary: `Free ${f.title.replace(/^Add /, '').toLowerCase()} for any photo, with adjustable strength and 30 more effects. In your browser, no upload, no watermark.`,
  keywords: f.kw,
  body: `This tool gives your photo ${f.what}. ${f.how}

Drop a photo and the effect is applied straight away. Drag the strength slider to make it subtle or strong, and download the result as a JPG or PNG at full quality. The Effect menu holds 30 other looks, from vintage and film to glitch, duotone and halftone, so you can compare them on the same photo in seconds.

It works with JPG, PNG, WebP and iPhone HEIC photos, and is fast enough to try many looks quickly.`,
  faq: [
    { q: 'Can I make the effect weaker?', a: 'Yes. Most effects have a strength slider. At 0% the photo is unchanged.' },
    { q: 'What size is the result?', a: 'The same size as your photo, up to 2000 pixels on the longest side.' },
  ],
}));

// ---------- frames and shapes ----------
const frame = (slug: string, title: string, mode: string, summary: string, kw: string[], body: string, faq: FaqItem[], extra: Record<string, unknown> = {}) =>
  s({ slug, title, params: { op: 'frame', mode, ...extra }, summary, keywords: kw, body: `${body}

How to use it: drop a photo or paste one with Ctrl+V, pick the style in the menu on the right, adjust the slider and colour, then download. You can switch between border, Polaroid, gallery frame, rounded corners, circle, drop shadow and fit-without-cropping on the same photo at any time.`, faq });
const frameTools = [
  frame('add-border-to-image', 'Add Border to Image', 'border', 'Add a white, black or coloured border around any photo. Choose the width. Free, instant, no upload.', ['add border to image', 'photo border', 'white border', 'image frame online'],
    `Add a clean border around a photo in a few seconds. Choose white for an Instagram-style frame, black for a gallery look, or any colour to match your brand. The border width is set as a share of the photo, so it looks the same on small and large pictures.

Borders give photos breathing room on busy feeds, help pictures with white backgrounds stand out, and make prints easier to trim. Other frame styles, such as Polaroid, gallery mat, rounded corners and drop shadow, are in the Style menu.`,
    [{ q: 'Can I add a border without cropping my photo?', a: 'Yes. The border is added around the photo, so nothing is cut off.' }]),
  frame('polaroid-photo-maker', 'Polaroid Photo Maker', 'polaroid', 'Turn any photo into an instant-camera print with a thick white bottom and a handwritten caption. Free, private.', ['polaroid maker', 'polaroid frame', 'instant photo effect', 'polaroid picture online'],
    `Turn a photo into an instant-camera style print: a square picture on white card with the wide bottom edge, plus an optional handwritten caption such as a date or place.

It is a lovely way to share memories, make scrapbook pages, party invites or a wall of prints. Pair it with the Vintage or Film filter first for an authentic look. The photo is cropped to a square from the centre.`,
    [{ q: 'Can I write on it?', a: 'Yes. Type a caption and it appears in a handwriting-style font on the bottom of the card.' }]),
  frame('round-corners-image', 'Round Corners of Image', 'round', 'Give a picture rounded corners with a transparent background, like an app icon or a card. PNG download. Free.', ['rounded corners image', 'round image corners', 'rounded photo', 'curved corners png'],
    `Make the corners of any picture round, from a subtle curve to a pill shape. The corners become transparent, so the picture sits neatly on any page, slide or document. The result downloads as a PNG to keep that transparency.

Use it for screenshots in presentations, product shots, website cards, app mock-ups and social graphics.`,
    [{ q: 'Why does it save as PNG?', a: 'Only PNG keeps the transparent corners. JPG would fill them with white.' }], { size: 6 }),
  frame('circle-crop-image', 'Circle Crop Image', 'circle', 'Crop any picture into a circle with a transparent background, with an optional ring. Perfect for profile pictures.', ['circle crop', 'crop image to circle', 'round profile picture', 'circular image png'],
    `Crop a photo into a perfect circle. The centre square of the picture is used, the outside becomes transparent, and you can add a coloured ring around it.

Circle images are used for profile pictures, team pages, speaker cards and stickers. The result is a transparent PNG at the full resolution of your photo.`,
    [{ q: 'Which part of the photo is kept?', a: 'The largest square in the centre. Crop your photo first if the subject is off to one side.' }], { size: 0 }),
  frame('add-shadow-to-image', 'Add Drop Shadow to Image', 'shadow', 'Give a picture or screenshot a soft drop shadow and rounded corners. Transparent or coloured background. Free.', ['drop shadow', 'add shadow to image', 'screenshot shadow', 'image shadow png'],
    `Make a screenshot, product photo or card float off the page with a soft drop shadow and slightly rounded corners. Keep the background transparent to place it anywhere, or pick a colour for a ready-to-post graphic.

It is the quickest way to make screenshots look polished in tweets, blog posts, slides and documentation.`,
    [{ q: 'Can I use it on screenshots?', a: 'Yes. Paste the screenshot with Ctrl+V or drop it in.' }], { size: 4, fill: 'none' }),
  frame('photo-frame-maker', 'Gallery Photo Frame Maker', 'gallery', 'Put a photo in a gallery-style frame with a white mat and a thin outer frame, ready to print or post.', ['photo frame', 'add frame to photo', 'gallery frame', 'picture frame online'],
    `Present a photo the way galleries do: a wide off-white mat around it and a slim frame on the outside. Choose the frame colour and thickness.

It makes artwork, prints and photography portfolios look finished, and is great for showing how a print would look on a wall.`,
    [{ q: 'Can I change the frame colour?', a: 'Yes. Pick any colour, or keep the default black.' }], { size: 3, color: '#111111' }),
  frame('square-image-no-crop', 'Make Image Square Without Cropping', 'fit', 'Fit any photo into a square for Instagram without cropping, with a blurred or coloured background. Free.', ['instagram no crop', 'square image without cropping', 'fit whole photo instagram', 'no crop app online'],
    `Instagram and many other platforms crop photos to a square or 4:5. This tool keeps your whole photo and fills the extra space instead, with a soft blurred copy of the photo or a solid colour.

Switch the shape to portrait 4:5, story 9:16 or wide 16:9, and add a margin if you want space all around. Works for landscape and portrait photos.`,
    [{ q: 'Will my photo lose quality?', a: 'No. The photo keeps its full resolution; only the background is added.' }], { ratio: '1:1', size: 0 }),
  frame('fit-image-to-story', 'Fit Photo to Instagram Story (9:16)', 'fit', 'Fit a whole photo into a 9:16 Story or Reel cover without cropping, on a blurred background. Free, private.', ['fit photo to story', 'instagram story no crop', '9:16 without cropping', 'story background blur'],
    `Landscape and square photos get cropped or show black bars in Stories, Reels and TikTok. This tool places the whole photo on a tall 9:16 canvas and fills the space above and below with a blurred copy of the same photo, the way the apps do it themselves.

You can also choose a solid colour, add a margin, or switch to other shapes.`,
    [{ q: 'What size is the result?', a: 'A 9:16 picture as large as your photo allows, which every app scales cleanly.' }], { ratio: '9:16', size: 0 }),
];

// ---------- text and marks ----------
const text = (slug: string, title: string, mode: string, summary: string, kw: string[], body: string, faq: FaqItem[], extra: Record<string, unknown> = {}) =>
  s({ slug, title, params: { op: 'text', mode, ...extra }, summary, keywords: kw, body: `${body}

How to use it: drop a photo or paste one with Ctrl+V, type your text, then adjust the position, size and colour while the preview updates. Download a full-quality JPG or PNG. JPG, PNG, WebP and iPhone HEIC photos all work.`, faq });
const textTools = [
  text('add-text-to-image', 'Add Text to Image', 'text', 'Write text on any photo with bold outlined, boxed or elegant styles. Text sizes itself to fit. Free, no watermark.', ['add text to image', 'write on photo', 'text on picture', 'caption photo online'],
    `Type your words and they appear on the photo, sized automatically to fit and wrapped onto lines. Choose a style: bold white with a black outline, clean text with a shadow, a white or dark box behind each line, kiwi green, or an elegant serif. Put it at the top, middle or bottom and change the size and colour.

Use it for social posts, announcements, posters, product photos and quick explainers.`,
    [{ q: 'Can I write several lines?', a: 'Yes. Press Enter for a new line. Long lines wrap automatically.' }]),
  text('watermark-image', 'Watermark Image', 'watermark', 'Add a text watermark to photos: repeated across the picture or in a corner, with adjustable size and opacity. Free.', ['watermark image', 'add watermark to photo', 'photo watermark', 'protect image online'],
    `Protect your photos before you post or send them. Type your name, website or a copyright line and choose where it goes: repeated diagonally across the whole photo, which is hard to remove, or neatly in one corner.

Set the size and opacity so it is visible but does not ruin the picture. Use it for photography previews, property listings, documents you share as images and product photos.`,
    [{ q: 'Which placement is hardest to remove?', a: 'Repeat across the photo. A single corner mark can be cropped off.' }]),
  text('add-logo-to-image', 'Add Logo to Image', 'logo', 'Place your logo on any photo: a corner, the centre or repeated as a watermark, with size and opacity control.', ['add logo to photo', 'logo watermark', 'brand photos', 'put logo on picture'],
    `Brand your photos with your logo. Drop the photo, then your logo, and choose a corner, the centre or a repeated pattern. Adjust the size and opacity until it looks right.

A PNG logo with a transparent background gives the cleanest result. Use it for product photos, real estate listings, event photos and social posts.`,
    [{ q: 'My logo has a white box around it. What can I do?', a: 'Use the Remove Background tool on the logo first, then add it here.' }]),
  text('add-date-stamp-to-photo', 'Add Date Stamp to Photo', 'date', 'Add a glowing orange date stamp to a photo, like an old film camera. Any date, any corner. Free, private.', ['date stamp photo', 'add date to photo', 'film camera date', 'retro date stamp'],
    `Recreate the orange glowing date that old point-and-shoot film cameras printed in the corner. Today's date is filled in, but you can type any date or text.

Combine it with the Film or Retro filter for a full disposable-camera look. Choose any corner for the stamp.`,
    [{ q: 'Can I use a different date format?', a: 'Yes. Type the date exactly as you want it to appear.' }]),
  text('add-caption-to-photo', 'Add Caption Bar to Photo', 'caption', 'Add a caption in a solid bar under a photo, like a news image or a labelled screenshot. Free, no watermark.', ['add caption to photo', 'caption bar', 'text below image', 'label image'],
    `Add a caption under the photo instead of on top of it, so nothing in the picture is covered. The bar colour is yours to choose and the text sizes itself to fit.

Use it to label before and after shots, explain a screenshot, name a product or add a credit line.`,
    [{ q: 'Does the caption cover my photo?', a: 'No. The bar is added below the photo, making the picture a little taller.' }]),
];

// ---------- collages ----------
const col = (slug: string, title: string, mode: string, summary: string, kw: string[], body: string, faq: FaqItem[], extra: Record<string, unknown> = {}) =>
  s({ slug, title, params: { op: 'collage', mode, ...extra }, summary, keywords: kw, body: `${body}

How to use it: drop your photos or paste them with Ctrl+V, drag the thumbnails into the order you want, remove any with the small cross, then adjust the settings on the right. The preview updates as you go, and you can download a JPG for sharing or a PNG for the best quality.`, faq });
const collageTools = [
  col('collage-maker', 'Photo Collage Maker', 'grid', 'Make a photo collage from 2 to 30 pictures in seconds. Drag to reorder, set gaps, colours and shape. Free, no watermark.', ['collage maker', 'photo collage', 'picture collage online', 'free collage maker no watermark'],
    `Drop your photos and they are arranged into a neat grid straight away. Drag the thumbnails to change the order, choose the number of columns or let it decide, set the gap between photos and the background colour, and pick a square, portrait, story or wide shape.

Each photo is cropped from the centre to fill its cell. Download a 2048-pixel JPG or PNG for Instagram, Facebook, WhatsApp or printing.`,
    [{ q: 'How many photos can I use?', a: 'From 2 to 30.' }, { q: 'Is there a watermark?', a: 'No, never.' }]),
  col('photo-grid-maker', 'Photo Grid Maker', 'grid', 'Arrange photos in an even 2×2, 3×3 or any grid with no gaps or thin white lines. Free, private.', ['photo grid', 'grid maker', '2x2 photo grid', '3x3 photo grid', 'picture grid'],
    `Make a tidy photo grid: four photos in a 2×2, nine in a 3×3 or any number of columns you like. Set the gap to zero for a seamless grid or add thin lines between photos.

Grids are perfect for outfit comparisons, recipe steps, product ranges, holiday highlights and mood boards.`,
    [{ q: 'Can I choose the number of columns?', a: 'Yes. Leave it on Auto or set 1 to 6 columns.' }], { gap: 0 }),
  col('before-and-after-image-maker', 'Before and After Image Maker', 'beforeafter', 'Put two photos side by side with Before and After labels. Great for makeovers, edits and results. Free.', ['before and after', 'before after photo maker', 'side by side photos', 'comparison image'],
    `Show a transformation clearly. Drop the before photo and the after photo and they are placed side by side at the same size, with optional Before and After labels.

Use it for home renovations, haircuts, fitness progress, cleaning, photo edits and design changes. Drag to swap the order if you dropped them the wrong way round.`,
    [{ q: 'Do the photos need to be the same size?', a: 'No. Both are cropped from the centre to the same shape.' }], { gap: 1 }),
  col('combine-images-vertically', 'Combine Images Vertically', 'vertical', 'Stack images on top of each other into one tall picture, all at the same width. Great for screenshots. Free.', ['combine images vertically', 'stack images', 'merge screenshots', 'join images top to bottom'],
    `Join pictures into one tall image, one under the other. Every picture is scaled to the same width so the edges line up, which is ideal for stitching long chat or web page screenshots, step-by-step guides and comic strips.

Drag to reorder and add a gap with a background colour if you want space between them.`,
    [{ q: 'Is any part cut off?', a: 'No. Pictures are scaled, never cropped.' }]),
  col('combine-images-horizontally', 'Combine Images Side by Side', 'horizontal', 'Join images left to right into one wide picture, all at the same height. Free, private, no upload.', ['combine images horizontally', 'merge images side by side', 'join photos', 'put two pictures together'],
    `Put pictures next to each other in a row. Every picture is scaled to the same height, so they line up neatly, and nothing is cropped.

Use it to compare products, show options, make panoramas from separate shots or put two photos together for a post.`,
    [{ q: 'How do I change the order?', a: 'Drag the thumbnails.' }]),
];

// ---------- splitters ----------
const split = (slug: string, title: string, mode: string, summary: string, kw: string[], body: string, faq: FaqItem[], extra: Record<string, unknown> = {}) =>
  s({ slug, title, params: { op: 'split', mode, ...extra }, summary, keywords: kw, body: `${body}

How to use it: drop a photo or paste one with Ctrl+V, set the number of pieces, and check the numbered preview. Click any single piece to download just that one, or download them all together in one ZIP file.`, faq });
const splitTools = [
  split('instagram-grid-maker', 'Instagram Grid Maker (Split Photo into 3×3)', 'grid', 'Split one photo into 3, 6 or 9 square tiles that form one big picture on your Instagram profile. Free.', ['instagram grid maker', 'split image for instagram', 'giant square', 'instagram puzzle feed', '3x3 grid'],
    `Turn one picture into a giant image on your Instagram profile grid. Choose 1, 2 or 3 rows of 3, and the photo is cropped to the right shape and cut into tiles.

Tiles are numbered in posting order, so you upload 01 first and the last one finishes the picture at the top left of your profile. Download them all as a ZIP. Instagram now shows profile tiles in 4:5 portrait, so you can switch the tiles to that shape too.`,
    [{ q: 'In what order do I post?', a: 'Post 01 first, then 02 and so on. The numbers already account for Instagram showing the newest post first.' }]),
  split('carousel-splitter', 'Panorama Carousel Splitter', 'carousel', 'Cut a wide photo or panorama into 2 to 10 slides for a seamless swipe carousel on Instagram or LinkedIn. Free.', ['carousel splitter', 'panorama instagram', 'seamless carousel', 'split panorama', 'swipe photo'],
    `Post a panorama as a seamless carousel: as people swipe, the picture continues from one slide to the next. Choose how many slides, and whether each is portrait 4:5, square or 9:16. The photo is cropped to fit exactly and cut into equal slides, numbered in order.

Download all slides as a ZIP and add them to one carousel post in number order.`,
    [{ q: 'How many slides can I make?', a: 'From 2 to 10, which is the usual carousel limit. Instagram now allows up to 20.' }], { cols: 3 }),
  split('image-splitter', 'Image Splitter', 'free', 'Cut any image into equal rows and columns, such as 2×2 or 4×4 tiles, and download them as a ZIP. Free.', ['image splitter', 'split image into parts', 'cut image into pieces', 'tile image', 'image slicer'],
    `Cut a picture into equal tiles: set the number of rows and columns, up to 10 by 10, and every piece is saved as its own JPG. Nothing is cropped first, so the tiles together are exactly your original.

Use it for printing a poster across several pages, puzzle games, sprite sheets and splitting tall screenshots into readable parts.`,
    [{ q: 'Are the pieces all the same size?', a: 'Yes, to within one pixel when the size does not divide evenly.' }], { rows: 2, cols: 2 }),
];

// ---------- quote cards and text posts (creator) ----------
const q = (slug: string, title: string, mode: string, summary: string, kw: string[], body: string, faq: FaqItem[], extra: Record<string, unknown> = {}) =>
  s({ slug, title, category: 'creator', text: true, params: { op: 'quote', mode, ...extra }, summary, keywords: kw, body: `${body}

How to use it: type or paste your text, choose a background, font and size, and watch the preview update. Then download a JPG or PNG, or for carousels a ZIP of all slides or a single PDF. Nothing you type is saved or sent anywhere.`, faq });
const quoteTools = [
  q('quote-card-maker', 'Quote Card Maker', 'quote', 'Make beautiful quote images for Instagram, LinkedIn and Pinterest: gradients, fonts, author and handle. Free.', ['quote maker', 'quote card', 'quote image generator', 'make quote picture'],
    `Type a quote and the author, and get a polished quote card in seconds. Choose a gradient or plain background, or use your own photo darkened behind the text. Pick a serif, sans, bold display or typewriter font, and a size for posts, stories, X or wide slides.

The text is sized to fill the card perfectly, however long the quote. Add your @handle at the bottom so the card always leads back to you.`,
    [{ q: 'Can I use my own background photo?', a: 'Yes. It is darkened slightly so the text stays readable.' }]),
  q('instagram-quote-maker', 'Instagram Quote Post Maker', 'quote', 'Create Instagram quote posts in 1080×1080 or 1080×1350 with stylish fonts and backgrounds. No watermark.', ['instagram quote maker', 'instagram quote post', 'quote post template', 'aesthetic quote'],
    `Quote posts are among the most shared posts on Instagram. Make one that fits the feed perfectly at 1080×1350 portrait or 1080×1080 square, with your handle on every post.

Choose from kiwi, sunset, ocean, night, paper and peach backgrounds or your own photo, and a font that matches your brand. Make a series in the same style to keep your grid consistent.`,
    [{ q: 'Which size is best for Instagram?', a: '1080×1350 portrait takes up the most space in the feed.' }], { size: '4:5' }),
  q('motivational-quote-maker', 'Motivational Quote Maker', 'quote', 'Turn motivational quotes into bold, shareable images with big display text. Free, instant, no sign-up.', ['motivational quote maker', 'inspirational quote image', 'motivation poster', 'quote wallpaper'],
    `Make a motivational image that grabs attention: big bold display text on a strong background, sized to fill the frame. Change the font, colours and size, add an author and your handle.

Great for gym walls, team chats, classroom posters, morning posts and phone wallpapers.`,
    [{ q: 'Can I print it?', a: 'Yes. Download the PNG. The wide or portrait sizes print well on A4 or letter paper.' }], { font: 'display', bg: 'night', author: '' }),
  q('text-to-image', 'Text to Image (Text Post Maker)', 'text', 'Turn any text into a clean image post for social media, with nice fonts and backgrounds. Free, private.', ['text to image', 'text post maker', 'convert text to image', 'text graphic'],
    `Paste any text, such as an announcement, tip, question, short story or list, and turn it into an image you can post anywhere images work better than plain text.

The text is sized to fit, and you can pick the font, background, alignment and size. It is not an AI picture generator: you get exactly the words you typed, beautifully laid out.`,
    [{ q: 'Is this an AI image generator?', a: 'No. It lays out your own text as an image. Use the AI tools for generated pictures.' }], { text: 'Big news: our shop is now open on Sundays, 10 am to 4 pm.', author: '', font: 'sans', bg: 'paper' }),
  q('story-text-maker', 'Instagram Story Text Background Maker', 'text', 'Make 1080×1920 text Stories with gradient backgrounds and stylish fonts, ready for Instagram, Facebook and WhatsApp.', ['story text background', 'instagram story text', 'text story maker', 'whatsapp status text'],
    `Make a full-screen text Story in the exact 1080×1920 size. Type your message, pick a gradient and font, and download. Use it for announcements, questions, quotes and WhatsApp statuses that look better than the built-in text mode.`,
    [{ q: 'Does it work for WhatsApp status?', a: 'Yes. WhatsApp statuses use the same 9:16 shape.' }], { size: '9:16', author: '', text: 'Ask me anything 👇', bg: 'sunset', font: 'display' }),
  q('text-wallpaper-maker', 'Text Wallpaper Maker', 'wallpaper', 'Make a phone wallpaper with your own words, an affirmation or a reminder, on aesthetic backgrounds. Free.', ['text wallpaper', 'quote wallpaper maker', 'affirmation wallpaper', 'lock screen text'],
    `Put an affirmation, goal or reminder on your lock screen. Type the words, pick a background and font, and download a 1290×2796 wallpaper that fits large phones and scales neatly on others. The text sits in the middle third, clear of the clock and widgets.`,
    [{ q: 'Will it fit my phone?', a: 'Yes. Phones crop wallpapers from the centre, and the text is placed where every phone keeps it.' }], { text: 'You are doing better than you think.', author: '', bg: 'peach' }),
  q('carousel-post-maker', 'Carousel Post Maker', 'carousel', 'Write your carousel once and get every slide designed, numbered and ready for Instagram. Download as images or PDF.', ['carousel maker', 'instagram carousel', 'carousel post template', 'text carousel'],
    `Carousels get more saves and shares than single posts. Write the whole carousel as text, leaving an empty line between slides, and every slide is designed in the same style, numbered, with a swipe arrow on each slide except the last.

Choose the background, font and size, add your handle, and download all slides as a ZIP or as one PDF.`,
    [{ q: 'How do I start a new slide?', a: 'Leave an empty line. Without empty lines, every three lines become a slide.' }]),
  q('linkedin-carousel-maker', 'LinkedIn Carousel Maker (PDF)', 'carousel', 'Turn your text into a LinkedIn carousel PDF with designed, numbered slides. Upload it as a document post. Free.', ['linkedin carousel', 'linkedin carousel maker', 'linkedin pdf carousel', 'document post'],
    `LinkedIn carousels are PDF documents shown one page at a time, and they are one of the best-performing post types. Write your slides as text with an empty line between them, pick a style, and download a PDF ready to upload with Add a document.

The default 1080×1350 size fills the feed on phones. Put a strong hook on the first slide and a call to action on the last.`,
    [{ q: 'How do I post it?', a: 'On LinkedIn, start a post, choose Add a document, upload the PDF and give it a title.' }], { bg: 'white', font: 'sans' }),
];

export const studioTools: ToolDef[] = [...fxTools, ...frameTools, ...textTools, ...collageTools, ...splitTools, ...quoteTools];
