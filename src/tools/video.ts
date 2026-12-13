import type { FaqItem, ToolDef } from './types';

const LOCAL = 'Everything happens inside your browser using its built-in video encoder (WebCodecs), so your video is never uploaded to a server. That keeps private clips private and means there is no file size cap beyond your device memory. It works best in a recent Chrome or Edge on a computer; Firefox and Android also work. Keep the tab open until the progress bar finishes.';
const VIDEO_IN = ['video/', '.mp4', '.mov', '.webm', '.mkv', '.m4v'];

const FAQ_PRIVATE: FaqItem = { q: 'Is my video uploaded anywhere?', a: 'No. The video is read and processed on your device. Nothing is sent to KiwiFace or anyone else.' };
const FAQ_FORMATS: FaqItem = { q: 'Which video formats can I open?', a: 'MP4, MOV, WebM, MKV and M4V. Old formats like AVI, WMV and FLV are not supported by browser video engines.' };

function v(t: Omit<ToolDef, 'category' | 'engine' | 'accepts' | 'body' | 'faq'> & { body: string; faq: FaqItem[]; accepts?: string[] }): ToolDef {
  return { ...t, category: 'video', engine: 'video', accepts: t.accepts ?? VIDEO_IN, body: `${t.body}\n\n${LOCAL}`, faq: [...t.faq, FAQ_PRIVATE, FAQ_FORMATS] };
}

function conv(from: string, to: 'mp4' | 'webm' | 'mov' | 'mkv', why: string, accepts: string[]): ToolDef {
  const F = from.toUpperCase(), T = to.toUpperCase();
  return v({
    slug: `${from}-to-${to}`,
    title: `${F} to ${T} Converter`,
    params: { op: 'convert', to, action: `Convert to ${T}` },
    summary: `Convert ${F} videos to ${T} in your browser. Keeps quality, no upload, no watermark, no size limit.`,
    keywords: [from, to, 'convert', 'converter', 'video'],
    accepts,
    body: `${why}

Drop your ${F} file, check the preview and press Convert. When the video and audio codecs are already allowed inside ${T}, they are copied as they are, which is fast and loses no quality. Otherwise they are re-encoded with your browser's hardware encoder, which takes roughly as long as playing the video, often less.

The result keeps the original resolution, frame rate and sound. You can preview it right on the page before downloading. To make the file smaller at the same time, use the Video Compressor afterwards.`,
    faq: [
      { q: `Will converting ${F} to ${T} reduce quality?`, a: 'Only if the codecs must be re-encoded, and even then at high quality. When codecs can be copied, the picture is bit-for-bit identical.' },
      { q: 'How long does it take?', a: 'Copying takes seconds. Re-encoding usually runs faster than real time on a laptop with hardware video support.' },
    ],
  });
}

