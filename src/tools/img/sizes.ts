import { img, LOCAL } from './helpers';
import type { ToolDef } from '../types';

// Exact-size pages: compress to a file size, resize for a platform, resize to fixed pixels.

const KB_SIZES: [number, string][] = [
  [10, 'Very small: tiny avatars, signatures and forms with strict limits.'],
  [20, 'Common limit for signatures and photos on government and exam application forms.'],
  [30, 'Small enough for most online forms while keeping a face recognisable.'],
  [50, 'A popular limit for job portals, exam forms and ID uploads.'],
  [100, 'The most common upload limit for forms, profile pictures and email attachments.'],
  [200, 'Good quality for web pages, marketplaces and forms that allow up to 200 KB.'],
  [300, 'Sharp photos for blogs and listings while staying light.'],
  [500, 'High quality photos that still load fast and fit most upload limits.'],
];

const kbTool = ([kb, why]: [number, string]): ToolDef => img({
  slug: `compress-image-to-${kb}kb`,
  title: `Compress Image to ${kb} KB`,
  params: { output: 'jpeg', controls: ['target', 'resize'], targetKB: kb, action: `Compress to ${kb} KB` },
  summary: `Reduce any photo to ${kb} KB or less, keeping the best quality that fits. JPG, PNG, WebP, HEIC. Free, no upload, no watermark.`,
  keywords: [`compress image to ${kb}kb`, `reduce image size to ${kb}kb`, `photo to ${kb}kb`, `jpg to ${kb}kb`, `resize image ${kb}kb`, 'image size reducer'],
  body: `Upload forms often reject photos over ${kb} KB. ${why} Drop your picture and this tool saves a JPG that is at most ${kb} KB.

It does not just pick a low quality and hope. It tries quality levels one after another and keeps the highest one that still fits under ${kb} KB, so the result looks as good as possible. If the photo is so large that even low quality is too big, it is scaled down step by step until it fits. The result shows the final pixel size and quality used.

You can change the target to any number, set an exact width and height if the form also asks for pixel dimensions, and convert many photos at once. iPhone HEIC photos work too.

${LOCAL}`,
  faq: [
    { q: `Will my photo be exactly ${kb} KB?`, a: `It will be ${kb} KB or slightly less. File sizes depend on the picture, so the tool finds the best quality under the limit.` },
    { q: 'The form also needs a pixel size. Can I set it?', a: 'Yes. Enter the width and height in the resize boxes before compressing.' },
    { q: 'Why is the result a JPG?', a: 'JPG gives the best quality for a given file size for photos. PNG cannot be compressed to a target size the same way.' },
  ],
});

