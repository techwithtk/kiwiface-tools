import type { FaqItem, ToolDef } from './types';

// Creator tools: memes, thumbnails, Reels/Shorts, text and captions on video, GIFs, hashtags.
const LOCAL = 'Everything is made by your own browser on your own device. Your pictures and videos are never uploaded, there is no account, no watermark, no daily limit and no paid "pro" version. The result is yours to post anywhere, including on monetised channels.';
const VIDEO_LOCAL = 'The video is decoded, drawn and encoded again by your browser with its built-in hardware video encoder, so nothing is uploaded and there is no watermark, no sign-up and no length limit beyond what your device can handle. The result is a standard MP4 (H.264 and AAC) that Instagram, TikTok, YouTube, WhatsApp and iPhones all accept.';
const TAG_LOCAL = 'Hashtags are picked on your device from your own words and from lists of popular tags for each topic, so your caption is never sent anywhere. There is no sign-up, no limit and nothing to pay.';
const IMG = ['image/'];
const VID = ['video/', '.mp4', '.mov', '.webm', '.mkv', '.m4v'];
const NO_MARK: FaqItem = { q: 'Is there a watermark?', a: 'No. Nothing is added to your image or video, and it is free without an account.' };
const PRIVATE: FaqItem = { q: 'Is my file uploaded?', a: 'No. It is processed by your browser on your device. Nothing is sent to KiwiFace or anyone else.' };
const BROWSER: FaqItem = { q: 'Which browsers work?', a: 'Chrome and Edge on a computer are fastest. Safari 17+ on Mac and iPhone and recent Firefox also work.' };

type Def = Omit<ToolDef, 'engine' | 'category' | 'accepts' | 'faq'> & { faq: FaqItem[] };
const pic = (t: Def): ToolDef => ({ ...t, category: 'creator', engine: 'creator', accepts: IMG, body: `${t.body}\n\n${LOCAL}`, faq: [...t.faq, NO_MARK, PRIVATE] });
const vid = (t: Def): ToolDef => ({ ...t, category: 'creator', engine: 'creator', accepts: VID, body: `${t.body}\n\n${VIDEO_LOCAL}`, faq: [...t.faq, NO_MARK, BROWSER] });
const tags = (t: Def): ToolDef => ({ ...t, category: 'creator', engine: 'creator', body: `${t.body}\n\n${TAG_LOCAL}`, faq: [...t.faq, { q: 'Do hashtags still help?', a: 'Yes, mainly so the platform understands what the post is about. A few specific, relevant tags work better than 30 generic ones.' }] });