export const videoTools: ToolDef[] = [
  v({
    slug: 'video-converter',
    title: 'Video Converter',
    params: { op: 'convert', to: 'mp4', action: 'Convert' },
    summary: 'Convert videos between MP4, WebM, MOV and MKV in your browser. Free, private, no upload and no watermark.',
    keywords: ['video converter', 'convert video', 'mp4', 'webm', 'mov', 'mkv', 'format'],
    body: `Phones record MOV or MP4, screen recorders often save WebM, and downloaded films are frequently MKV. Not every app, website or TV accepts every format, so converting is often the quickest fix when a video refuses to play or upload.

Drop a video, choose the target format and press Convert. MP4 is the safest choice for sharing, since almost every device and site plays it. WebM is ideal for web pages, MOV suits Apple editing apps, and MKV is a flexible container for archiving.

Where the codecs inside your file are already allowed in the target format, they are copied without re-encoding, which is fast and lossless. Otherwise the video is re-encoded at high quality with your browser's encoder.`,
    faq: [
      { q: 'Which format should I choose?', a: 'MP4 for sharing and uploading, WebM for websites, MOV for Final Cut or iMovie, MKV for keeping several audio tracks.' },
      { q: 'Does conversion change the resolution?', a: 'No. Resolution and frame rate stay the same. Use the Video Resizer to change the size.' },
    ],
  }),
  conv('mov', 'mp4', 'iPhones and Macs record MOV files, which some Windows apps, Android phones and upload forms reject. MP4 plays nearly everywhere, so converting MOV to MP4 is the usual fix.', ['video/quicktime', '.mov']),
  conv('webm', 'mp4', 'Screen recorders, browser downloads and many web tools save WebM. Phones, editing apps and social networks prefer MP4, so converting makes the clip easy to share.', ['video/webm', '.webm']),
  conv('mkv', 'mp4', 'MKV is popular for films and recordings but many phones, TVs and editors do not open it. Converting to MP4 makes the same video playable on almost any device.', ['video/x-matroska', '.mkv']),
  conv('mp4', 'webm', 'WebM is the open web video format, ideal for embedding on websites with the HTML video tag and supported by all modern browsers.', ['video/mp4', '.mp4', '.m4v']),
  conv('mp4', 'mov', 'Apple editing apps such as Final Cut Pro and iMovie work natively with MOV. Converting MP4 to MOV can make importing smoother.', ['video/mp4', '.mp4', '.m4v']),
  v({
    slug: 'video-compressor',
    title: 'Video Compressor',
    params: { op: 'compress', quality: 'low', action: 'Compress' },
    summary: 'Compress video files to a smaller size for email, WhatsApp or upload limits. Runs in your browser, no upload.',
    keywords: ['compress video', 'video compressor', 'reduce video size', 'shrink', 'smaller', 'mp4'],
    body: `Phone videos are large: a minute of 4K can pass 300 MB, which is far over email and many chat or form limits. This compressor re-encodes the video at a lower bitrate and, if you like, a smaller resolution, often cutting the size by 70 to 90 percent.

Pick a preset. Small file suits messaging and email, Balanced keeps more detail for sharing, and Smallest file squeezes as hard as possible. Lowering the resolution, for example from 4K to 1080p or from 1080p to 720p, is the biggest saving of all and is barely visible on a phone screen.

The output is an MP4 with H.264 or the best codec your browser can encode, so it plays nearly everywhere. The result shows the size before and after so you can try another preset if needed.`,
    faq: [
      { q: 'How small will my video get?', a: 'Typically 70 to 90 percent smaller with Small file plus 720p. Already compressed videos shrink less.' },
      { q: 'Will the sound be kept?', a: 'Yes. Audio is kept and re-encoded at a matching quality level.' },
    ],
  }),
  v({
    slug: 'video-trimmer',
    title: 'Video Trimmer',
    params: { op: 'trim', action: 'Trim video' },
    summary: 'Cut the start and end off a video. Pick times by playing the clip, then download. Free, private, no upload.',
    keywords: ['trim video', 'cut video', 'video cutter', 'clip', 'shorten video', 'split'],
    body: `Most clips have dead time at the start and end. This trimmer keeps only the part you want: play the video, pause where it should start and press Use current time, then do the same for the end. You can also type times like 0:12 or 1:05.5.

The trimmed file keeps the original format, resolution and sound. Where possible the video data is copied rather than re-encoded, so trimming is quick. Preview the result on the page before you download it.

To share a short highlight as an animation instead, try Video to GIF. To make a long clip fit an upload limit, trim it first and then run it through the Video Compressor.`,
    faq: [
      { q: 'How precise is the cut?', a: 'To about a tenth of a second. Type times with decimals, such as 0:07.4, for fine control.' },
      { q: 'Can I cut out a middle section?', a: 'This tool keeps one continuous section. Trim twice to get two separate parts.' },
    ],
  }),
  v({
    slug: 'video-resizer',
    title: 'Video Resizer',
    params: { op: 'resize', height: 720, action: 'Resize' },
    summary: 'Change video resolution to 1080p, 720p, 480p or smaller, keeping the aspect ratio. Private, no upload.',
    keywords: ['resize video', 'video resolution', 'downscale', '720p', '1080p', '480p', 'scale video'],
    body: `High-resolution video looks great but is heavy to store, send and edit. Resizing a 4K clip to 1080p or a 1080p clip to 720p cuts the file size sharply while still looking sharp on phones and laptops.

Choose a target height. The width follows automatically so the picture is never stretched, and both sides are rounded to even numbers, which video encoders require. Videos already smaller than the target keep their size, since upscaling would only add blur.

The output keeps the original format and sound. For the smallest result, combine resizing with a lower quality preset in the Video Compressor.`,
    faq: [
      { q: 'Will my vertical phone video stay vertical?', a: 'Yes. The target applies to the height and the width follows, so portrait and landscape shapes are kept.' },
      { q: 'Can I make a video bigger?', a: 'No. Upscaling cannot add detail, so only smaller sizes are offered.' },
    ],
  }),
  v({
    slug: 'mute-video',
    title: 'Mute Video (Remove Audio)',
    params: { op: 'mute', action: 'Remove sound' },
    summary: 'Remove the sound from a video and keep the picture unchanged. Fast, free and private in your browser.',
    keywords: ['mute video', 'remove audio', 'remove sound', 'silent video', 'strip audio'],
    body: `Background noise, private conversations or copyrighted music can make a clip unusable. Muting removes the audio track completely, so the video plays silently everywhere.

The picture is copied without re-encoding, so the video quality is identical to the original and the process takes only seconds, even for long files. The result keeps the same format and resolution and is slightly smaller, since the sound data is gone.

If you need the sound on its own instead, use Extract Audio from Video to save it as MP3, M4A, WAV or OGG.`,
    faq: [
      { q: 'Does muting reduce video quality?', a: 'No. The video track is copied as it is. Only the audio track is removed.' },
      { q: 'Can I undo it?', a: 'Your original file is untouched, so you always keep the version with sound.' },
    ],
  }),
  v({
    slug: 'extract-audio-from-video',
    title: 'Extract Audio from Video',
    params: { op: 'audio', to: 'm4a', action: 'Extract audio' },
    summary: 'Save the sound from a video as MP3, M4A, WAV or OGG. Free, private, works offline in your browser.',
    keywords: ['extract audio', 'video to audio', 'audio from video', 'rip audio', 'm4a', 'wav', 'ogg'],
    accepts: [...VIDEO_IN],
    body: `Lectures, interviews, podcasts recorded on video and music clips are often easier to keep as audio only. This tool pulls the sound track out of a video and saves it as an audio file you can play on any device.

Choose a format. M4A keeps the original AAC audio from most phone videos without re-encoding, so it is quick and lossless. MP3 plays on everything. WAV is uncompressed, ideal for editing. OGG with Opus is compact and well suited to the web.

You can preview the audio on the page before downloading. To cut a section first, trim the video and then extract the audio from the trimmed file.`,
    faq: [
      { q: 'Which audio format should I pick?', a: 'MP3 for compatibility, M4A to keep the original quality from phone videos, WAV for editing, OGG for small web files.' },
      { q: 'What if the video has no sound?', a: 'The tool will tell you there is no audio track to extract.' },
    ],
  }),
  v({
    slug: 'video-to-mp3',
    title: 'Video to MP3 Converter',
    params: { op: 'audio', to: 'mp3', action: 'Convert to MP3' },
    summary: 'Convert any MP4, MOV, WebM or MKV video to an MP3 audio file in your browser. No upload, no limits.',
    keywords: ['video to mp3', 'mp4 to mp3', 'convert to mp3', 'audio', 'music', 'mov to mp3'],
    body: `MP3 is the most widely supported audio format, playing on phones, car stereos, old music players and every app. Converting a video to MP3 keeps just the sound, which is perfect for saving talks, voice notes, songs you own or audio for a podcast.

Drop the video and press Convert to MP3. The audio is decoded by your browser and encoded with the LAME MP3 encoder running in WebAssembly on your device. A typical three-minute clip takes a few seconds.

You can listen to the result on the page before downloading. Only convert material you have the right to use.`,
    faq: [
      { q: 'What bitrate is the MP3?', a: 'A high quality variable bitrate, roughly 160 to 192 kbps for stereo, which suits music and speech.' },
      { q: 'Does it work with MP4 from my phone?', a: 'Yes. MP4, MOV, WebM and MKV videos all work.' },
    ],
  }),
  v({
    slug: 'mp4-to-mp3',
    title: 'MP4 to MP3 Converter',
    params: { op: 'audio', to: 'mp3', action: 'Convert to MP3' },
    summary: 'Turn MP4 videos into MP3 audio files on your device. Fast, free and private, with no upload or sign-up.',
    keywords: ['mp4 to mp3', 'mp4', 'mp3', 'convert', 'audio from mp4'],
    accepts: ['video/mp4', '.mp4', '.m4v'],
    body: `MP4 files hold both video and sound. When you only need the sound, for example a lecture, a song or a voice recording, converting the MP4 to MP3 gives a much smaller file that plays on any device.

Drop the MP4 and press Convert to MP3. The audio track is decoded and re-encoded as MP3 right in your browser using a WebAssembly build of the LAME encoder. Nothing leaves your computer or phone.

The finished MP3 appears with a player so you can check it, then downloads with the same name as your video.`,
    faq: [
      { q: 'Is there a length limit?', a: 'No fixed limit. Very long files depend on your device memory.' },
      { q: 'Can I convert several MP4 files?', a: 'Convert them one after another. Each one takes only seconds.' },
    ],
  }),
  v({
    slug: 'rotate-video',
    title: 'Rotate Video',
    params: { op: 'rotate', rotate: 90, action: 'Rotate' },
    summary: 'Rotate a video 90, 180 or 270 degrees and save it the right way up. In your browser, no upload.',
    keywords: ['rotate video', 'turn video', 'sideways video', 'upside down video', '90 degrees'],
    body: `Phones sometimes record with the wrong orientation, leaving a clip sideways or upside down. Rotating fixes it permanently so it plays the right way in every app.

Pick 90 degrees clockwise, 180 degrees or 270 degrees (90 counter-clockwise) and press Rotate. The frames are re-encoded at high quality with the new orientation, rather than relying on a rotation flag that some players ignore.

The result keeps the original format, resolution and sound, with the width and height swapped for 90 and 270 degrees.`,
    faq: [
      { q: 'Which way does 90 degrees turn?', a: 'Clockwise. Use 270 degrees to turn the video 90 degrees counter-clockwise.' },
      { q: 'Will the sound stay in sync?', a: 'Yes. Audio is kept and timing is unchanged.' },
    ],
  }),
  v({
    slug: 'flip-video',
    title: 'Flip Video (Mirror)',
    params: { op: 'flip', action: 'Mirror video' },
    summary: 'Mirror a video horizontally, for example to fix a selfie camera recording. Free and private in your browser.',
    keywords: ['flip video', 'mirror video', 'reverse horizontally', 'selfie video', 'mirror'],
    body: `Front cameras often record a mirrored picture, so text appears backwards and left and right are swapped. Flipping the video mirrors it horizontally and puts everything back the right way round.

Drop the clip and press Mirror video. Every frame is flipped and re-encoded at high quality while the sound is kept as it is. The result keeps the original format and size.

To turn a video upside down instead, use Rotate Video with 180 degrees.`,
    faq: [
      { q: 'Does it flip left to right or top to bottom?', a: 'Left to right, like a mirror. For upside down, rotate by 180 degrees.' },
      { q: 'Is the audio affected?', a: 'No. Only the picture is mirrored.' },
    ],
  }),
  v({
    slug: 'crop-video',
    title: 'Crop Video',
    params: { op: 'crop', action: 'Crop video' },
    summary: 'Crop the edges off a video by pixel values to remove black bars or reframe a shot. Private, no upload.',
    keywords: ['crop video', 'cut edges', 'remove black bars', 'reframe', 'video crop'],
    body: `Cropping removes parts of the frame you do not want, such as black bars, a watermark area in your own recording, or empty space around the subject. It can also turn a landscape clip into a narrower shape.

Enter the left and top offset and the width and height of the area to keep, in pixels. The tool starts with the full frame, so reduce the numbers to cut. Sizes are rounded to even numbers, which video encoders need.

The cropped video is re-encoded at high quality with sound kept. Preview it on the page and adjust the numbers if needed.`,
    faq: [
      { q: 'How do I crop to vertical 9:16?', a: 'Set the width to the height × 9 ÷ 16 and centre it by setting Left to half the leftover width.' },
      { q: 'Why did my numbers change slightly?', a: 'Video encoders need even sizes, so odd values are rounded down by one pixel.' },
    ],
  }),
  v({
    slug: 'video-to-gif',
    title: 'Video to GIF Converter',
    params: { op: 'gif', action: 'Make GIF' },
    summary: 'Turn a section of any video into an animated GIF. Choose start, end, frame rate and width. No upload.',
    keywords: ['video to gif', 'gif maker', 'make gif', 'animated gif', 'mp4 to gif', 'clip to gif'],
    body: `GIFs loop silently and play almost everywhere, from chat apps to documentation and slides. This tool converts part of a video into an animated GIF.

Set the start and end (up to about a minute), the frame rate and the width. Ten frames per second at 480 pixels wide is a good balance; higher values look smoother but make much bigger files, because GIF is an old, inefficient format. Each frame gets its own 256-colour palette for the best colours GIF allows.

Short clips of two to six seconds make the best GIFs. Preview the result on the page before downloading.`,
    faq: [
      { q: 'Why is my GIF so large?', a: 'GIF compresses poorly. Lower the width, frame rate or length to shrink it.' },
      { q: 'Does the GIF have sound?', a: 'No. GIF images cannot contain audio.' },
    ],
  }),
  v({
    slug: 'mp4-to-gif',
    title: 'MP4 to GIF Converter',
    params: { op: 'gif', action: 'Make GIF' },
    summary: 'Convert MP4 clips into looping animated GIFs in your browser. Pick the part, size and smoothness.',
    keywords: ['mp4 to gif', 'convert mp4', 'gif', 'animation', 'loop'],
    accepts: ['video/mp4', '.mp4', '.m4v'],
    body: `Need a looping reaction, a product demo or a short tutorial step that plays without a video player? Convert the MP4 to an animated GIF.

Play the video and use the buttons to set the start and end of the moment you want, then choose the frame rate and width. The frames are decoded on your device and encoded into a GIF with an optimised palette for each frame.

Keep it short and small for sharing: three seconds at 10 fps and 480 pixels wide usually lands between 1 and 4 MB.`,
    faq: [
      { q: 'How long can the GIF be?', a: 'Up to 600 frames, for example one minute at 10 fps. Shorter is better for file size.' },
      { q: 'Can I make it loop forever?', a: 'Yes. GIFs made here loop continuously by default.' },
    ],
  }),
  v({
    slug: 'video-to-jpg',
    title: 'Video to JPG (Frame Extractor)',
    params: { op: 'frames', action: 'Extract frames' },
    summary: 'Save frames from a video as JPG, PNG or WebP images at a regular interval. Download them all as a ZIP.',
    keywords: ['video to jpg', 'extract frames', 'video to images', 'frame grabber', 'screenshots from video', 'png'],
    body: `Pulling still images from a video is handy for thumbnails, storyboards, dataset building or picking the best shot from a burst. This tool saves one image every so many seconds across the part of the video you choose.

Set the start and end, how often to grab a frame and the image format. JPG keeps files small, PNG is lossless, and WebP is a smaller modern alternative. You will see every image as a thumbnail; click one to download it, or download them all as a ZIP.

Images are saved at the video's full resolution, up to 500 frames per run.`,
    faq: [
      { q: 'How many images can I extract?', a: 'Up to 500 per run. Use a longer interval or a shorter section for long videos.' },
      { q: 'What resolution are the images?', a: 'The same as the video, such as 1920×1080 for a Full HD clip.' },
    ],
  }),
  v({
    slug: 'video-thumbnail-grabber',
    title: 'Video Thumbnail Grabber',
    params: { op: 'thumbnail', action: 'Save frame' },
    summary: 'Save any single frame of a video as a full-size image. Pause on the moment and download it as JPG or PNG.',
    keywords: ['video thumbnail', 'grab frame', 'screenshot video', 'still from video', 'frame to image'],
    body: `A sharp still from your own video makes a great thumbnail, cover image or social post. Screenshots of a playing video are often blurry and include the player controls; this tool saves the exact frame at full resolution instead.

Play the video and pause on the moment you want, then press Use the paused frame, or type a time. Choose JPG, PNG or WebP and press Save frame.

The image is taken straight from the decoded video, so it has no player overlays and the full original detail.`,
    faq: [
      { q: 'Why is this better than a screenshot?', a: 'It saves the original full-resolution frame without player controls or scaling.' },
      { q: 'Can I grab many frames at once?', a: 'Use Video to JPG to save a frame at regular intervals.' },
    ],
  }),
  v({
    slug: 'video-info',
    title: 'Video Info (Metadata Viewer)',
    params: { op: 'info' },
    summary: 'See a video file’s codec, resolution, frame rate, bitrate, duration and audio details. Private, instant.',
    keywords: ['video info', 'video metadata', 'codec', 'frame rate', 'bitrate', 'resolution', 'mediainfo'],
    body: `When a video will not play, will not upload or looks wrong, the first question is what is inside it. This viewer reads the file and lists its container, duration, size, video codec, resolution, frame rate, bitrate and rotation, plus the audio codec, sample rate, channels and bitrate.

Only the file's headers and packet timings are read, so results appear almost instantly even for large files. Nothing is decoded or uploaded.

Use it to check whether a clip is H.264 or HEVC, 30 or 60 fps, or stereo or mono before converting or uploading it.`,
    faq: [
      { q: 'Why does my iPhone video show HEVC?', a: 'Newer iPhones record HEVC (H.265) by default. Convert to MP4 with H.264 for wider compatibility.' },
      { q: 'Is the bitrate exact?', a: 'It is an average measured from the file’s packets, accurate enough for comparison.' },
    ],
  }),
  {
    slug: 'images-to-video',
    title: 'Images to Video (Slideshow Maker)',
    category: 'video',
    engine: 'video',
    params: { op: 'slideshow', action: 'Make video' },
    accepts: ['image/'],
    summary: 'Turn photos into an MP4 slideshow video for Reels, Shorts, TikTok or YouTube. Free, private, no watermark.',
    keywords: ['images to video', 'slideshow maker', 'photos to video', 'picture video', 'mp4 slideshow', 'reels'],
    body: `A simple slideshow is a great way to share an event, a product range or a portfolio as a single video that any app can play. Choose your photos in the order you want them, set how long each one shows and pick a size.

Use 1080×1920 for Instagram Reels, YouTube Shorts and TikTok, 1920×1080 for YouTube and TVs, or 1080×1080 for square posts. Photos are fitted inside the frame without cropping, with black bars where shapes differ.

The video is encoded as MP4 on your device with your browser's video encoder, so your photos stay private and there is no watermark.

${LOCAL}`,
    faq: [
      { q: 'Can I add music?', a: 'Not yet. Add a soundtrack in your phone’s editor or the social app after making the slideshow.' },
      { q: 'How many photos can I use?', a: 'As many as your device memory allows. Fifty or so works well on most phones.' },
      FAQ_PRIVATE,
    ],
  },
];

