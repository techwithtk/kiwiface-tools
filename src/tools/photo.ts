import type { FaqItem, ToolDef } from './types';
import { PHOTO_SPECS, mmToPx } from '../engines/photo/layout';

// AI photo tools (background, faces, captions, enhance) and photo effects.
const AI_LOCAL = 'Everything runs inside your browser. The AI model downloads once from Hugging Face and is stored in your browser, so later runs start quickly and even work offline. Your photo is never uploaded: there is no account, no credits, no daily limit and no watermark.';
const FX_LOCAL = 'The effect is calculated by your browser on your own device, so it works instantly, offline and without uploading your photo anywhere. There is no watermark, no sign-up and no limit on how many pictures you make.';
const IMG = ['image/'];
const PRIVATE: FaqItem = { q: 'Is my photo uploaded?', a: 'No. Your photo is processed on your device. Nothing is sent to KiwiFace or anyone else.' };
const FREE: FaqItem = { q: 'Is it really free?', a: 'Yes. There are no credits, no watermark and no sign-up, because the work happens on your own device.' };

type Def = Omit<ToolDef, 'engine' | 'category' | 'accepts' | 'faq'> & { faq: FaqItem[]; category?: 'ai' | 'image' };
const ai = (t: Def): ToolDef => ({ ...t, category: t.category ?? 'ai', engine: 'photo', accepts: IMG, body: `${t.body}\n\n${AI_LOCAL}`, faq: [...t.faq, PRIVATE, FREE] });
const eff = (t: Def): ToolDef => ({ ...t, category: 'image', engine: 'photo', accepts: IMG, body: `${t.body}\n\n${FX_LOCAL}`, faq: [...t.faq, PRIVATE, FREE] });