export const creatorTools: ToolDef[] = [
  // ---------- memes ----------
  pic({
    slug: 'meme-generator',
    title: 'Meme Generator',
    params: { op: 'meme', style: 'classic' },
    summary: 'Make a meme from any picture with classic top and bottom text. Free meme maker, no watermark, no sign-up, no upload.',
    keywords: ['meme generator', 'meme maker', 'make a meme', 'impact font meme', 'top text bottom text', 'funny picture maker'],
    body: `Drop any picture or screenshot, type the top and bottom lines, and your meme is ready. The text uses a bold condensed font with a thick black outline, the classic meme look, and automatically shrinks to fit however much you write.

Change the text colour, make it bigger or smaller, or switch to the modern style with a caption above the picture or a demotivational poster frame. No picture handy? Start from a plain white or black background. Download as JPG for chats or PNG for the sharpest result.`,
    faq: [
      { q: 'Can I use my own picture?', a: 'Yes. Any photo, screenshot or drawing works. Use your own pictures or ones you have the right to share.' },
      { q: 'Why is the text so bold?', a: 'Memes traditionally use a heavy condensed font with an outline so the words stay readable on any background. KiwiFace uses Anton, a free open font in that style.' },
    ],
  }),
  pic({
    slug: 'caption-meme-maker',
    title: 'Caption Meme Maker (Text Above Picture)',
    params: { op: 'meme', style: 'modern' },
    summary: 'Make modern memes with a white caption bar above the picture, the style used on Twitter, Reddit and Instagram. Free, no watermark.',
    keywords: ['caption meme', 'modern meme', 'text above image', 'twitter meme', 'reddit meme', 'add caption to picture'],
    body: `The modern meme format puts a plain caption above the picture in a white bar, like a post on X or Reddit, instead of shouting in capital letters over the photo. This maker does exactly that: drop a picture, type the caption, and the bar grows to fit as many lines as you need.

It is perfect for reaction images, "me when…" jokes and relatable posts. The caption uses a clean sans-serif font and the picture keeps its full size underneath. Download as JPG or PNG and post it straight away.`,
    faq: [
      { q: 'Can I write more than one line?', a: 'Yes. Long captions wrap automatically and the white bar gets taller to fit.' },
      { q: 'Can I switch to classic top and bottom text?', a: 'Yes. Change the meme style in the menu at any time; your picture stays loaded.' },
    ],
  }),
  pic({
    slug: 'demotivational-poster-maker',
    title: 'Demotivational Poster Maker',
    params: { op: 'meme', style: 'demotivational' },
    summary: 'Turn any photo into a classic demotivational poster with a black frame, big serif title and a witty line underneath. Free.',
    keywords: ['demotivational poster', 'motivational poster maker', 'poster meme', 'black frame poster', 'funny poster'],
    body: `Demotivational posters parody the inspirational office posters of the 1990s: a dramatic photo in a thin white frame on black, a big serif word underneath, and a dry, funny line below it. Drop a photo, type the title and the line, and the poster is laid out for you.

The title is set in capitals in a classic serif typeface and scales to fit. Use it for jokes about work, school, gaming or friends, or make a real motivational poster with the same layout.`,
    faq: [
      { q: 'What size is the poster?', a: 'It keeps your photo at up to 1600 pixels wide and adds the black frame and text area around it.' },
      { q: 'Can I make a serious motivational poster?', a: 'Yes. The layout is the same; just write an inspiring title and line.' },
    ],
  }),

  // ---------- thumbnails and post images ----------
  pic({
    slug: 'youtube-thumbnail-maker',
    title: 'YouTube Thumbnail Maker',
    params: { op: 'thumbnail', size: 'yt' },
    summary: 'Make click-worthy YouTube thumbnails at 1280×720: big outlined text, AI cut-out of your face, stickers. Free, no watermark.',
    keywords: ['youtube thumbnail maker', 'thumbnail maker', 'youtube thumbnail', 'thumbnail creator', 'free thumbnail maker', '1280x720'],
    body: `Thumbnails decide whether people click. This maker builds the look that works on YouTube: a bold background, huge outlined headline text in two colours, and your face or product cut out by AI with a white outline so it pops off the background.

Drop a background picture or pick a gradient, type two or three short words per line, then drop a photo of yourself. The AI removes the background around you and places you on the side you choose, and the text moves to the other side automatically. Add a 😱 or 🔥 sticker, darken the background so text stands out, and download a 1280×720 JPG that is well under YouTube's 2 MB limit.`,
    faq: [
      { q: 'What size does YouTube want?', a: '1280×720 pixels (16:9), under 2 MB, as JPG or PNG. That is exactly what this tool makes.' },
      { q: 'How does the face cut-out work?', a: 'A background-removal AI model runs in your browser. It downloads once (about 45 MB) and then works offline.' },
    ],
  }),
  pic({
    slug: 'shorts-cover-maker',
    title: 'Shorts, Reels and TikTok Cover Maker',
    params: { op: 'thumbnail', size: 'short' },
    summary: 'Design vertical 1080×1920 covers for YouTube Shorts, Instagram Reels and TikTok with bold text and an AI cut-out. Free.',
    keywords: ['reels cover maker', 'tiktok cover', 'shorts thumbnail', 'vertical thumbnail', 'reel cover', '1080x1920'],
    body: `A matching cover for every Reel and TikTok makes your profile grid look planned and tells visitors what each video is about. This maker lays out a vertical 1080×1920 cover with a large headline at the top and your face or product, cut out by AI, at the bottom.

Keep the important words near the middle: Instagram crops Reels covers to a square in the profile grid, and TikTok shows a 3:4 area. Choose a background picture or gradient, add a sticker and download a sharp JPG to upload as the cover.`,
    faq: [
      { q: 'Will Instagram crop my cover?', a: 'In the profile grid Instagram shows the centre of the cover. Keep text in the middle third to be safe.' },
      { q: 'Can I use a frame from my video as the background?', a: 'Yes. Save a frame with the Video Thumbnail Grabber, then drop it here as the background picture.' },
    ],
  }),
  pic({
    slug: 'instagram-post-maker',
    title: 'Instagram Post Maker (1080×1080)',
    params: { op: 'thumbnail', size: 'ig' },
    summary: 'Create square 1080×1080 Instagram posts with bold headline text, gradients, stickers and AI cut-outs. Free, no watermark.',
    keywords: ['instagram post maker', 'instagram post template', 'square post', '1080x1080', 'social media post maker', 'quote post'],
    body: `Make an eye-catching square post for Instagram, Facebook or Threads in a minute. Pick a gradient or drop a photo, type a headline, and it is set in large outlined letters that stay readable on a phone screen. Every second line uses an accent colour for the punchy two-tone look.

Add your face or a product photo and the AI cuts it out for you. It works well for announcements, quotes, tips, sale posts and "new video" teasers. Switch to the 4:5 portrait size for more space in the feed.`,
    faq: [
      { q: 'Square or portrait?', a: 'Portrait 1080×1350 takes more space in the feed and usually gets more attention. Pick it from the size menu.' },
      { q: 'Can I make a carousel?', a: 'Make each slide here one by one with the same colours, then upload them together as a carousel.' },
    ],
  }),
  pic({
    slug: 'instagram-portrait-post-maker',
    title: 'Instagram Portrait Post Maker (1080×1350)',
    params: { op: 'thumbnail', size: 'ig45' },
    summary: 'Make 4:5 portrait Instagram posts at 1080×1350, the size that fills the most of the feed. Bold text, AI cut-out, free.',
    keywords: ['instagram portrait size', '1080x1350', '4:5 post', 'instagram feed post', 'portrait post maker'],
    body: `The 4:5 portrait format (1080×1350 pixels) is the tallest shape Instagram allows in the feed, so your post covers more of the screen than a square one. This maker starts at exactly that size.

Type a headline, choose a background, and optionally drop a photo of yourself or your product for an AI cut-out with a white outline. Text automatically moves away from the cut-out and scales to fill the free space. Download as JPG and post it, or use it as the first slide of a carousel.`,
    faq: [
      { q: 'Why 1080×1350?', a: 'It is the largest portrait size Instagram shows in the feed without cropping.' },
      { q: 'Can I change to a different size later?', a: 'Yes. Pick another size and the layout adapts while keeping your text and pictures.' },
    ],
  }),
  pic({
    slug: 'pinterest-pin-maker',
    title: 'Pinterest Pin Maker (1000×1500)',
    params: { op: 'thumbnail', size: 'pin' },
    summary: 'Design tall 2:3 Pinterest pins at 1000×1500 with large readable titles, photos and stickers. Free pin maker, no sign-up.',
    keywords: ['pinterest pin maker', 'pin design', '1000x1500', 'pinterest graphic', 'blog pin'],
    body: `Pinterest recommends a 2:3 ratio, 1000×1500 pixels, for pins. Tall pins with a clear title on top perform best because people scan the feed for words like "10 easy dinners" or "how to start a garden". This maker sets your title in big bold letters and fits it to the space.

Use a photo from your blog post as the background and darken it slightly so the title is easy to read, or pick a bright gradient. Download the JPG and upload it to Pinterest with a link back to your site.`,
    faq: [
      { q: 'What text works best on pins?', a: 'Short, specific titles with a number or a promise, such as "7 Cheap Weekend Trips". Keep it under about eight words.' },
      { q: 'Can I add my logo?', a: 'Not as a separate layer yet. You can type your site name as the last line of the headline.' },
    ],
  }),
  pic({
    slug: 'twitter-post-image-maker',
    title: 'X (Twitter) Post Image Maker',
    params: { op: 'thumbnail', size: 'x' },
    summary: 'Make 1600×900 images for X (Twitter) posts and threads with bold headlines, gradients and AI cut-outs. Free, private.',
    keywords: ['twitter image size', 'x post image', '1600x900', 'twitter graphic', 'thread image'],
    body: `Posts with an image stand out in a busy X (Twitter) timeline. The 16:9 size, 1600×900 pixels, displays without cropping on phones and computers. This maker gives you that canvas with a bold, outlined headline that is easy to read at a glance.

Use it for announcements, hot takes, the first post of a thread, or a "new video" teaser. Add a gradient or your own background photo, drop your face for an AI cut-out, add a sticker, and download a sharp JPG.`,
    faq: [
      { q: 'Will X crop the image?', a: 'A single 16:9 image is shown in full on most screens. Several images in one post are cropped to fit the grid.' },
      { q: 'Does it work for LinkedIn too?', a: 'Yes, but LinkedIn link images use 1200×627; pick that size from the menu.' },
    ],
  }),
  pic({
    slug: 'linkedin-post-image-maker',
    title: 'LinkedIn Post Image Maker',
    params: { op: 'thumbnail', size: 'li' },
    summary: 'Create 1200×627 LinkedIn post images with clear headlines and your photo cut out by AI. Free, no watermark, no upload.',
    keywords: ['linkedin post image', 'linkedin image size', '1200x627', 'linkedin graphic', 'professional post image'],
    body: `A clean image with a strong headline makes a LinkedIn post stop the scroll. This maker uses the 1200×627 size that LinkedIn shows in full, and sets your headline large enough to read on a phone.

Add a professional photo of yourself and the AI removes the background and places you beside the text with a subtle outline, the look used by many creators on LinkedIn. Choose calmer colours such as navy, white or dark grey for a professional feel, or bright gradients to stand out.`,
    faq: [
      { q: 'Should I put my face on post images?', a: 'Many creators do, because people recognise faces in the feed. It is optional.' },
      { q: 'Can I use it for a LinkedIn banner?', a: 'The banner size is different (1584×396). This tool covers post images.' },
    ],
  }),
  pic({
    slug: 'facebook-post-image-maker',
    title: 'Facebook Post and Link Image Maker',
    params: { op: 'thumbnail', size: 'fb' },
    summary: 'Make 1200×630 images for Facebook posts, link previews and Open Graph cards. Bold text, gradients, AI cut-out. Free.',
    keywords: ['facebook post image', 'og image maker', '1200x630', 'link preview image', 'open graph image', 'facebook graphic'],
    body: `1200×630 pixels is the standard size for Facebook link previews and for Open Graph images that appear when a link is shared on WhatsApp, Slack, Discord and many other apps. This maker lays out a headline on that exact canvas.

Use it for blog posts, event announcements, sales and shared links. Choose a gradient or photo background, type a short headline, optionally add a photo cut out by AI, and download the JPG. Upload it to your post or set it as the og:image of your page.`,
    faq: [
      { q: 'What is an Open Graph image?', a: 'The picture shown when a link is shared. Websites set it with an og:image tag; 1200×630 is the usual size.' },
      { q: 'Does text in the image hurt reach?', a: 'Facebook no longer limits text in images for normal posts. Keep it short so it reads well small.' },
    ],
  }),
  pic({
    slug: 'twitch-offline-banner-maker',
    title: 'Twitch Offline Banner Maker',
    params: { op: 'thumbnail', size: 'tw' },
    summary: 'Design a 1920×1080 Twitch offline screen with your schedule or message in bold text and your face cut out by AI. Free.',
    keywords: ['twitch offline banner', 'offline screen', 'stream offline image', 'twitch banner maker', '1920x1080'],
    body: `When you are not live, Twitch shows your offline banner in the player. Use it to tell visitors when you stream next, where else to follow you, or simply that you will be back soon. This maker uses the full 1920×1080 size.

Type your message, for example "BACK MONDAY 8PM" on one line and "FOLLOW TO GET NOTIFIED" on the next, pick a background, and drop a photo of yourself or your mascot for an AI cut-out. Download the PNG or JPG and upload it in your Twitch channel settings.`,
    faq: [
      { q: 'Where do I upload it on Twitch?', a: 'Creator Dashboard → Settings → Stream → Video Player Banner.' },
      { q: 'Can I use it on YouTube too?', a: 'Yes, 1920×1080 also works as a stream "starting soon" screen in OBS.' },
    ],
  }),

  // ---------- reels and shorts ----------
  vid({
    slug: 'video-to-reels-converter',
    title: 'Convert Video to Reels Size (9:16)',
    params: { op: 'reels', ratio: '9:16', fit: 'blur' },
    summary: 'Turn landscape videos into vertical 9:16 Reels, Shorts and TikToks with a blurred background, no cropping. Free, no watermark.',
    keywords: ['video to reels', 'convert video to 9:16', 'landscape to portrait video', 'vertical video converter', 'reels size', 'instagram reels resize'],
    body: `Most videos are filmed sideways, but Reels, Shorts and TikTok are vertical. Uploading a landscape clip leaves big black bars or crops off the sides. This tool fits the whole video into a 1080×1920 vertical frame and fills the empty space with a soft, blurred copy of the same video, the look used by most news and podcast clip pages.

Prefer a full-screen picture? Choose zoom and crop instead, or a plain colour background. A preview shows exactly how the frame will look before you render. Sound is kept as it is.`,
    faq: [
      { q: 'Will my video be cropped?', a: 'Not with the blurred background option: the whole picture stays visible. The crop option zooms in to fill the screen instead.' },
      { q: 'What resolution is the result?', a: '1080×1920 (Full HD vertical), or 720×1280 if you choose the smaller file.' },
    ],
  }),
  vid({
    slug: 'youtube-shorts-converter',
    title: 'YouTube Shorts Converter',
    params: { op: 'reels', ratio: '9:16', fit: 'blur' },
    summary: 'Convert any clip into a vertical 9:16 YouTube Short with a blurred background or crop. MP4, 1080p, no watermark, free.',
    keywords: ['youtube shorts converter', 'shorts maker', 'make youtube shorts', 'vertical video for shorts', '9:16 converter'],
    body: `YouTube Shorts must be vertical or square and up to three minutes long. Turning a part of a landscape video into a Short normally means opening an editor. Here you drop the clip, see a preview, and get a 1080×1920 MP4 ready to upload.

Use the blurred background to keep the whole picture, or zoom and crop when the action is in the middle of the frame. If your clip is longer, cut the best part first with the Trim Video tool, then add bold captions with the Auto Caption Generator.`,
    faq: [
      { q: 'How long can a Short be?', a: 'Up to three minutes. Longer vertical videos are posted as normal videos.' },
      { q: 'Does YouTube accept the file?', a: 'Yes. It is an H.264 MP4 at 1080×1920, the format YouTube recommends.' },
    ],
  }),
  vid({
    slug: 'tiktok-video-resizer',
    title: 'TikTok Video Resizer',
    params: { op: 'reels', ratio: '9:16', fit: 'cover' },
    summary: 'Resize any video to TikTok size, 1080×1920 vertical, by cropping to fill the screen or adding a blurred background. Free.',
    keywords: ['tiktok video size', 'resize video for tiktok', 'tiktok resizer', '1080x1920', 'tiktok format'],
    body: `TikTok shows videos full screen at 9:16. A video in any other shape gets black bars that make it look like a re-upload. This resizer makes a proper 1080×1920 TikTok video from any clip.

It starts with zoom and crop, which fills the whole screen and suits clips where the subject is in the centre. Switch to the blurred background to keep the full width of the picture, for example screen recordings, gameplay or two people talking side by side. Preview a frame, then render and upload.`,
    faq: [
      { q: 'Crop or blur: which is better?', a: 'Crop looks more native on TikTok. Blur is better when important things are at the left or right edges.' },
      { q: 'Can I add captions too?', a: 'Yes. Run the result through the Auto Caption Generator for word-by-word captions.' },
    ],
  }),
  vid({
    slug: 'instagram-video-resizer',
    title: 'Instagram Video Resizer (4:5, 1:1, 9:16)',
    params: { op: 'reels', ratio: '4:5', fit: 'blur' },
    summary: 'Resize videos for Instagram feed (4:5), square posts (1:1) or Reels (9:16) without cropping. Free, no watermark, no upload.',
    keywords: ['instagram video size', 'resize video for instagram', '4:5 video', 'instagram feed video', 'instagram video converter'],
    body: `Instagram crops videos that do not match its shapes. For the feed, 4:5 portrait fills the most space; square 1:1 suits a tidy grid; and 9:16 is the size for Reels and Stories. Pick the shape, and this tool fits your video into it.

The default blurred background keeps the whole picture visible, so nothing important is cut off. Or choose to zoom and crop, or put the video on a plain colour. Render a 1080-pixel-wide MP4 and post it straight from your phone or computer.`,
    faq: [
      { q: 'Which shape should I use for the feed?', a: '4:5 (1080×1350) takes up the most screen in the feed. Reels should be 9:16.' },
      { q: 'Does the sound stay?', a: 'Yes. Audio is copied, or converted to AAC if the original uses another format.' },
    ],
  }),
  vid({
    slug: 'square-video-maker',
    title: 'Square Video Maker (1:1)',
    params: { op: 'reels', ratio: '1:1', fit: 'blur' },
    summary: 'Make any video square (1:1) with a blurred background, plain colour or crop, for Instagram, Facebook and LinkedIn. Free.',
    keywords: ['square video', 'make video square', '1:1 video', 'instagram square video', 'video to square'],
    body: `Square videos look good on every screen and in every feed: Instagram, Facebook, LinkedIn and X all show them large without cropping. This tool makes a 1080×1080 square video from any clip.

Keep the whole picture with a blurred or coloured background behind it, or zoom in so the square is completely filled. A live preview shows one frame so you can pick the best option. The result is an MP4 with the original sound.`,
    faq: [
      { q: 'What size is the square video?', a: '1080×1080 pixels, or 720×720 for a smaller file.' },
      { q: 'Can I add white bars instead of blur?', a: 'Yes. Choose "A plain colour" and pick white.' },
    ],
  }),
  vid({
    slug: 'vertical-to-horizontal-video',
    title: 'Vertical to Horizontal Video Converter',
    params: { op: 'reels', ratio: '16:9', fit: 'blur' },
    summary: 'Convert vertical phone videos to 16:9 landscape for YouTube with a blurred background instead of black bars. Free.',
    keywords: ['vertical to horizontal video', 'portrait to landscape', '9:16 to 16:9', 'fix vertical video', 'phone video for youtube'],
    body: `Vertical phone videos look small and lost on YouTube, TVs and presentations, with two big black bars on the sides. This converter places your vertical clip in a 1920×1080 landscape frame and fills the sides with a blurred, slightly darkened copy of the video, which looks much more polished.

You can also zoom in to fill the frame if the action is in the middle, or use a plain colour. The original sound is kept, and the MP4 plays everywhere.`,
    faq: [
      { q: 'Will the video be stretched?', a: 'No. The picture keeps its shape; only the background fills the empty space.' },
      { q: 'What resolution is the result?', a: '1920×1080 Full HD, or 1280×720 for a smaller file.' },
    ],
  }),
  vid({
    slug: 'blur-background-video',
    title: 'Add Blurred Background to Video',
    params: { op: 'reels', ratio: '9:16', fit: 'blur' },
    summary: 'Replace black bars with a blurred copy of the video, in 9:16, 4:5, 1:1 or 16:9. The popular podcast-clip look. Free.',
    keywords: ['blur background video', 'blurred bars', 'remove black bars', 'video blur fill', 'blur sides of video'],
    body: `Black bars appear whenever a video does not match the screen shape. The popular fix, used by podcast clips and news pages, is to fill those bars with a blurred, darker copy of the same video so the frame always looks full.

Choose the shape you need, from vertical 9:16 to landscape 16:9, and this tool draws every frame with the blurred fill behind the sharp video. Preview the result on any frame first, then render an MP4 with the original sound.`,
    faq: [
      { q: 'Does it slow down my video?', a: 'No. Every frame is kept at the original timing.' },
      { q: 'Can I control the blur strength?', a: 'The blur is fixed at a strong, soft level that works for almost every video.' },
    ],
  }),

  // ---------- text and captions on video ----------
  vid({
    slug: 'add-text-to-video',
    title: 'Add Text to Video',
    params: { op: 'textvideo', style: 'pop' },
    summary: 'Put a title or caption on your video in bold outlined text, on a box or with a shadow, for any part of the clip. Free.',
    keywords: ['add text to video', 'text on video', 'video text overlay', 'put words on video', 'title on video', 'video caption'],
    body: `Add a hook like "Wait for the end 😂", a title, a location or a call to action on top of your video. Type the text, choose a style such as bold white outline, yellow, a black box or a kiwi-green box, and place it at the top, middle or bottom.

Leave the times empty to show the text for the whole video, or enter From and To in seconds to show it only for part of the clip. A preview frame shows the exact result, and you can scrub through the video to check other moments. Text size adapts to the video automatically.`,
    faq: [
      { q: 'Can I add emoji?', a: 'Yes. Emoji are drawn with your device\'s emoji font.' },
      { q: 'Can I add several texts at different times?', a: 'Use the Auto Caption Generator and edit the caption lines; each line has its own start and end time.' },
    ],
  }),
  vid({
    slug: 'auto-caption-generator',
    title: 'Auto Caption Generator for Videos',
    params: { op: 'autocaption', style: 'pop' },
    summary: 'Add automatic captions to Reels, Shorts and TikToks with on-device AI. Bold word-by-word subtitles burned in. Free.',
    keywords: ['auto caption generator', 'auto captions', 'add captions to video', 'automatic subtitles', 'reels captions', 'tiktok captions', 'caption video free'],
    body: `Most people watch short videos with the sound off, so captions keep them watching. This generator listens to your video with Whisper, an open-source speech recognition AI, writes the captions, and burns them into the video in the bold, short-chunk style of viral Reels and TikToks.

Press Make captions, then fix any word in the caption list, choose 1 to 8 words per caption, pick a style and position, and render an MP4. You can also download the captions as an SRT file for YouTube. It understands English, Hindi, Urdu, Spanish, Arabic and many more languages.`,
    faq: [
      { q: 'How accurate are the captions?', a: 'Whisper is very good on clear speech. You can edit every caption before rendering, and the Accurate model handles accents and noise better.' },
      { q: 'Does the AI model download every time?', a: 'No. It downloads once (80 MB for Fast) and is kept in your browser.' },
    ],
  }),
  vid({
    slug: 'add-subtitles-to-video',
    title: 'Add Subtitles to Video (Burn In)',
    params: { op: 'autocaption', style: 'box' },
    summary: 'Transcribe and burn subtitles into a video in a readable box style, or export SRT. Free on-device AI, no upload.',
    keywords: ['add subtitles to video', 'burn subtitles', 'hardcode subtitles', 'subtitle video', 'srt to video', 'open captions'],
    body: `Burned-in subtitles, also called open captions, are part of the picture, so they show on every platform and player, even ones that do not support subtitle files. This tool transcribes your video with on-device AI and draws the subtitles in a clean white-on-black box at the bottom.

Edit the text and timing in the list, choose how many words appear at once (6 to 8 works well for classic subtitles), and render. Need a separate subtitle file? Download the SRT as well.`,
    faq: [
      { q: 'Can I paste my own subtitles?', a: 'Yes. After transcribing, replace the caption list with your own lines in the same "time - time | text" format.' },
      { q: 'Can people turn the subtitles off?', a: 'No, burned-in subtitles are part of the video. Upload the SRT file separately for subtitles that can be turned off.' },
    ],
  }),
  vid({
    slug: 'tiktok-caption-generator',
    title: 'TikTok Caption Generator (Yellow Text)',
    params: { op: 'autocaption', style: 'yellow' },
    summary: 'Auto-generate bold yellow TikTok-style captions that appear a few words at a time. On-device AI, free, no watermark.',
    keywords: ['tiktok captions', 'tiktok caption generator', 'yellow captions', 'word by word captions', 'viral captions', 'captions for tiktok'],
    body: `The captions you see on viral TikToks pop up two or three words at a time in big, bold letters, often yellow with a black outline, right in the middle of the screen. This generator recreates that style automatically.

Drop your video, press Make captions and the AI writes them. Correct any mistakes, then choose the number of words per caption and the position. The middle position keeps captions clear of TikTok's buttons and description. Render and upload the MP4 straight to TikTok, Reels or Shorts.`,
    faq: [
      { q: 'Where should captions go on TikTok?', a: 'In the middle or slightly above centre, so they are not hidden by the description and buttons.' },
      { q: 'Can I use other colours?', a: 'Yes. Pick white outline, a black or white box, kiwi green or a clean shadow style.' },
    ],
  }),
  vid({
    slug: 'reels-caption-generator',
    title: 'Instagram Reels Caption Generator',
    params: { op: 'autocaption', style: 'kiwi' },
    summary: 'Add automatic, stylish captions to Instagram Reels with free on-device AI. Edit words, pick a style, export MP4.',
    keywords: ['reels captions', 'instagram captions on video', 'reels subtitle', 'caption reels automatically', 'reels text'],
    body: `Instagram's own captions sticker only works in some places and languages. This generator adds captions that are part of the video, so they look the same for everyone and survive when the Reel is shared or downloaded.

The AI transcribes your speech, then you choose a style: a coloured box, bold outline, or a clean white shadow. Keep captions short, two to four words, for the fast-paced Reels look. Render the MP4, then post it as a Reel and add your caption and hashtags with the Hashtag Generator.`,
    faq: [
      { q: 'Does it work for Stories too?', a: 'Yes. Any vertical video works the same way.' },
      { q: 'What if my Reel has music but no speech?', a: 'Then there is nothing to transcribe. Use Add Text to Video to write your own text instead.' },
    ],
  }),

  // ---------- GIFs ----------
  vid({
    slug: 'gif-maker-with-text',
    title: 'GIF Maker with Text',
    params: { op: 'gif' },
    summary: 'Turn any video clip into a looping GIF with meme-style top and bottom text. Pick start, length and size. Free.',
    keywords: ['gif maker with text', 'add text to gif', 'reaction gif maker', 'video to gif with caption', 'meme gif', 'caption gif'],
    body: `Reaction GIFs are funnier with words. Drop a video, choose where the GIF starts and how long it lasts, and type top and bottom text in classic meme style or any of the caption styles. The preview updates as you type.

Pick the width and smoothness: 480 pixels at 12 frames per second is a good balance for chats, while smaller GIFs load faster on Discord, Slack and WhatsApp. The GIF loops forever and works anywhere GIFs are supported.`,
    faq: [
      { q: 'How long can the GIF be?', a: 'Up to 15 seconds here. Short GIFs of 2 to 5 seconds are smaller and loop better.' },
      { q: 'Why is my GIF large?', a: 'GIFs store every frame. Lower the width or the frames per second to make the file smaller.' },
    ],
  }),

  // ---------- hashtags ----------
  tags({
    slug: 'hashtag-generator',
    title: 'Hashtag Generator',
    params: { op: 'hashtag', platform: 'instagram' },
    summary: 'Generate relevant hashtags from your caption for Instagram, TikTok, YouTube, X and LinkedIn. Free, instant, private.',
    keywords: ['hashtag generator', 'hashtags', 'best hashtags', 'hashtag finder', 'trending hashtags', 'hashtags for likes'],
    body: `Paste your caption or describe your post in a few words, and get a ready-to-copy set of hashtags. The generator turns the key words and phrases of your own text into hashtags, such as #morningroutine, then adds popular tags from the topics it detects, such as fitness, food, travel, beauty or tech.

Choose the platform to get the right number: around a dozen for Instagram, three to five for TikTok, three for YouTube and one or two for X. Click topics to add or remove them, change how many tags you want, and copy just the hashtags or your caption with them.`,
    faq: [
      { q: 'How many hashtags should I use?', a: 'Instagram allows 30, but 5 to 15 relevant ones work well. TikTok: 3 to 5. YouTube: up to 3 show above the title. X: 1 or 2.' },
      { q: 'Are these trending right now?', a: 'They are popular, long-standing tags for each topic plus tags from your own words. Check the platform search for today\'s trends.' },
    ],
  }),
  tags({
    slug: 'instagram-hashtag-generator',
    title: 'Instagram Hashtag Generator',
    params: { op: 'hashtag', platform: 'instagram' },
    summary: 'Get 5 to 30 relevant Instagram hashtags from your caption, mixing your own keywords with popular niche tags. Free.',
    keywords: ['instagram hashtag generator', 'instagram hashtags', 'hashtags for instagram', 'ig hashtags', 'best instagram hashtags'],
    body: `Instagram uses hashtags to understand what your post is about and to show it in hashtag searches. The best sets mix a few big, popular tags with specific ones about this exact post. This generator does both: specific tags from your caption, like #sundayreset or #matchalatte, plus popular tags from your niche.

It starts with a dozen tags, a good number for most posts, and you can go up to Instagram's limit of 30. Paste the result at the end of your caption or in the first comment.`,
    faq: [
      { q: 'Caption or first comment?', a: 'Both work for search. Putting them in the caption is simplest and keeps them attached if you edit the comment.' },
      { q: 'Should I use the same hashtags on every post?', a: 'Vary them. Repeating an identical block can look spammy; tags specific to each post work better.' },
    ],
  }),
  tags({
    slug: 'tiktok-hashtag-generator',
    title: 'TikTok Hashtag Generator',
    params: { op: 'hashtag', platform: 'tiktok' },
    summary: 'Generate 3 to 10 TikTok hashtags from your video description: specific keywords plus popular niche tags. Free, instant.',
    keywords: ['tiktok hashtag generator', 'tiktok hashtags', 'hashtags for tiktok', 'fyp hashtags', 'tiktok tags'],
    body: `On TikTok, hashtags help the algorithm decide who should see your video first, and they appear in TikTok search. A handful of specific tags tells it more than a long list of generic ones like #fyp. This generator builds about five tags from your description and the topics it detects.

Describe the video in a sentence, for example "easy 10 minute pasta recipe for students", check the topics, and copy the tags into your TikTok description. Raise the number if you have more relevant keywords.`,
    faq: [
      { q: 'Does #fyp help?', a: 'There is no evidence that #fyp or #foryou boosts reach. Specific tags about your content are more useful.' },
      { q: 'Do hashtags count toward the description limit?', a: 'Yes. TikTok descriptions allow 4,000 characters including hashtags.' },
    ],
  }),
  tags({
    slug: 'youtube-hashtag-generator',
    title: 'YouTube Hashtag Generator',
    params: { op: 'hashtag', platform: 'youtube' },
    summary: 'Get the best 3 hashtags for your YouTube video or Short from its title and description. Free, no sign-up.',
    keywords: ['youtube hashtag generator', 'youtube hashtags', 'youtube tags', 'shorts hashtags', 'hashtags for youtube'],
    body: `YouTube shows the first three hashtags from your description above the video title, and they link to a page of videos with the same tag. Using more than 15 makes YouTube ignore them all. This generator picks a short, relevant set from your title and description.

Paste the title and a few lines of the description, then copy the tags to the end of the description. For Shorts, #shorts is optional; YouTube detects vertical videos automatically.`,
    faq: [
      { q: 'Hashtags or tags?', a: 'Hashtags go in the description and are visible. Tags are a hidden field in YouTube Studio that matters much less.' },
      { q: 'How many hashtags can I use on YouTube?', a: 'Up to 15. Only the first three appear above the title.' },
    ],
  }),
  tags({
    slug: 'linkedin-hashtag-generator',
    title: 'LinkedIn Hashtag Generator',
    params: { op: 'hashtag', platform: 'linkedin' },
    summary: 'Find 3 to 5 professional hashtags for your LinkedIn post from its text. Free, instant, private.',
    keywords: ['linkedin hashtag generator', 'linkedin hashtags', 'hashtags for linkedin', 'professional hashtags'],
    body: `LinkedIn recommends a few hashtags per post so it can show it to people who follow those topics. Three to five specific tags, such as #productmanagement or #remotework, work better than many broad ones. This generator suggests that number from the words in your post.

Paste your post, check the topics it detected, such as business, tech or education, and copy the hashtags to the end. Keep the ones most specific to your industry.`,
    faq: [
      { q: 'Do hashtags still matter on LinkedIn?', a: 'Less than before, but they still help LinkedIn categorise your post. A few relevant ones are enough.' },
      { q: 'Should hashtags be in CamelCase?', a: 'Capitals like #RemoteWork are easier to read and help screen readers. LinkedIn treats them the same.' },
    ],
  }),
  tags({
    slug: 'hashtag-checker',
    title: 'Hashtag and Caption Checker',
    params: { op: 'hashtag', mode: 'check', platform: 'instagram' },
    summary: 'Check your caption before posting: character count, number of hashtags, repeats and broken tags for each platform. Free.',
    keywords: ['hashtag checker', 'caption character counter', 'instagram caption length', 'count hashtags', 'hashtag limit'],
    body: `Before you post, paste your caption here. The checker counts characters against the limit of the platform you choose, counts your hashtags against its maximum, and lists repeated hashtags and broken ones that will not become links, for example tags with a hyphen, an apostrophe or only numbers.

It then gives you a clean list of hashtags without repeats or broken tags to copy. Limits covered: Instagram (2,200 characters, 30 hashtags), TikTok, YouTube, X, LinkedIn, Facebook and Pinterest.`,
    faq: [
      { q: 'What happens with more than 30 hashtags on Instagram?', a: 'Instagram may refuse to post the caption or drop the tags. Stay at 30 or fewer.' },
      { q: 'Why does #my-tag not work?', a: 'Hashtags stop at symbols like hyphens and apostrophes, so only #my becomes a link.' },
    ],
  }),
];