interface Plat { slug: string; name: string; what: string; w: number; h: number; fit: 'cover' | 'pad' | 'contain'; tip: string; kw: string[] }
const PLATFORMS: Plat[] = [
  { slug: 'resize-image-for-instagram', name: 'Instagram post', what: 'a portrait Instagram post', w: 1080, h: 1350, fit: 'cover', tip: 'Portrait 4:5 at 1080×1350 takes up the most space in the feed. For a square post, set 1080×1080.', kw: ['instagram size', 'instagram post size', '1080x1350'] },
  { slug: 'resize-image-for-instagram-story', name: 'Instagram Story', what: 'an Instagram or Facebook Story', w: 1080, h: 1920, fit: 'pad', tip: 'Stories are 9:16. Bars are added above and below a landscape photo so nothing is cut off; choose fill and crop instead for full screen.', kw: ['instagram story size', 'story size', '1080x1920'] },
  { slug: 'resize-image-for-facebook-cover', name: 'Facebook cover photo', what: 'a Facebook page or profile cover', w: 851, h: 315, fit: 'cover', tip: 'Facebook shows covers at 851×315 on computers and crops the sides on phones, so keep faces and text in the centre.', kw: ['facebook cover size', 'facebook banner', '851x315'] },
  { slug: 'resize-image-for-facebook-post', name: 'Facebook post', what: 'a Facebook feed post or shared link', w: 1200, h: 630, fit: 'cover', tip: '1200×630 is the standard size for link previews and landscape posts.', kw: ['facebook post size', 'facebook image size', '1200x630'] },
  { slug: 'resize-image-for-youtube-thumbnail', name: 'YouTube thumbnail', what: 'a YouTube video thumbnail', w: 1280, h: 720, fit: 'cover', tip: 'YouTube wants 1280×720 (16:9) under 2 MB. For text, outlines and a face cut-out, use the YouTube Thumbnail Maker.', kw: ['youtube thumbnail size', '1280x720', 'thumbnail resize'] },
  { slug: 'resize-image-for-youtube-banner', name: 'YouTube channel banner', what: 'a YouTube channel banner', w: 2560, h: 1440, fit: 'cover', tip: 'YouTube banners are 2560×1440, but only the centre 1546×423 is safe on every device. Keep text and logos there.', kw: ['youtube banner size', 'channel art', '2560x1440'] },
  { slug: 'resize-image-for-youtube-profile', name: 'YouTube profile picture', what: 'a YouTube channel icon', w: 800, h: 800, fit: 'cover', tip: 'YouTube recommends 800×800 and shows it as a circle, so keep the subject centred.', kw: ['youtube profile picture size', 'channel icon', '800x800'] },
  { slug: 'resize-image-for-twitter-header', name: 'X (Twitter) header', what: 'an X (Twitter) profile header', w: 1500, h: 500, fit: 'cover', tip: 'The header is 1500×500 (3:1). Your profile picture covers part of the bottom left on most screens.', kw: ['twitter header size', 'x header', '1500x500'] },
  { slug: 'resize-image-for-twitter-profile', name: 'X (Twitter) profile picture', what: 'an X (Twitter) profile picture', w: 400, h: 400, fit: 'cover', tip: 'Profile pictures are 400×400 and shown as a circle.', kw: ['twitter profile picture size', 'x avatar', '400x400'] },
  { slug: 'resize-image-for-linkedin-banner', name: 'LinkedIn banner', what: 'a LinkedIn profile background banner', w: 1584, h: 396, fit: 'cover', tip: 'LinkedIn banners are 1584×396 (4:1). Your photo covers the lower left, so put text on the right.', kw: ['linkedin banner size', 'linkedin background photo', '1584x396'] },
  { slug: 'resize-image-for-linkedin-profile', name: 'LinkedIn profile photo', what: 'a LinkedIn profile photo', w: 400, h: 400, fit: 'cover', tip: 'LinkedIn suggests at least 400×400. A clear head-and-shoulders photo works best.', kw: ['linkedin profile picture size', 'linkedin photo', '400x400'] },
  { slug: 'resize-image-for-pinterest', name: 'Pinterest pin', what: 'a Pinterest pin', w: 1000, h: 1500, fit: 'cover', tip: 'Pinterest recommends a 2:3 ratio at 1000×1500. Taller pins may be cut off in the feed.', kw: ['pinterest pin size', '1000x1500', 'pin image size'] },
  { slug: 'resize-image-for-tiktok', name: 'TikTok', what: 'a TikTok photo post or cover', w: 1080, h: 1920, fit: 'cover', tip: 'TikTok photo posts and covers are 1080×1920 (9:16).', kw: ['tiktok image size', 'tiktok photo size', '1080x1920'] },
  { slug: 'resize-image-for-whatsapp-dp', name: 'WhatsApp profile photo (DP)', what: 'a WhatsApp profile picture', w: 500, h: 500, fit: 'pad', tip: 'WhatsApp crops profile photos to a circle. This adds bars instead of cutting off your photo, so the whole picture fits.', kw: ['whatsapp dp size', 'full size dp', 'whatsapp profile picture without crop'] },
  { slug: 'resize-image-for-discord', name: 'Discord avatar', what: 'a Discord avatar or server icon', w: 512, h: 512, fit: 'cover', tip: 'Discord accepts square images and shows them as circles. 512×512 stays sharp everywhere.', kw: ['discord avatar size', 'discord pfp size', 'server icon size'] },
  { slug: 'resize-image-for-twitch-banner', name: 'Twitch profile banner', what: 'a Twitch profile banner', w: 1200, h: 480, fit: 'cover', tip: 'Twitch profile banners are 1200×480.', kw: ['twitch banner size', '1200x480'] },
  { slug: 'resize-image-for-etsy', name: 'Etsy listing photo', what: 'an Etsy listing photo', w: 2000, h: 1500, fit: 'pad', tip: 'Etsy recommends 2000 pixels wide with a 4:3 ratio. Thumbnails are cropped to the centre, so leave space around the product.', kw: ['etsy photo size', 'etsy listing image', 'etsy 4:3'] },
  { slug: 'resize-image-for-shopify', name: 'Shopify product image', what: 'a Shopify product image', w: 2048, h: 2048, fit: 'pad', tip: 'Shopify recommends 2048×2048 square images so zoom works and every product lines up in the grid.', kw: ['shopify image size', 'shopify product photo', '2048x2048'] },
  { slug: 'resize-image-for-amazon', name: 'Amazon product image', what: 'an Amazon product listing image', w: 2000, h: 2000, fit: 'pad', tip: 'Amazon needs at least 1000 pixels on the longest side for zoom, and a pure white background for the main image. Bars are white by default.', kw: ['amazon image size', 'amazon product photo', 'amazon listing image'] },
  { slug: 'resize-image-for-ebay', name: 'eBay listing photo', what: 'an eBay listing photo', w: 1600, h: 1600, fit: 'pad', tip: 'eBay recommends 1600 pixels on the longest side for zoom.', kw: ['ebay photo size', 'ebay listing image', '1600x1600'] },
  { slug: 'resize-image-for-google-business', name: 'Google Business Profile', what: 'a Google Business Profile cover or post', w: 1080, h: 608, fit: 'cover', tip: 'Google recommends 1080×608 for covers and posts.', kw: ['google business photo size', 'google my business image', '1080x608'] },
  { slug: 'resize-image-for-zoom-background', name: 'Zoom or Teams background', what: 'a Zoom, Teams or Google Meet virtual background', w: 1920, h: 1080, fit: 'cover', tip: 'Virtual backgrounds work best at 1920×1080 (16:9).', kw: ['zoom background size', 'teams background', 'virtual background 1920x1080'] },
  { slug: 'resize-image-for-wallpaper', name: 'desktop wallpaper', what: 'a desktop wallpaper', w: 1920, h: 1080, fit: 'cover', tip: 'Full HD 1920×1080 fits most monitors. Use 3840×2160 for 4K screens.', kw: ['wallpaper size', 'desktop background', 'resize image to wallpaper'] },
  { slug: 'resize-image-for-phone-wallpaper', name: 'phone wallpaper', what: 'a phone lock screen or home screen wallpaper', w: 1290, h: 2796, fit: 'cover', tip: '1290×2796 fits large iPhones; it is scaled down neatly on smaller phones and Android screens.', kw: ['phone wallpaper size', 'iphone wallpaper size', 'lock screen size'] },
  { slug: 'resize-image-for-blog-featured-image', name: 'blog featured image', what: 'a WordPress or blog featured image', w: 1200, h: 628, fit: 'cover', tip: '1200×628 doubles as the social preview image when the post is shared.', kw: ['featured image size', 'wordpress featured image', 'blog image size'] },
  { slug: 'resize-image-for-email-header', name: 'email header', what: 'an email newsletter header', w: 600, h: 200, fit: 'cover', tip: 'Most email templates are 600 pixels wide.', kw: ['email header size', 'newsletter banner', '600px email image'] },
];