export const photoTools: ToolDef[] = [
  // ---------- background ----------
  ai({
    slug: 'change-background-color',
    title: 'Change Photo Background Color',
    params: { op: 'bg', mode: 'color' },
    summary: 'Swap the background of any photo for a solid colour or gradient in one click with AI. Free, private, no upload.',
    keywords: ['change background color', 'background changer', 'photo background', 'replace background', 'colour background', 'gradient background'],
    body: `Drop a photo and the AI finds the person, pet or product and separates it from everything behind it. Then pick any background: white, black, a brand colour or a bright gradient, and see the result straight away. Add a soft shadow to make the subject stand out.

Use it for profile pictures, product listings, team pages, thumbnails and social posts. The cut-out keeps fine edges like hair and fur as well as the model allows, and the result downloads as a full-size PNG or JPG.`,
    faq: [
      { q: 'Can I use my own colour?', a: 'Yes. Click the plus swatch to pick any colour.' },
      { q: 'Does it work on products and pets?', a: 'Yes. The model separates the main subject of the photo, whether that is a person, an animal or an object.' },
    ],
  }),
  ai({
    slug: 'blur-background',
    title: 'Blur Photo Background (Portrait Mode)',
    params: { op: 'bg', mode: 'blur' },
    summary: 'Blur the background of any photo like a phone portrait mode. AI keeps the subject sharp. Free, no upload.',
    keywords: ['blur background', 'portrait mode', 'bokeh', 'background blur', 'blur photo background', 'depth of field'],
    body: `Phones fake the creamy background of an expensive lens with "portrait mode". This tool does the same to any photo you already have. The AI separates the subject from the background, blurs only the background, and puts the sharp subject back on top.

Move the slider for a light softening or a strong bokeh effect. It is ideal for headshots, product shots, pet photos and busy holiday pictures where the background distracts from the person.`,
    faq: [
      { q: 'Will the person get blurred too?', a: 'No. Only the background is blurred; the subject the AI finds stays sharp.' },
      { q: 'Can I make the blur stronger?', a: 'Yes. Drag the strength slider up to 40 for a heavy portrait look.' },
    ],
  }),
  ai({
    slug: 'white-background-maker',
    title: 'White Background for Product Photos',
    params: { op: 'bg', mode: 'white' },
    summary: 'Put products on a clean white background, centred and square for Amazon, eBay, Etsy and Shopify. AI, free, no upload.',
    keywords: ['white background', 'product photo', 'amazon white background', 'ecommerce photo', 'pure white background', 'product photography'],
    body: `Marketplaces like Amazon require a pure white background for main product images, and shops look cleaner when every photo matches. Drop a product shot and the AI removes the table, wall or room behind it, centres the product on pure white and adds even space around it.

Keep the square option for Amazon, eBay, Etsy and Shopify listings, adjust the margin, and add a soft ground shadow so the product does not look like it is floating. Download as JPG for listings or PNG for design work.`,
    faq: [
      { q: 'Is the background pure white?', a: 'Yes, #FFFFFF, which is what Amazon asks for on main images.' },
      { q: 'What size is the result?', a: 'It keeps the full resolution of your product, plus the margin you choose, up to 2400 pixels on the longest side of the input.' },
    ],
  }),
  ai({
    slug: 'add-background-to-photo',
    title: 'Add a New Background to a Photo',
    params: { op: 'bg', mode: 'image' },
    summary: 'Replace a photo background with any picture you choose: a beach, an office or a brand graphic. AI, free, private.',
    keywords: ['add background', 'replace background', 'background changer', 'change photo background', 'put person on new background'],
    body: `Choose a photo of a person or product, then choose a second picture to use as the new background. The AI cuts out the subject and places it on top of the new scene, scaled to fill the frame.

Use it for fun edits, virtual meeting pictures, event posters or product mock-ups in a styled room. Both pictures stay on your device the whole time.`,
    faq: [
      { q: 'How is the new background sized?', a: 'It is scaled to cover the whole photo and centred, so there are no empty edges.' },
      { q: 'Can I use a plain colour instead?', a: 'Yes. Use the Change Background Color tool for colours and gradients.' },
    ],
  }),
  ai({
    slug: 'passport-photo-maker',
    title: 'Passport Photo Maker',
    params: { op: 'bg', mode: 'passport', spec: 'us' },
    summary: 'Make a passport or visa photo at home: AI white background, correct size for 12 countries and a 4×6 print sheet. Free.',
    keywords: ['passport photo', 'passport photo maker', 'visa photo', '2x2 photo', '35x45 photo', 'id photo', 'passport size photo'],
    body: `Take a front-facing photo against any wall, in good light, and this tool turns it into a passport or visa photo. The AI removes the background, finds your face and frames your head at the size each country asks for. Choose from the United States (2×2 in), the UK, Schengen and EU countries, India, Pakistan, Canada, Australia, China, Japan, the UAE and Saudi Arabia.

Download a single photo at 300 DPI for online applications, or a 4×6 inch sheet with several copies and cut lines to print at any photo kiosk or pharmacy for a few cents. Always check the latest official rules: most countries need a neutral expression, eyes open, no glasses glare and nothing covering the face.`,
    faq: [
      { q: 'Will it be accepted?', a: 'The size and head position follow each country\'s published rules, but the photo itself must also meet them: even light, neutral expression and a plain front view. Check your government\'s guidance before submitting.' },
      { q: 'How do I print it?', a: 'Download the 4×6 in print sheet and print it as a normal 4×6 photo at a kiosk, pharmacy or at home, then cut along the lines.' },
      { q: 'What background colour should I use?', a: 'Most countries want white or off-white. Some, like China, also accept light blue. The options include both.' },
    ],
  }),
  ai({
    slug: 'profile-picture-maker',
    title: 'Profile Picture Maker',
    params: { op: 'bg', mode: 'avatar' },
    summary: 'Turn any selfie into a polished profile picture with a gradient background and ring for LinkedIn, Instagram or Discord.',
    keywords: ['profile picture maker', 'pfp maker', 'avatar maker', 'linkedin photo', 'headshot background', 'circle profile picture'],
    body: `Make a profile picture that stands out in a list of tiny circles. The AI cuts you out of your selfie, centres your face and puts you on a bright gradient or colour, with an optional white, green, black or gold ring.

Choose a circle, rounded square or square shape and zoom in or out. The result is a 1024×1024 PNG that looks sharp on LinkedIn, X, Instagram, Discord, Slack, WhatsApp and GitHub.`,
    faq: [
      { q: 'What size is it?', a: '1024 by 1024 pixels, which every major platform accepts and shrinks cleanly.' },
      { q: 'Why is the outside transparent?', a: 'The circle shape leaves the corners transparent so it looks right on any page. Choose Square if you need solid corners.' },
    ],
  }),
  // ---------- faces ----------
  ai({
    slug: 'blur-faces',
    title: 'Blur Faces in Photos',
    params: { op: 'faces', mode: 'blur' },
    summary: 'Automatically find and blur every face in a photo for privacy. Works on group photos. Free, on your device.',
    keywords: ['blur faces', 'face blur', 'anonymize photo', 'hide faces', 'blur face online', 'privacy blur'],
    body: `Posting photos of crowds, classrooms, protests, street scenes or children? This tool finds every face automatically with Google's MediaPipe face detector and blurs it, so people cannot be recognised. It scans the photo in tiles too, which catches small faces at the back of group photos.

Click any face to leave it sharp, or click a spot the detector missed to blur it as well. Adjust the strength, then download. Because the detection runs on your device, the photo you are protecting never leaves it.`,
    faq: [
      { q: 'It missed a face. What can I do?', a: 'Click on the missed face in the preview and it is blurred too.' },
      { q: 'Can I keep one face sharp?', a: 'Yes. Click a blurred face to switch it off.' },
    ],
  }),
  ai({
    slug: 'pixelate-faces',
    title: 'Pixelate Faces in Photos',
    params: { op: 'faces', mode: 'pixelate' },
    summary: 'Find faces automatically and cover them with mosaic pixels, like on the news. Free, private, no upload.',
    keywords: ['pixelate faces', 'mosaic face', 'censor face', 'pixelate face online', 'hide identity'],
    body: `The pixel mosaic is the classic news-broadcast way to hide someone's identity. Drop a photo and every face is found and pixelated automatically, including small faces in a crowd. Make the blocks bigger for stronger anonymity.

Click a face to skip it, or click anywhere else to pixelate another spot, such as a name badge or a number plate.`,
    faq: [
      { q: 'Can someone undo the pixelation?', a: 'Large blocks remove the detail for good. Use a high strength for sensitive images.' },
      { q: 'Can I pixelate other things than faces?', a: 'Yes. Click any spot in the preview to cover it too.' },
    ],
  }),
  ai({
    slug: 'hide-faces-with-emoji',
    title: 'Cover Faces with Emoji',
    params: { op: 'faces', mode: 'emoji' },
    summary: 'Put an emoji over every face in a photo automatically. A fun, friendly way to hide kids and friends online. Free.',
    keywords: ['emoji face', 'cover face with emoji', 'hide kids faces', 'emoji over face', 'face emoji sticker'],
    body: `Parents often hide their children's faces before posting family photos, and emoji are the friendliest way to do it. Drop a photo: every face is found and covered with the emoji you pick, sized to fit each face.

Choose smiley, sunglasses, a cat, a monkey, a star or a heart. Click a face to leave it uncovered, or click elsewhere to add another emoji.`,
    faq: [
      { q: 'Which emoji style is used?', a: 'Your device\'s own emoji font, so they look like the emoji you see in your messages.' },
      { q: 'Can I use different emoji on different faces?', a: 'Not yet. All covered faces use the same emoji.' },
    ],
  }),
  // ---------- describe ----------
  ai({
    slug: 'image-to-prompt',
    title: 'Image to Prompt Generator',
    params: { op: 'caption', flavor: 'prompt' },
    summary: 'Turn any picture into a detailed AI art prompt for Midjourney, Stable Diffusion, Flux or DALL·E. Free, on your device.',
    keywords: ['image to prompt', 'prompt generator', 'midjourney prompt', 'stable diffusion prompt', 'reverse prompt', 'describe image'],
    body: `Found an image whose look you want to recreate? Drop it here and an AI vision model describes what it sees: subjects, setting, colours and style. The description is shaped into a prompt for your favourite generator, with the right aspect-ratio flag for Midjourney.

Edit the prompt, add your own style words, and paste it into Midjourney, Stable Diffusion, Flux, DALL·E or KiwiFace's own free AI Image Generator. The model is Microsoft's open Florence-2.`,
    faq: [
      { q: 'Will it give the exact prompt that made the image?', a: 'No tool can, because the original prompt is not stored in the picture. It writes a new prompt that describes the image well.' },
      { q: 'Which model is used?', a: 'Florence-2 base from Microsoft, an open vision-language model released under the MIT licence.' },
    ],
  }),
  ai({
    slug: 'image-caption-generator',
    title: 'Image Caption Generator (AI)',
    params: { op: 'caption', flavor: 'caption' },
    summary: 'Describe any picture in words with AI: a one-line caption or a detailed description. Free, private, works offline.',
    keywords: ['image caption generator', 'describe image', 'ai image description', 'photo description', 'picture to text description'],
    body: `This tool looks at a picture and writes what is in it, from a one-line caption to a detailed paragraph. It is useful for organising photo libraries, writing product descriptions, getting ideas for social captions or understanding an image you cannot see well.

It uses Florence-2, an open vision-language model from Microsoft that runs inside your browser.`,
    faq: [
      { q: 'How accurate is it?', a: 'It is good at objects, people, places and colours. It can miss small details or misread text in the image.' },
      { q: 'Can it read text in the image?', a: 'For reading text, use the Image to Text (OCR) tools, which are built for that.' },
    ],
  }),
  ai({
    slug: 'alt-text-generator',
    title: 'Alt Text Generator',
    params: { op: 'caption', flavor: 'alt' },
    summary: 'Write short, useful alt text for images with AI, for websites, blogs and social media. Free and private.',
    keywords: ['alt text generator', 'image alt text', 'accessibility', 'alt tag', 'seo alt text', 'screen reader'],
    body: `Alt text describes an image for people using screen readers, and search engines read it too. Writing it for every image is tedious, so let AI draft it: drop an image and get a short description of under 125 characters, ready to paste into WordPress, Shopify, Webflow, X or Instagram.

Always check the draft and add context the AI cannot know, such as names or why the image matters on your page.`,
    faq: [
      { q: 'How long should alt text be?', a: 'Short and specific, usually under 125 characters, describing what matters about the image in its context.' },
      { q: 'Does alt text help SEO?', a: 'Yes. Search engines use it to understand images, which helps them appear in image search.' },
    ],
  }),
  // ---------- enhance ----------
  ai({
    slug: 'ai-photo-enhancer',
    title: 'AI Photo Enhancer',
    params: { op: 'enhance' },
    summary: 'Make photos sharper, brighter and bigger with AI upscaling and auto colour. Compare before and after. Free, no upload.',
    keywords: ['photo enhancer', 'ai photo enhancer', 'enhance photo', 'improve photo quality', 'unblur', 'upscale photo', 'sharpen photo'],
    body: `Old phone photos, screenshots and small web images often look soft, dull and grey. The enhancer first doubles the size with an AI super-resolution model, which adds real detail instead of just stretching pixels, then fixes contrast and colour automatically and adds gentle sharpening.

Drag the before-and-after slider to compare, fine-tune sharpness and colour, and download the result. For big photos, turn off the AI upscale to just fix colour and sharpness quickly.`,
    faq: [
      { q: 'Can it fix a very blurry photo?', a: 'It improves soft and small photos a lot, but it cannot invent detail that was never captured, such as a face lost in motion blur.' },
      { q: 'How big can the result be?', a: 'The AI upscale works on up to 800 pixels and doubles it. Larger photos are enhanced at full size without the upscale.' },
    ],
  }),
  // ---------- effects (Images category) ----------
  eff({
    slug: 'photo-to-cartoon',
    title: 'Photo to Cartoon',
    params: { op: 'fx', style: 'cartoon' },
    summary: 'Turn a photo into a cartoon with flat colours and bold outlines. Adjust the style live. Free, instant, no upload.',
    keywords: ['photo to cartoon', 'cartoon yourself', 'cartoonizer', 'cartoon filter', 'toon effect', 'comic effect'],
    body: `Give any photo a hand-drawn comic look. The cartoon filter smooths textures into flat areas of colour, cuts the number of shades, makes colours more vivid and traces dark outlines along edges.

Use the sliders to choose how many colour steps to keep and how strong the outlines are; the preview updates as you drag. It works on portraits, pets, landscapes and food photos.`,
    faq: [
      { q: 'Is this AI?', a: 'No, it is a classic image filter, which is why it is instant and works on any device.' },
      { q: 'How do I get bolder lines?', a: 'Raise the Outline strength slider.' },
    ],
  }),
  eff({
    slug: 'photo-to-sketch',
    title: 'Photo to Pencil Sketch',
    params: { op: 'fx', style: 'sketch' },
    summary: 'Turn any photo into a realistic pencil sketch in one click. Adjust softness and darkness. Free, no upload.',
    keywords: ['photo to sketch', 'pencil sketch', 'sketch effect', 'drawing from photo', 'line drawing', 'pencil drawing'],
    body: `This filter uses the same trick artists use in Photoshop: it blends the grey photo with a blurred negative of itself, which leaves only the lines and shading a pencil would draw.

Make the pencil softer or harder and the shading lighter or darker with the sliders. Print it, use it as a colouring page or as a reference for a real drawing.`,
    faq: [
      { q: 'Can I get a colour sketch?', a: 'Not yet. The sketch is black and white like a pencil drawing.' },
      { q: 'Which photos work best?', a: 'Clear photos with good contrast, such as portraits and buildings.' },
    ],
  }),
  eff({
    slug: 'pixel-art-maker',
    title: 'Pixel Art Maker (Photo to Pixel Art)',
    params: { op: 'fx', style: 'pixel' },
    summary: 'Turn photos into retro pixel art with big pixels and a limited palette. Live sliders. Free, instant, private.',
    keywords: ['pixel art', 'pixel art maker', 'photo to pixel art', '8 bit', 'pixelate image', 'retro game art'],
    body: `Make your photo look like a sprite from an 8-bit or 16-bit video game. Choose the pixel size and the number of colour levels: big pixels and few colours give a chunky retro look, small pixels a detailed mosaic.

Great for avatars, game assets, cross-stitch and bead patterns, Minecraft-style builds and stickers. Portraits, pets and logos with clear shapes give the most recognisable results, and the preview updates as you move the sliders so you can find the look you like.`,
    faq: [
      { q: 'Can I use it for cross-stitch or bead patterns?', a: 'Yes. Use few colour levels and a pixel size that gives the grid you want.' },
      { q: 'What size is the output?', a: 'The same size as your photo, up to 1600 pixels on the longest side.' },
    ],
  }),
  eff({
    slug: 'image-to-ascii-art',
    title: 'Image to ASCII Art',
    params: { op: 'fx', style: 'ascii' },
    summary: 'Convert a picture into ASCII text art you can copy and paste, or save as PNG. Choose the width. Free.',
    keywords: ['ascii art', 'image to ascii', 'text art', 'ascii art generator', 'picture to text art'],
    body: `ASCII art draws a picture with keyboard characters: dense ones like @ and # for dark areas, light ones like dots and spaces for bright areas. Choose how many characters wide the art should be, flip to light-on-dark for terminals and code comments, then copy the text or save it as a picture.

Paste it into a README, a code comment, a Discord message in a code block or a terminal banner.`,
    faq: [
      { q: 'Why does it look stretched in my app?', a: 'ASCII art needs a monospaced font. In Discord, Slack or GitHub, put it inside a code block.' },
      { q: 'How wide should it be?', a: 'Around 80 characters suits terminals and READMEs; 120 or more shows more detail.' },
    ],
  }),
  eff({
    slug: 'pop-art-generator',
    title: 'Pop Art Generator',
    params: { op: 'fx', style: 'popart' },
    summary: 'Turn a photo into a four-panel pop art poster in bold colours, in the style of 1960s silkscreen prints. Free.',
    keywords: ['pop art', 'pop art generator', 'warhol effect', 'pop art portrait', 'four panel poster'],
    body: `The four-panel pop art portrait in bold, clashing colours is one of the most recognisable styles in art. This generator reduces your photo to three tones and prints it four times in different colour schemes, like a 1960s silkscreen poster.

It works best with a clear portrait or a pet photo on a simple background. Print it as a poster or use it as a profile picture.`,
    faq: [
      { q: 'What size is the poster?', a: 'Twice the width and height of the processed photo, up to 1800 pixels across.' },
      { q: 'Can I pick the colours?', a: 'Not yet. Four colour schemes are used every time.' },
    ],
  }),
];