// Compress a video to fit a size limit.
const MB_PAGES: { slug: string; title: string; mb: number; why: string; kw: string[] }[] = [
  { slug: 'compress-video-for-discord', title: 'Compress Video for Discord (Under 10 MB)', mb: 10, why: 'Discord lets free accounts upload files up to 10 MB. Anything bigger fails, so clips from games, phones and screen recorders usually need shrinking first.', kw: ['compress video for discord', 'discord 10mb', 'discord video size limit', 'make video smaller for discord'] },
  { slug: 'compress-video-for-whatsapp', title: 'Compress Video for WhatsApp', mb: 16, why: 'WhatsApp compresses videos itself and often makes them blurry, and very long or large videos may not send at all. Sending a video that is already under 16 MB keeps you in control of how it looks.', kw: ['compress video for whatsapp', 'whatsapp video size', 'whatsapp 16mb', 'send long video whatsapp'] },
  { slug: 'compress-video-for-email', title: 'Compress Video for Email (Under 25 MB)', mb: 24, why: 'Gmail and Outlook allow about 25 MB per email, including the message itself, so a video has to be a bit smaller than that to attach.', kw: ['compress video for email', 'video too large to email', 'gmail 25mb video', 'outlook attachment size video'] },
  { slug: 'compress-video-to-5mb', title: 'Compress Video to 5 MB', mb: 5, why: 'Some forms, chat apps and websites only take videos up to 5 MB.', kw: ['compress video to 5mb', 'reduce video to 5mb', 'video under 5mb'] },
  { slug: 'compress-video-to-10mb', title: 'Compress Video to 10 MB', mb: 10, why: 'Ten megabytes is a common upload limit for chat apps, forms and support tickets.', kw: ['compress video to 10mb', 'reduce video size to 10mb', 'video under 10mb'] },
  { slug: 'compress-video-to-25mb', title: 'Compress Video to 25 MB', mb: 25, why: 'Twenty-five megabytes is the usual limit for email attachments and many websites.', kw: ['compress video to 25mb', 'video under 25mb', 'reduce video size 25mb'] },
  { slug: 'compress-video-to-50mb', title: 'Compress Video to 50 MB', mb: 50, why: 'Fifty megabytes is the limit on Discord Nitro Basic, many school portals and some messaging apps.', kw: ['compress video to 50mb', 'video under 50mb', 'reduce video to 50mb'] },
  { slug: 'compress-video-to-100mb', title: 'Compress Video to 100 MB', mb: 100, why: 'One hundred megabytes is a common limit for job applications, course uploads and older upload forms.', kw: ['compress video to 100mb', 'video under 100mb', 'reduce video size 100mb'] },
];
videoTools.push(...MB_PAGES.map((p) => v({
  slug: p.slug,
  title: p.title,
  params: { op: 'compress', targetMB: p.mb, action: `Compress to ${p.mb} MB` },
  summary: `Shrink any video to under ${p.mb} MB as an MP4 that plays everywhere. Free, private, in your browser with no upload.`,
  keywords: [...p.kw, 'video compressor', 'reduce video size'],
  body: `${p.why} Drop your video and this tool makes an MP4 that fits under ${p.mb} MB.

It works out the right bitrate from the length of your video and the size you need, and lowers the resolution when that will look better than squeezing too many pixels into too few bits. If the first try comes out a little too big, it tries again automatically with a lower bitrate. You can change the target to any number of megabytes and pick a height yourself.

Long videos have to lose more quality to fit. For the sharpest result, trim the video to the part you need first with the Video Trimmer.`,
  faq: [
    { q: `Will the video always be under ${p.mb} MB?`, a: 'Almost always. If a very long video still does not fit after three tries, you are told the size reached, and trimming it will help.' },
    { q: 'Why does my compressed video look soft?', a: 'A small size limit means fewer bits for each second. Shorter clips keep more detail at the same size.' },
  ],
})));