const platTool = (p: Plat): ToolDef => img({
  slug: p.slug,
  title: `Resize Image for ${p.name} (${p.w}×${p.h})`,
  params: { output: 'keep', controls: ['resize', 'quality', 'format'], width: p.w, height: p.h, fit: p.fit, quality: 90, action: 'Resize', suffix: `-${p.w}x${p.h}` },
  summary: `Resize any photo to the ${p.name} size, ${p.w}×${p.h} pixels, without stretching it. Free, private, no upload.`,
  keywords: [...p.kw, `resize image for ${p.name.toLowerCase()}`, `${p.name.toLowerCase()} size`],
  body: `Drop a photo and it is resized to ${p.w}×${p.h} pixels, the right size for ${p.what}. ${p.tip}

The tool never stretches your picture. ${p.fit === 'cover' ? 'By default it fills the frame and trims the edges evenly from the centre.' : 'By default it fits the whole picture inside the frame and fills the rest with a colour you choose.'} You can switch between fill and crop, adding bars in any colour, keeping the original shape, or stretching, and you can change the size if the platform updates its recommendation.

Several photos can be resized at once, and the before and after view lets you check the result before downloading. iPhone HEIC photos are converted automatically.

${LOCAL}`,
  faq: [
    { q: `What is the best image size for ${p.name}?`, a: `${p.w}×${p.h} pixels. ${p.tip}` },
    { q: 'Will my photo be stretched or squashed?', a: 'No. The picture keeps its shape: it is either cropped from the centre or given bars. Choose which in the settings.' },
  ],
});