// One passport photo page per country, all using the same maker with the country preselected.
const COUNTRY: Record<string, [slug: string, label: string, extra: string]> = {
  us: ['us-passport-photo', 'US Passport and Visa Photo (2×2 inch)', 'The US State Department asks for a 2×2 inch photo with the head between 1 and 1⅜ inches from chin to top of hair, a plain white or off-white background, and no glasses.'],
  uk: ['uk-passport-photo', 'UK Passport Photo (35×45 mm)', 'For online UK applications you usually need a digital photo, and for paper forms two printed 35×45 mm photos on a plain cream or light grey background.'],
  eu: ['schengen-visa-photo', 'Schengen Visa Photo (35×45 mm)', 'Schengen visa applications use the ICAO standard: 35×45 mm, face taking up 70 to 80 percent of the height, light plain background.'],
  in: ['india-passport-photo', 'Indian Passport Photo (35×45 mm)', 'Passport Seva asks for a 35×45 mm photo with a white background, the full face visible, ears visible where possible, and no shadows.'],
  'in-visa': ['india-visa-photo', 'India Visa Photo (2×2 inch)', 'The Indian e-Visa asks for a square photo with a plain white background and the face centred, from the top of the head to the chin.'],
  pk: ['pakistan-passport-photo', 'Pakistan Passport Photo (35×45 mm)', 'Pakistani passports, NICOP and visas usually need a 35×45 mm photo on a white or light blue background, depending on the application.'],
  ca: ['canada-passport-photo', 'Canada Passport Photo (50×70 mm)', 'Canadian passports use a larger 50×70 mm photo with the head 31 to 36 mm tall. Printed photos usually also need a photographer stamp on the back, so check the current rules.'],
  au: ['australia-passport-photo', 'Australian Passport Photo (35×45 mm)', 'Australian passports need a 35×45 mm photo with the head 32 to 36 mm tall on a plain white or light grey background.'],
  cn: ['china-visa-photo', 'China Visa Photo (33×48 mm)', 'Chinese visas use a 33×48 mm photo with a white or light background and the head 28 to 33 mm tall.'],
  jp: ['japan-passport-photo', 'Japan Passport and Visa Photo (35×45 mm)', 'Japanese passports and visas use a 35×45 mm photo with a plain light background and the face 32 to 36 mm from chin to crown.'],
  ae: ['uae-visa-photo', 'UAE Visa and Emirates ID Photo (40×60 mm)', 'UAE residence visas and Emirates ID applications commonly ask for a 40×60 mm photo with a white background.'],
  sa: ['saudi-visa-photo', 'Saudi Arabia Visa Photo (40×60 mm)', 'Saudi visa and iqama applications commonly ask for a 40×60 mm photo with a white background and the face looking straight ahead.'],
  de: ['germany-passport-photo', 'German Passport Photo (Biometric 35×45 mm)', 'German passports and ID cards need a biometric 35×45 mm photo. Since 2025 many offices take the photo digitally on site, so check with your Bürgeramt first.'],
  fr: ['france-passport-photo', 'French Passport Photo (35×45 mm)', 'French passports and ID cards use a 35×45 mm photo with the face 32 to 36 mm tall on a plain light background.'],
  it: ['italy-passport-photo', 'Italian Passport Photo (35×45 mm)', 'Italian passports use the standard 35×45 mm biometric photo on a white or light background.'],
  nl: ['netherlands-passport-photo', 'Dutch Passport Photo (35×45 mm)', 'Dutch passports and ID cards use a 35×45 mm photo that follows the Rijksdienst photo matrix: plain light background, neutral expression, face centred.'],
  ie: ['ireland-passport-photo', 'Irish Passport Photo (35×45 mm)', 'Irish passports use 35×45 mm photos with a plain white or light grey background. Online renewals take a digital photo.'],
  nz: ['new-zealand-passport-photo', 'New Zealand Passport Photo (35×45 mm)', 'New Zealand passports use a 35×45 mm photo on a plain light background. Online applications take a digital photo.'],
  za: ['south-africa-passport-photo', 'South African Passport Photo (35×45 mm)', 'South African passports and visas use a 35×45 mm photo with a white background.'],
  ng: ['nigeria-passport-photo', 'Nigerian Passport Photo (35×45 mm)', 'Nigerian passport applications commonly ask for a 35×45 mm photo with a white background and both ears visible.'],
  ph: ['philippines-passport-photo', 'Philippine Passport Photo (35×45 mm)', 'Philippine passport and visa applications commonly use a 35×45 mm photo with a white background.'],
  sg: ['singapore-passport-photo', 'Singapore Passport Photo (35×45 mm)', 'Singapore passports and ICA applications use a 35×45 mm photo, 400×514 pixels for digital uploads, with a white background.'],
  kr: ['korea-passport-photo', 'South Korea Passport Photo (35×45 mm)', 'Korean passports use a 35×45 mm photo with a white background and the head 32 to 36 mm tall.'],
  lk: ['sri-lanka-passport-photo', 'Sri Lanka Passport Photo (35×45 mm)', 'Sri Lankan passport applications commonly use a 35×45 mm photo with a white or light background.'],
  np: ['nepal-passport-photo', 'Nepal Passport Photo (35×45 mm)', 'Nepali passport applications commonly use a 35×45 mm photo with a white background.'],
  ru: ['russia-passport-photo', 'Russian Passport and Visa Photo (35×45 mm)', 'Russian passports and visas use a 35×45 mm photo on a plain white or light background.'],
  my: ['malaysia-passport-photo', 'Malaysia Passport Photo (35×50 mm)', 'Malaysian passports use a 35×50 mm photo with a white background. Some applications also ask for a blue background, so check the form.'],
  bd: ['bangladesh-passport-photo', 'Bangladesh Passport Photo (45×55 mm)', 'Bangladeshi e-passport and MRP applications commonly use a 45×55 mm photo with a white or light background.'],
  tr: ['turkey-passport-photo', 'Turkey Passport Photo (50×60 mm)', 'Turkish passports and ID cards use a biometric 50×60 mm photo with a white background.'],
  vn: ['vietnam-passport-photo', 'Vietnam Passport and Visa Photo (40×60 mm)', 'Vietnamese passports use a 40×60 mm photo with a white background. The Vietnam e-visa takes a digital photo of the face.'],
  id: ['indonesia-passport-photo', 'Indonesia Passport Photo (40×60 mm)', 'Indonesian passport applications commonly use a 40×60 mm photo with a white background.'],
  br: ['brazil-passport-photo', 'Brazil Passport Photo (50×70 mm)', 'Brazilian passports use a 50×70 mm photo with a white background. Many Polícia Federal offices take the photo on site, so check before you go.'],
};
photoTools.push(...PHOTO_SPECS.filter((s) => COUNTRY[s.id]).map((s) => {
  const [slug, title, extra] = COUNTRY[s.id];
  const px = `${mmToPx(s.wMm)}×${mmToPx(s.hMm)}`;
  return ai({
    slug,
    title,
    params: { op: 'bg', mode: 'passport', spec: s.id },
    summary: `Make a ${s.name} photo at home: AI white background, correct head size, ${px} px at 300 DPI and a 4×6 print sheet. Free.`,
    keywords: [`${slug.replace(/-/g, ' ')}`, `${slug.replace(/-/g, ' ')} size`, `${s.wMm}x${s.hMm} photo`, 'passport photo maker', 'visa photo online'],
    body: `${extra} This tool makes that photo from any front-facing picture you take at home.

Stand facing a window or another soft light, keep a neutral face with your eyes open, and take the photo from about 1.5 metres away. Drop it here: the AI removes the background, finds your face and frames your head at the size the rules ask for, ${s.wMm}×${s.hMm} mm, which is ${px} pixels at 300 DPI. You can switch to any of the other ${PHOTO_SPECS.length - 1} countries and sizes at any time.

Download one photo for an online application, or a 4×6 inch sheet with several copies and cut lines to print at any photo kiosk or pharmacy. Rules change, so always check the current official guidance before you apply.`,
    faq: [
      { q: `What size is a ${title.split(' (')[0]}?`, a: `${s.wMm}×${s.hMm} mm, or ${px} pixels at 300 DPI.` },
      { q: 'Will it be accepted?', a: 'The size and head position follow the published rules, but the photo itself must also meet them: even light, a neutral expression and a plain front view. Check the official guidance before submitting.' },
    ],
  });
}));
