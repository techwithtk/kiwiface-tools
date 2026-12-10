import { img, LOCAL } from './helpers';
import type { ToolDef } from '../types';
import type { FilterName } from '../../engines/image/plan';

function filterTool(slug: string, title: string, filter: FilterName, amount: number, summary: string, keywords: string[], body: string, faq: { q: string; a: string }[]): ToolDef {
  return img({
    slug, title, summary, keywords: [...keywords, 'image', 'photo', 'filter'],
    params: { output: 'keep', controls: ['filter', 'format'], filter, defaultAmount: amount, action: 'Apply', suffix: `-${filter}`, quality: 92 },
    body: `${body}\n\n${LOCAL}`,
    faq,
  });
}

export const editTools: ToolDef[] = [
  img({
    slug: 'image-compressor',
    title: 'Image Compressor',
    params: { output: 'keep', controls: ['quality', 'format', 'resize'], quality: 75, action: 'Compress', suffix: '-compressed' },
    summary: 'Compress JPG, PNG and WebP images to shrink file size. Batch, private, no upload, no limits.',
    keywords: ['compress', 'compressor', 'reduce size', 'shrink', 'optimize', 'jpg', 'png', 'webp'],
    body: `Large photos slow down websites, bounce off email size limits and get rejected by upload forms. This compressor shrinks images by re-encoding them at a quality level you choose, and it can also scale them down, which is often the biggest saving of all.

For photos, keep the format as JPG or switch to WebP and set quality around 70 to 80 percent. Most people cannot see the difference, while the file often shrinks by half or more. A phone photo resized to 2000 pixels wide usually drops from 4 MB to a few hundred KB.

PNG is lossless, so the quality slider does not affect it. To make a PNG smaller, choose WebP or JPG under Save as, or reduce its dimensions. Each result shows the size before and after so you can compare. Add many images at once and download them all together.

${LOCAL}`,
    faq: [
      { q: 'How much can I compress an image?', a: 'Photos usually shrink 50 to 80 percent at 70 to 80 percent quality, more if you also reduce the width.' },
      { q: 'Why did my PNG barely get smaller?', a: 'PNG is lossless, so quality settings do not apply. Save it as WebP or JPG, or reduce its size, to make it much smaller.' },
      { q: 'Is there a file size or count limit?', a: 'No fixed limit. Very large files depend on your device memory, since everything runs in your browser.' },
    ],
  }),
  img({
    slug: 'image-resizer',
    title: 'Image Resizer',
    params: { output: 'keep', controls: ['resize', 'quality', 'format'], quality: 90, action: 'Resize', suffix: '-resized' },
    summary: 'Resize images to exact pixels or a percentage. Keep aspect ratio, batch resize, no upload.',
    keywords: ['resize', 'resizer', 'scale', 'dimensions', 'pixels', 'width', 'height'],
    body: `Social networks, marketplaces, job portals and government forms often ask for images of a specific size, such as 1080×1080 for Instagram or 600×600 for a passport photo upload. This resizer changes the pixel dimensions of one image or a whole batch in a few seconds.

Type a width, a height, or both. With Keep aspect ratio switched on, the image is scaled to fit inside the box you give without stretching. Turn it off to force exact dimensions. You can also scale by percentage, for example 50 to halve both sides.

Downscaling uses high-quality smoothing, so text and edges stay clean. Upscaling is possible, but it cannot invent detail that was never there, so expect a softer image. Resizing is also the most effective way to cut file size: halving the width removes about three quarters of the pixels.

${LOCAL}`,
    faq: [
      { q: 'How do I resize without stretching the image?', a: 'Keep the "Keep aspect ratio" box ticked. The image is scaled to fit inside the width and height you enter.' },
      { q: 'Can I resize many images to the same size?', a: 'Yes. Add all the images, set the size once and click Resize.' },
    ],
  }),
  img({
    slug: 'image-cropper',
    title: 'Image Cropper',
    params: { output: 'keep', controls: ['crop', 'format', 'quality'], quality: 92, action: 'Crop', suffix: '-cropped' },
    summary: 'Crop an image to an exact area in pixels. Fast, private, no upload.',
    keywords: ['crop', 'cropper', 'cut', 'trim', 'image area'],
    body: `Cropping removes the parts of a picture you do not need, such as the edges of a screenshot, a cluttered background or the empty space around a product. This cropper lets you set the area precisely in pixels, which is ideal when a form or template needs an exact size.

Open an image and the crop box starts as the full picture. Enter Left and Top to set where the crop begins, then Width and Height to set its size. Values that would run past the edge are clipped automatically, so you always get a valid image. The original file size and dimensions are shown under the preview to help you plan the numbers.

Choose a different output format if you need one, for example JPG for a smaller photo or PNG to keep transparency. Cropping never resamples the pixels you keep, so the remaining area stays as sharp as the original.

${LOCAL}`,
    faq: [
      { q: 'How do I crop to an exact size?', a: 'Enter the Width and Height you need in pixels, then move the area with Left and Top.' },
      { q: 'Does cropping reduce quality?', a: 'No. The pixels inside the crop area are kept exactly. Saving as JPG adds normal JPG compression.' },
    ],
  }),
  img({
    slug: 'rotate-image',
    title: 'Rotate Image',
    params: { output: 'keep', controls: ['rotate', 'format'], quality: 92, rotate: 90, action: 'Rotate', suffix: '-rotated' },
    summary: 'Rotate images 90, 180 or 270 degrees. Fix sideways photos in bulk, without uploading them.',
    keywords: ['rotate', 'turn', 'sideways', '90 degrees', 'orientation'],
    body: `Phone photos and scanned documents sometimes open sideways or upside down, especially after passing through email or an older app that ignores the orientation flag. This tool rotates images in exact quarter turns: 90 degrees clockwise, 180 degrees, or 270 degrees (the same as 90 counter-clockwise).

Pick the angle, check the live preview, then click Rotate. You can add a whole folder of scans and rotate them all the same way at once. The width and height swap automatically for 90 and 270 degree turns, so nothing is cropped or stretched.

The rotated file is saved with the orientation built into its pixels, so it displays the right way up everywhere, including apps that ignore orientation metadata. Choose PNG to avoid any further compression, or keep the original format.

${LOCAL}`,
    faq: [
      { q: 'Why does my photo look rotated in some apps but not others?', a: 'Phones often store a rotation flag instead of rotating pixels. Some apps ignore it. Rotating here fixes the pixels so it looks right everywhere.' },
      { q: 'How do I rotate counter-clockwise?', a: 'Choose 270°, which is the same as 90° counter-clockwise.' },
    ],
  }),
  img({
    slug: 'flip-image',
    title: 'Flip Image',
    params: { output: 'keep', controls: ['flip', 'format'], quality: 92, flip: 'horizontal', action: 'Flip', suffix: '-flipped' },
    summary: 'Mirror an image horizontally or flip it vertically. Batch flip, no upload.',
    keywords: ['flip', 'mirror', 'reverse', 'horizontal', 'vertical'],
    body: `Flipping creates a mirror image. A horizontal flip swaps left and right, which is the classic fix for selfies taken with a front camera, where text on clothing or signs appears backwards. A vertical flip turns the picture upside down along its horizontal axis.

Tick Horizontal, Vertical or both, and the preview updates straight away. Ticking both is the same as rotating by 180 degrees. Add several images to flip them all the same way in one batch.

Flipping is also useful in design work: to make a product photo face into a page layout, to create symmetrical patterns, or to prepare images for iron-on transfers and t-shirt printing, which must be printed mirrored. The pixels are moved, not resampled, so no detail is lost.

${LOCAL}`,
    faq: [
      { q: 'How do I mirror a selfie?', a: 'Tick Horizontal (mirror) and click Flip. Text that looked backwards will read correctly.' },
      { q: 'Is flipping the same as rotating?', a: 'No. Flipping mirrors the image. Flipping both horizontally and vertically equals a 180° rotation.' },
    ],
  }),
  img({
    slug: 'remove-exif-data',
    title: 'EXIF Metadata Remover',
    params: { output: 'keep', controls: ['format'], quality: 95, action: 'Remove metadata', suffix: '-clean' },
    summary: 'Strip EXIF data such as GPS location, camera model and date from photos before you share them.',
    keywords: ['exif', 'metadata', 'remove', 'gps', 'location', 'privacy', 'strip'],
    body: `Photos from phones and cameras carry hidden EXIF metadata: the date and time, the camera or phone model, settings, and often the exact GPS coordinates where the picture was taken. Sharing that file can reveal your home address or daily routine without you noticing.

This tool removes all of it. It redraws each photo onto a blank canvas and saves only the pixels, so EXIF, GPS, XMP and other embedded data are left behind. The orientation is applied to the pixels first, so the clean photo still displays the right way up.

JPG photos are re-saved at 95 percent quality, which is visually identical to the original. Choose PNG under Save as if you want zero additional compression. Process a whole batch before posting photos online, sending them to buyers on marketplaces, or sharing them with people you do not know.

${LOCAL}`,
    faq: [
      { q: 'What information is in EXIF data?', a: 'Often the date and time, camera or phone model, lens settings and GPS coordinates of where the photo was taken.' },
      { q: 'Do social networks remove EXIF data?', a: 'Many large ones do, but email, chat apps, cloud links and many websites keep the original file with its metadata.' },
    ],
  }),
  filterTool('grayscale-image', 'Black and White Image Converter', 'grayscale', 100,
    'Turn color photos into black and white (grayscale) images instantly. No upload.', ['grayscale', 'black and white', 'monochrome', 'desaturate'],
    `Black and white photos remove the distraction of colour and draw attention to shape, light and texture. This tool converts any image to grayscale using the luminance of each pixel, the same method photo editors use, so skin tones and skies keep natural brightness.

The Strength slider lets you blend between the original colours and full black and white. Values around 60 to 80 percent give a muted, faded look that is popular for backgrounds and portfolio sites. Converting to grayscale also helps when printing on a black and white printer, because you see the final contrast before you print.

Add several images to apply the same look to a whole set, which keeps a gallery consistent.`,
    [
      { q: 'Is grayscale the same as black and white?', a: 'Yes, in everyday use. Grayscale keeps every shade of grey between pure black and pure white.' },
      { q: 'Can I make a partly desaturated image?', a: 'Yes. Lower the Strength slider to keep some of the original colour.' },
    ]),
  filterTool('sepia-image', 'Sepia Filter', 'sepia', 100,
    'Give photos a warm, vintage sepia tone in one click.', ['sepia', 'vintage', 'old photo', 'retro', 'warm tone'],
    `Sepia is the warm brown tint of old photographs, originally caused by a chemical toner used in darkroom printing. Today it is a quick way to give a picture a nostalgic, vintage feel for invitations, family history projects, posters and social posts.

Drop an image and the preview shows the effect immediately. At full strength the photo becomes a classic brown monochrome. Lower values give a softer warm tint while keeping some of the original colours, which works well for portraits and food photos.

Use the same strength across a series of images for a consistent look. If you want a cooler, neutral vintage style instead, try the black and white converter.`,
    [
      { q: 'What is a sepia photo?', a: 'A monochrome image with a warm brown tone, like early photographs that were treated with sepia toner.' },
      { q: 'Can I apply a lighter sepia effect?', a: 'Yes. Lower the Strength slider for a subtle warm tint.' },
    ]),
  filterTool('invert-image-colors', 'Invert Image Colors', 'invert', 100,
    'Invert the colors of an image to create a negative.', ['invert', 'negative', 'reverse colors', 'inverse'],
    `Inverting an image swaps every colour for its opposite: black becomes white, blue becomes orange, and light areas become dark. The result looks like a photographic negative.

It has practical uses as well as creative ones. You can turn a white-background diagram or screenshot into a dark version for a dark-mode slide, view scanned film negatives as positives, or make faint pencil marks and scan details easier to see. Designers use inverted images for striking posters and album art.

Partial strengths blend towards mid-grey, because halfway between a colour and its opposite is grey, so most people use the full 100 percent. Transparent areas stay transparent.`,
    [
      { q: 'Can I turn a film negative into a positive?', a: 'Yes, invert a scan of the negative. Colour negatives may also need a colour correction because of the orange film base.' },
      { q: 'Why does 50% strength look grey?', a: 'Halfway between any colour and its opposite is a mid-grey, so the image flattens out.' },
    ]),
  filterTool('blur-image', 'Blur Image', 'blur', 6,
    'Blur an entire image with an adjustable Gaussian blur.', ['blur', 'gaussian blur', 'soften', 'background'],
    `Blurring softens an image by mixing each pixel with its neighbours. A light blur smooths noise and harsh detail, while a strong blur turns a photo into a soft background for text, slides or a website hero section.

The Strength slider sets the blur radius in pixels. A few pixels gives a gentle softening, while 20 or more makes shapes melt into colour. The preview updates as you move the slider. The blur uses the browser's Gaussian filter, the same kind found in photo editors.

This tool blurs the whole picture. Blur also spreads colour into the edges of the image, which can look slightly faded at the borders on strong settings. To hide sensitive details in only one part, crop that area out or cover it before sharing.`,
    [
      { q: 'Can I blur only part of an image?', a: 'Not with this tool. It blurs the whole image. Crop or cover the area you want to hide instead.' },
      { q: 'Is blurring safe for hiding text?', a: 'Light blur can sometimes be reversed. For sensitive information, cover it with a solid box instead.' },
    ]),
  filterTool('adjust-image-brightness', 'Image Brightness Adjuster', 'brightness', 130,
    'Brighten dark photos or darken bright ones with a simple slider.', ['brightness', 'brighten', 'darken', 'exposure', 'light'],
    `Photos taken indoors or at dusk often come out too dark, and snaps in bright sun can look washed out. This tool adjusts brightness across the whole image: 100 percent is unchanged, higher values brighten and lower values darken.

Move the slider and watch the preview. For a dim photo, 120 to 150 percent usually helps a lot. Push it too far and bright areas turn pure white and lose detail, so stop when the highlights still show texture. Lower values are useful for toning down screenshots or creating a dark background behind white text.

Apply the same setting to a batch to fix a whole set of photos from the same event in one step. For punchier images, combine this with the contrast tool.`,
    [
      { q: 'What brightness value should I use?', a: 'Start around 120 to 150% for dark photos. Stop before bright areas turn pure white.' },
      { q: 'What is the difference between brightness and contrast?', a: 'Brightness lightens or darkens everything equally. Contrast pushes light and dark tones further apart.' },
    ]),
  filterTool('adjust-image-contrast', 'Image Contrast Adjuster', 'contrast', 130,
    'Increase or reduce image contrast to make photos pop or look softer.', ['contrast', 'punch', 'dull photo', 'enhance'],
    `Contrast is the difference between the light and dark parts of an image. Hazy, foggy or flat photos usually lack contrast, while very contrasty images can lose detail in the shadows and highlights. This tool lets you adjust it with one slider.

Values above 100 percent make darks darker and lights lighter, which adds punch and makes scanned documents and whiteboard photos far easier to read. Values below 100 percent soften the image for a muted, matte look that is common in lifestyle photography.

The preview updates live as you drag. For document scans, try 150 percent or more to turn grey paper white and faint text black. Apply the same setting to a batch for consistent results.`,
    [
      { q: 'How do I make a scanned document easier to read?', a: 'Raise contrast to 150% or higher. Grey paper gets whiter and text gets darker.' },
      { q: 'What does low contrast do?', a: 'It brings dark and light tones closer together for a softer, faded look.' },
    ]),
  filterTool('adjust-image-saturation', 'Image Saturation Adjuster', 'saturate', 150,
    'Boost or reduce color saturation to make photos vivid or muted.', ['saturation', 'vibrance', 'vivid colors', 'muted', 'color boost'],
    `Saturation controls how intense the colours in an image are. Raising it makes skies bluer, food richer and products more eye-catching, while lowering it gives a calm, muted look. At 0 percent the image becomes black and white.

Use the slider to find the balance you want. A boost to 120 to 150 percent is usually enough to bring dull photos to life; much higher and skin tones start to look orange and unnatural. Product sellers often use a small boost so items look as vibrant online as they do in person.

The preview shows the result immediately, and you can apply the same setting to a whole batch of images.`,
    [
      { q: 'How much should I increase saturation?', a: 'Usually 120 to 150%. Higher values can make skin tones look unnatural.' },
      { q: 'Is 0% saturation black and white?', a: 'Yes. Removing all saturation leaves only brightness, which is grayscale.' },
    ]),
  img({
    slug: 'favicon-generator',
    title: 'Favicon Generator',
    engine: 'favicon',
    params: {},
    summary: 'Create favicon.ico, Apple touch and Android icons from one logo, plus the HTML tags to add.',
    keywords: ['favicon', 'ico', 'icon', 'apple touch icon', 'website icon', 'generator'],
    body: `A favicon is the small icon browsers show in tabs, bookmarks and history, and phones use larger versions when someone adds your site to their home screen. Every site needs a few different sizes, and this generator makes all of them from one image.

Drop a square logo, ideally 512×512 pixels or larger, or an SVG. You get favicon.ico containing 16, 32 and 48 pixel icons for browsers, a 32 pixel PNG, a 180 pixel apple-touch-icon.png for iPhones and iPads, and 192 and 512 pixel PNGs for Android and web app manifests. Non-square images are centred on a transparent square.

Upload the files to the root of your site and paste the HTML snippet into your page's head section. Simple, bold shapes work best at 16 pixels, so consider a simplified mark rather than a full wordmark.

${LOCAL}`,
    faq: [
      { q: 'What size should a favicon be?', a: 'Start from a 512×512 image. Browsers use 16 to 48 pixels, Apple uses 180, and Android uses 192 and 512.' },
      { q: 'Where do I put favicon.ico?', a: 'In the root folder of your website, so it is available at yoursite.com/favicon.ico, then add the link tags shown.' },
    ],
  }),
  img({
    slug: 'image-to-base64',
    title: 'Image to Base64 Converter',
    engine: 'image-base64',
    params: { mode: 'encode' },
    summary: 'Convert an image to a Base64 data URL, with ready-to-paste HTML and CSS.',
    keywords: ['image', 'base64', 'data url', 'data uri', 'embed', 'inline image'],
    body: `A data URL packs an entire image into a text string, so you can put it straight into HTML, CSS, JSON or an email template without hosting a separate file. This tool reads any image and gives you its Base64 data URL, plus ready-made img tag and CSS background snippets.

Inline images save an HTTP request, which helps with tiny icons, email signatures and single-file HTML documents. The trade-off is size: Base64 text is about a third larger than the original file, and inline images cannot be cached separately. Keep it for small images, ideally under 10 KB.

The output keeps the original format and quality, because the bytes are encoded exactly as they are, not re-compressed. The input and output sizes are shown so you can judge whether inlining is worth it.

${LOCAL}`,
    faq: [
      { q: 'When should I use Base64 images?', a: 'For small icons, email templates and single-file pages. Large images are better served as normal files.' },
      { q: 'Why is the Base64 text bigger than the image?', a: 'Base64 uses 4 characters for every 3 bytes, adding about 33%.' },
    ],
  }),
  img({
    slug: 'base64-to-image',
    title: 'Base64 to Image Converter',
    engine: 'image-base64',
    params: { mode: 'decode' },
    accepts: undefined,
    summary: 'Paste a Base64 string or data URL to preview and download the image.',
    keywords: ['base64', 'image', 'decode', 'data url', 'data uri', 'preview'],
    body: `APIs, databases and HTML source often contain images as long Base64 strings or data URLs starting with data:image. Paste one here to see the picture and download it as a normal file.

The tool accepts full data URLs as well as bare Base64 with no prefix. When there is no prefix, it detects the image type from the first bytes of the data, recognising PNG, JPG, GIF, WebP, BMP, AVIF and SVG, and names the download with the right extension. URL-safe Base64 and strings broken across several lines work too.

If the text is not valid Base64, or decodes to something that is not an image, you get a clear message instead of a broken picture. It is a quick way to check what an API returned or to recover an image embedded in a stylesheet.

${LOCAL}`,
    faq: [
      { q: 'Do I need the data:image prefix?', a: 'No. Bare Base64 works too. The image type is detected from the data.' },
      { q: 'Which image types are supported?', a: 'PNG, JPG, GIF, WebP, BMP, AVIF and SVG.' },
    ],
  }),
];