const PIXELS: [number, number][] = [[1920, 1080], [1280, 720], [1080, 1080], [1080, 1920], [800, 600], [600, 600], [512, 512], [300, 300], [200, 200], [100, 100]];
const pxTool = ([w, h]: [number, number]): ToolDef => img({
  slug: `resize-image-to-${w}x${h}`,
  title: `Resize Image to ${w}×${h} Pixels`,
  params: { output: 'keep', controls: ['resize', 'quality', 'format'], width: w, height: h, fit: 'cover', quality: 90, action: 'Resize', suffix: `-${w}x${h}` },
  summary: `Resize any picture to exactly ${w}×${h} pixels: crop to fit, add bars or stretch. Batch, free, no upload.`,
  keywords: [`resize image to ${w}x${h}`, `${w}x${h} image`, `${w} by ${h}`, `convert image to ${w}x${h}`, 'resize image pixels'],
  body: `Many websites, apps and forms ask for an image of exactly ${w}×${h} pixels${w === h ? ', a square' : w > h ? ', a landscape shape' : ', a portrait shape'}. Drop your picture and this tool makes it that size.

When your photo has a different shape, you decide what happens: fill the ${w}×${h} frame and crop the edges from the centre (the default), fit the whole picture and add bars in any colour or transparent, or stretch it. The before and after view shows the result, and you can resize many images in one go.

Save as the original format, JPG, PNG or WebP, and set the quality for JPG and WebP.

${LOCAL}`,
  faq: [
    { q: `How do I resize a photo to ${w}×${h} without cropping?`, a: 'Choose "Fit exactly, add bars" in the settings. The whole picture fits inside and the empty space is filled with the colour you pick.' },
    { q: 'Can I resize several images at once?', a: 'Yes. Drop them all, then use Download all.' },
  ],
});

const FORMS: ToolDef[] = [
  img({
    slug: 'photo-resizer-for-online-forms',
    title: 'Photo Resizer for Online Forms (KB and Pixels)',
    params: { output: 'jpeg', controls: ['target', 'resize'], targetKB: 50, width: 200, height: 230, fit: 'cover', action: 'Make form photo' },
    summary: 'Make a photo that meets online form rules: exact pixel size and under a KB limit, such as 200×230 under 50 KB. Free, private.',
    keywords: ['photo resizer for online form', 'photo 20kb to 50kb', 'exam form photo resize', 'job application photo size', 'passport size photo in kb'],
    body: `Government, exam, university and job application forms usually ask for a photo with an exact pixel size and a maximum file size, for example 200×230 pixels and between 20 and 50 KB. Getting both right with ordinary editors is fiddly. Here you enter both numbers once and get a JPG that meets them.

Type the width and height the form asks for, then the KB limit. The photo is cropped from the centre to the right shape, and the best quality that fits under the limit is chosen automatically. If the form gives a size in centimetres, multiply by 118 for pixels at 300 dpi (3.5 cm is about 413 pixels), or simply use the pixel size the form lists.

Always check the latest instructions in the official notification, since rules change from year to year.

${LOCAL}`,
    faq: [
      { q: 'The form says the photo must be between 20 and 50 KB. What target should I use?', a: 'Use the upper limit, 50 KB. The tool keeps the best quality under it, which is normally well above the lower limit.' },
      { q: 'Can I make a passport-style photo with a white background?', a: 'Yes. Use the Passport Photo Maker first, then resize the result here to the exact KB and pixel size.' },
    ],
  }),
  img({
    slug: 'signature-resizer',
    title: 'Signature Resizer for Online Forms',
    params: { output: 'jpeg', controls: ['target', 'resize'], targetKB: 20, width: 140, height: 60, fit: 'pad', action: 'Resize signature' },
    summary: 'Resize a scanned or photographed signature to the pixel size and KB limit an online form asks for, like 140×60 under 20 KB.',
    keywords: ['signature resize', 'signature 10kb to 20kb', 'resize signature for form', 'signature image size', 'signature in kb'],
    body: `Application forms often need a signature image of a fixed size, for example 140×60 pixels and under 20 KB. Sign on white paper with a dark pen, take a straight, well-lit photo, crop it close to the signature, and drop it here.

Enter the width, height and KB limit from the form. The signature is fitted inside the size with white margins, so it is never cut off or squashed, and saved as the clearest JPG under the limit. For a transparent PNG signature to place on documents, use the Signature Maker or Sign PDF tools.

Check the official instructions for the exact size, as each form can differ.

${LOCAL}`,
    faq: [
      { q: 'My signature looks grey. How do I fix it?', a: 'Photograph it in bright, even light on white paper. A thicker dark pen also helps.' },
      { q: 'Can I make it exactly 10 KB?', a: 'Set the target to 10 KB. The result will be at most 10 KB.' },
    ],
  }),
];

export const sizeTools: ToolDef[] = [...KB_SIZES.map(kbTool), ...PLATFORMS.map(platTool), ...PIXELS.map(pxTool), ...FORMS];
