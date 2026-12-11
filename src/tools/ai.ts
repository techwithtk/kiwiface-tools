import type { ToolDef } from './types';

const LOCAL = 'The AI model runs inside your browser, using your graphics card through WebGPU when available. The first time, the model file downloads from Hugging Face and is stored in your browser, so later runs start fast and even work offline. Your pictures and prompts never leave your device: there is no account, no credit system and no watermark.';
const PRIVATE = { q: 'Are my images uploaded?', a: 'No. The model runs on your device. Only the model file is downloaded once from Hugging Face; your images stay with you.' };

export const aiTools: ToolDef[] = [
  {
    slug: 'ai-image-generator',
    title: 'AI Image Generator (Text to Image)',
    category: 'ai',
    engine: 'ai-image',
    params: { task: 'txt2img', placeholder: 'A cozy cabin in a snowy pine forest at dusk, warm lights in the windows, watercolor' },
    summary: 'Create pictures from a text prompt with an open AI model that runs in your browser. Free, unlimited, private.',
    keywords: ['ai image generator', 'text to image', 'stable diffusion', 'sd turbo', 'ai art', 'image generator', 'free'],
    body: `Describe a picture and this generator draws it with SD-Turbo, a fast open-weights model from Stability AI distilled from Stable Diffusion 2.1. It makes a 512×512 image in a single step, which takes a few seconds on a modern laptop with a graphics card.

Good prompts name the subject, the setting and the style, for example "a red fox in a snowy forest at sunrise, soft light, photo" or "a lighthouse on a cliff, oil painting". Make up to four pictures at once. Each uses a seed: keep the seed to repeat a result, or press New seed for fresh variations.

The first run downloads about 2.6 GB of model files, so use a fast connection; after that it is cached in your browser. You need Chrome or Edge with WebGPU on a computer with a graphics card. Phones and older machines are not powerful enough yet.

Powered by Stability AI. SD-Turbo is licensed under the Stability AI Community License, which allows free personal use and commercial use for individuals and organisations with under US $1 million in annual revenue.

${LOCAL}`,
    faq: [
      { q: 'Is it really unlimited?', a: 'Yes. It runs on your own computer, so there are no credits or daily limits.' },
      { q: 'Why does it need such a big download?', a: 'The model weights are about 2.6 GB. They download once and are reused from your browser storage.' },
      { q: 'Why does it say my browser is not supported?', a: 'The model needs WebGPU with 16-bit support. Use the latest Chrome or Edge on a laptop or desktop.' },
      PRIVATE,
    ],
  },
  {
    slug: 'remove-background',
    title: 'Remove Background from Image (AI)',
    category: 'ai',
    engine: 'ai-image',
    params: { task: 'remove-bg', action: 'Remove background' },
    accepts: ['image/'],
    summary: 'Remove the background from photos automatically with AI. Get a transparent PNG. Free, private, no upload.',
    keywords: ['remove background', 'background remover', 'transparent background', 'cut out', 'remove bg', 'png'],
    body: `Product photos, profile pictures, stickers and design mock-ups often need the subject cut out from its background. This tool does it automatically with an open AI segmentation model and gives you a PNG with a transparent background.

Drop a photo and press Remove background. The model finds the main subject, whether a person, a pet or an object, and makes everything else transparent, keeping soft edges like hair. The result is shown on a checkerboard so you can see what is transparent.

The model is ORMBG, released under the Apache 2.0 licence, so the results are yours to use for any purpose. Clear subjects against contrasting backgrounds give the cleanest cut.

${LOCAL}`,
    faq: [
      { q: 'What image formats work?', a: 'JPG, PNG, WebP and any image your browser can open. The result is always a transparent PNG.' },
      { q: 'How big is the download?', a: 'About 90 MB the first time, then it is cached.' },
      PRIVATE,
    ],
  },
  {
    slug: 'ai-image-upscaler',
    title: 'AI Image Upscaler (2× and 4×)',
    category: 'ai',
    engine: 'ai-image',
    params: { task: 'upscale', action: 'Upscale' },
    accepts: ['image/'],
    summary: 'Enlarge small images 2× or 4× with an AI super-resolution model. Sharper than normal resizing. No upload.',
    keywords: ['image upscaler', 'upscale image', 'ai upscale', 'enlarge image', 'super resolution', 'increase resolution'],
    body: `Normal resizing makes small images blurry because it can only stretch existing pixels. An AI upscaler predicts plausible detail, so edges, text and textures stay crisper when you enlarge a picture.

Drop an image, choose 2× or 4× and press Upscale. 4× runs the model twice. It uses Swin2SR, an Apache 2.0 licensed super-resolution model. To keep processing quick and within memory, images are first scaled to at most 800 pixels on the longest side, which suits icons, old photos, screenshots and web images.

Upscaling takes a few seconds with a graphics card and longer on the processor alone. The result is saved as a lossless PNG.

${LOCAL}`,
    faq: [
      { q: 'Can it recover a totally blurry photo?', a: 'No AI can invent the true detail. It works best on small but clean images.' },
      { q: 'What is the biggest output?', a: 'Up to 1600 px with 2× or 3200 px with 4× on the longest side.' },
      PRIVATE,
    ],
  },
  {
    slug: 'depth-map-generator',
    title: 'Depth Map Generator (AI)',
    category: 'ai',
    engine: 'ai-image',
    params: { task: 'depth', action: 'Make depth map' },
    accepts: ['image/'],
    summary: 'Create a depth map from any photo with AI. Use it for 3D effects, parallax, blur and editing. Private.',
    keywords: ['depth map', 'depth estimation', 'ai depth', '3d photo', 'parallax', 'z depth'],
    body: `A depth map is a greyscale image where bright areas are near the camera and dark areas are far away. Designers use depth maps for 3D photo and parallax effects, fake depth-of-field blur, relighting and as input for other AI tools.

Drop a photo and press Make depth map. The tool runs Depth Anything V2 Small, an Apache 2.0 licensed model that estimates depth from a single ordinary photo. The map is returned at the same size as your image as a PNG.

Scenes with a clear foreground and background, such as portraits, streets and rooms, give the most striking results.

${LOCAL}`,
    faq: [
      { q: 'Which way round is the depth?', a: 'White is closest to the camera and black is farthest away.' },
      { q: 'How big is the model?', a: 'About 50 MB, downloaded once and then cached.' },
      PRIVATE,
    ],
  },
];
