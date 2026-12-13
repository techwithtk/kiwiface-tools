import type { FaqItem, ToolDef } from './types';

const LOCAL = 'All processing happens inside your browser with the Web Audio API and the browser\'s own audio encoders, so your recording is never uploaded to a server. That keeps voice notes, interviews and unreleased music private, and there is no file size cap beyond your device memory. It works in current Chrome, Edge, Firefox and Safari on computers and phones.';
const AUDIO_IN = ['audio/', 'video/', '.mp3', '.wav', '.m4a', '.aac', '.ogg', '.oga', '.opus', '.flac', '.webm', '.mp4', '.mov', '.m4r'];
const FAQ_PRIVATE: FaqItem = { q: 'Is my audio uploaded anywhere?', a: 'No. The file is decoded and processed on your device. Nothing is sent to KiwiFace or anyone else.' };
const FAQ_FORMATS: FaqItem = { q: 'Which formats can I open and save?', a: 'You can open MP3, WAV, M4A, AAC, OGG, Opus, FLAC and the sound from MP4, MOV and WebM videos. You can save as MP3, WAV, M4A, OGG or FLAC (FLAC depends on your browser).' };

type Def = Omit<ToolDef, 'category' | 'engine' | 'accepts' | 'body' | 'faq'> & { body: string; faq: FaqItem[]; accepts?: string[] };
function a(t: Def): ToolDef {
  return { ...t, category: 'audio', engine: 'audio', accepts: t.accepts ?? AUDIO_IN, body: `${t.body}\n\n${LOCAL}`, faq: [...t.faq, FAQ_PRIVATE, FAQ_FORMATS] };
}
/** Generated sound: no input file, so no drop-zone matching. */
function gen(t: Def): ToolDef {
  return { ...a(t), accepts: undefined };
}

const NAMES: Record<string, string> = { mp3: 'MP3', wav: 'WAV', m4a: 'M4A', ogg: 'OGG', flac: 'FLAC', aac: 'AAC', opus: 'Opus', webm: 'WebM' };
const ABOUT: Record<string, string> = {
  mp3: 'MP3 is the most widely supported audio format: every phone, car stereo, music app and website plays it.',
  wav: 'WAV is uncompressed audio. Files are large, but editors, samplers and broadcast tools accept it without any quality loss.',
  m4a: 'M4A holds AAC audio, the format of iTunes, Apple Music and iPhone voice memos. It sounds better than MP3 at the same size.',
  ogg: 'OGG with the Opus codec is the open, royalty-free format used by Discord, WhatsApp voice notes and many games. It is very efficient for speech.',
  flac: 'FLAC is lossless compression: it keeps every detail of the original, at roughly half the size of WAV.',
  aac: 'AAC files are raw Advanced Audio Coding streams, common from screen recorders, YouTube downloads and some phones.',
  opus: 'Opus files come from WhatsApp, Telegram and Discord voice messages and from web recorders.',
  webm: 'WebM audio comes from browser recorders and web downloads, usually with Opus inside.',
};
const MIMES: Record<string, string[]> = {
  mp3: ['audio/mpeg', '.mp3'], wav: ['audio/wav', 'audio/x-wav', '.wav'], m4a: ['audio/mp4', 'audio/x-m4a', '.m4a'], ogg: ['audio/ogg', '.ogg', '.oga'],
  flac: ['audio/flac', '.flac'], aac: ['audio/aac', '.aac'], opus: ['audio/opus', '.opus', 'audio/ogg'], webm: ['audio/webm', 'video/webm', '.webm'],
};

function conv(from: string, to: 'mp3' | 'wav' | 'm4a' | 'ogg'): ToolDef {
  const F = NAMES[from], T = NAMES[to];
  return a({
    slug: `${from}-to-${to}`,
    title: `${F} to ${T} Converter`,
    params: { op: 'convert', to, action: `Convert to ${T}` },
    summary: `Convert ${F} to ${T} in your browser. Free, private and fast, with no upload, no sign-up and no file size limit.`,
    keywords: [from, to, `${from} to ${to}`, 'convert', 'audio converter'],
    accepts: MIMES[from],
    body: `${ABOUT[from]} ${ABOUT[to]}

Drop your ${F} file, listen to it on the page, choose a quality and press Convert. The audio is decoded and then encoded again as ${T}. ${to === 'wav' ? 'WAV keeps the decoded sound exactly, so the result is as good as the source.' : 'High quality keeps the sound transparent for music; Small file is fine for speech and podcasts.'}

The sample rate and channels of the original are kept. You can switch the output format at any time with the Save as menu, so the same page also works as a general converter.`,
    faq: [
      { q: `Does converting ${F} to ${T} lose quality?`, a: to === 'wav' ? 'No further loss happens: WAV stores the decoded audio exactly as it is.' : 'Converting between lossy formats always loses a little detail. At High quality it is very hard to hear.' },
      { q: 'How long does it take?', a: 'Usually a few seconds for a song. Long recordings of an hour or more take a minute or two.' },
    ],
  });
}

export const audioTools: ToolDef[] = [
  a({
    slug: 'audio-converter',
    title: 'Audio Converter',
    params: { op: 'convert', to: 'mp3', action: 'Convert' },
    summary: 'Convert audio between MP3, WAV, M4A, OGG and FLAC in your browser. Free, private, no upload and no sign-up.',
    keywords: ['audio converter', 'convert audio', 'mp3', 'wav', 'm4a', 'ogg', 'flac', 'format'],
    body: `Different apps want different audio formats. A podcast host asks for MP3, a video editor prefers WAV, an iPhone saves M4A and a game engine wants OGG. This converter turns any common audio file, or the sound track of a video, into the format you need.

Drop a file, choose the format under Save as and press Convert. MP3 is the safest choice for sharing, WAV for editing, M4A for Apple devices, OGG for games and the web, and FLAC when you want a lossless archive that is smaller than WAV.

You can also pick a quality level. High keeps music transparent; Small file is fine for voice and saves space.`,
    faq: [
      { q: 'Which format should I choose?', a: 'MP3 for sharing, WAV for editing, M4A for iPhone and iTunes, OGG for games and web, FLAC for lossless archives.' },
      { q: 'Can I take the sound out of a video?', a: 'Yes. Drop an MP4, MOV or WebM video and save the audio in any format.' },
    ],
  }),
  conv('mp3', 'wav'), conv('wav', 'mp3'), conv('m4a', 'mp3'), conv('ogg', 'mp3'), conv('flac', 'mp3'), conv('aac', 'mp3'),
  conv('opus', 'mp3'), conv('webm', 'mp3'), conv('flac', 'wav'), conv('m4a', 'wav'), conv('ogg', 'wav'), conv('mp3', 'ogg'),
  conv('mp3', 'm4a'), conv('wav', 'm4a'), conv('wav', 'ogg'),

  a({
    slug: 'mp3-cutter',
    title: 'MP3 Cutter',
    params: { op: 'trim', to: 'mp3', action: 'Cut' },
    summary: 'Cut MP3 and other audio files to the exact part you need. Set start and end, preview and download. No upload.',
    keywords: ['mp3 cutter', 'cut mp3', 'trim audio', 'audio cutter', 'cut song'],
    body: `Keep only the part of a song, voice note or podcast that you need. Play the file on the page, press Use current time to mark the start, play on to the end of the part you want and mark that too. You can also type times such as 1:05 or 0:12.5.

Press Cut and the selected part is saved as a new file you can play back right away. The rest of the file is untouched on your device. Leave End blank to keep everything after the start.

The cut is precise to the sample, so beats and words are not shifted. Use the Audio Fade In and Out tool afterwards if you want soft edges.`,
    faq: [
      { q: 'Can I cut several parts at once?', a: 'Cut one part at a time. To keep several, run the cutter again with new times, then join them with the Audio Joiner.' },
      { q: 'How precise is the cut?', a: 'To one sample, which is about 1/44,000th of a second.' },
    ],
  }),
  a({
    slug: 'audio-trimmer',
    title: 'Audio Trimmer',
    params: { op: 'trim', to: 'mp3', action: 'Trim' },
    summary: 'Trim the start and end off any audio file in your browser. Exact times, instant preview, no upload.',
    keywords: ['audio trimmer', 'trim audio', 'cut audio', 'shorten audio', 'wav trimmer'],
    body: `Recordings often start with a few seconds of setup and end with fumbling for the stop button. The trimmer removes both. Load the file, play it, and mark where the real content starts and ends with Use current time, or type the times yourself.

Press Trim to get a new file containing only that range. It works with MP3, WAV, M4A, OGG, FLAC and with the sound inside videos, and you can save the result in any of those formats.

If you want to remove pauses inside the recording rather than at the ends, use Remove Silence from Audio instead.`,
    faq: [
      { q: 'Does trimming re-encode the audio?', a: 'Yes, the kept part is encoded again in the format you choose. Pick WAV to avoid any further compression.' },
      { q: 'Can I trim a video\'s sound?', a: 'Yes. Drop the video and the trimmed audio is saved as a separate file.' },
    ],
  }),
  a({
    slug: 'ringtone-maker',
    title: 'Ringtone Maker (iPhone and Android)',
    params: { op: 'trim', to: 'm4r', maxLen: 30, fixedFormat: true, action: 'Make ringtone' },
    summary: 'Make a 30-second ringtone from any song. Download M4R for iPhone. Free, private and done in your browser.',
    keywords: ['ringtone maker', 'm4r', 'iphone ringtone', 'make ringtone', 'android ringtone'],
    body: `Pick the best 30 seconds of a song and turn it into a ringtone. Load the song, play to the part you like and mark the start and end. iPhone ringtones can be at most 30 seconds, so the maker checks the length for you and adds a short fade-out so the tone does not stop abruptly.

The download is an M4R file, the ringtone format iPhones use. On a Mac or PC, drag it onto your iPhone in Finder or iTunes; on the iPhone itself, open it with GarageBand and choose Share, Ringtone.

For Android, use the MP3 Cutter with the same times: Android accepts MP3 ringtones directly from the Ringtones folder.`,
    faq: [
      { q: 'Why 30 seconds?', a: 'iOS rejects ringtones longer than 30 seconds. Text tones can be even shorter.' },
      { q: 'Is M4R different from M4A?', a: 'Only the file name. Both hold AAC audio; iPhones look for the .m4r extension.' },
    ],
  }),
  a({
    slug: 'volume-booster',
    title: 'Volume Booster (Make Audio Louder)',
    params: { op: 'volume', value: 6, action: 'Change volume' },
    summary: 'Make quiet audio louder or loud audio quieter, in decibels. Soft limiting avoids harsh clipping. No upload.',
    keywords: ['volume booster', 'make audio louder', 'increase volume', 'amplify audio', 'mp3 louder'],
    body: `Phone recordings, lecture captures and old MP3s are often too quiet to hear on a laptop speaker. Raise the volume by a set number of decibels: +6 dB sounds about twice as loud, +12 dB about four times. Negative values make the audio quieter.

Boosting can push peaks past the maximum level, which normally causes harsh crackling. This tool applies a soft limiter at the top of the range, so the loudest moments are rounded off gently instead of clipping.

If you just want the file as loud as possible without distortion, Normalize Audio finds the safe maximum for you.`,
    faq: [
      { q: 'How many decibels should I add?', a: 'Start with +6. If it is still quiet, try +10 to +12. Beyond that, background noise becomes loud too.' },
      { q: 'Will it distort?', a: 'Very large boosts squash the loudest parts. The soft limiter keeps that smooth, but less boost always sounds cleaner.' },
    ],
  }),
  a({
    slug: 'normalize-audio',
    title: 'Normalize Audio',
    params: { op: 'normalize', value: -1, action: 'Normalize' },
    summary: 'Normalize audio so its loudest peak hits a target level. Makes quiet files louder without clipping. No upload.',
    keywords: ['normalize audio', 'audio normalizer', 'peak normalization', 'level audio', 'mp3 normalize'],
    body: `Normalization raises or lowers the whole file by the same amount so that the loudest sample lands exactly at a target level, by default -1 dBFS. Nothing is compressed or squashed: the dynamics stay the same, the file just uses the full volume range.

It is the standard last step before sharing a voice recording, a podcast episode or a song you exported quietly. Set the target to -1 dB for general use, or -2 dB if the file will be converted to MP3 or AAC again later, which leaves room for encoder overshoot.

To change the level by a fixed amount instead, use the Volume Booster.`,
    faq: [
      { q: 'What is the difference between normalizing and boosting?', a: 'Normalizing calculates the gain for you from the loudest peak. Boosting adds the amount you choose.' },
      { q: 'Does it fix uneven loudness between quiet and loud parts?', a: 'No. Peak normalization keeps the balance between quiet and loud parts as it is.' },
    ],
  }),
  a({
    slug: 'audio-speed-changer',
    title: 'Audio Speed Changer',
    params: { op: 'speed', value: 1.25, action: 'Change speed' },
    summary: 'Speed up or slow down audio from 0.25x to 4x. Pitch changes with speed like a record. Free, private, no upload.',
    keywords: ['audio speed changer', 'speed up audio', 'slow down audio', 'nightcore', 'slowed', 'playback speed'],
    body: `Change how fast audio plays and save the result as a new file. Enter 2 for double speed, 0.5 for half speed, or anything from 0.25 to 4.

Speed and pitch move together, exactly like speeding up a record or tape: faster sounds higher, slower sounds deeper. That is the sound behind "nightcore" (around 1.25 to 1.35) and "slowed" edits (around 0.8 to 0.85), and it is handy for making a quick chipmunk or monster voice.

The length changes in proportion: a 3-minute song at 1.5 speed becomes 2 minutes.`,
    faq: [
      { q: 'Can I change speed without changing pitch?', a: 'Not with this tool. It changes both together, like a record player.' },
      { q: 'What settings make nightcore or slowed versions?', a: 'Nightcore is usually 1.25 to 1.35. Slowed versions are usually 0.8 to 0.85, often with the Reverb Effect added.' },
    ],
  }),
  a({
    slug: 'reverse-audio',
    title: 'Reverse Audio',
    params: { op: 'reverse', action: 'Reverse' },
    summary: 'Play any audio backwards. Reverse songs, voices and sound effects and download the result. No upload.',
    keywords: ['reverse audio', 'play backwards', 'reverse song', 'backwards audio', 'reverse mp3'],
    body: `Flip a recording so it plays from the end to the start. Reversed audio is a classic effect in music production (reverse cymbals and reverse reverb swells), a fun way to search songs for hidden messages, and a popular challenge game where friends try to sing a reversed phrase forwards.

Drop a file, press Reverse and listen on the page. The whole file is reversed, every channel together, so stereo placement is kept.

To reverse only part of a track, cut it first with the MP3 Cutter, reverse the piece, and join it back with the Audio Joiner.`,
    faq: [
      { q: 'Does reversing lose quality?', a: 'The samples are only reordered. Save as WAV to avoid any extra compression.' },
      { q: 'Can I reverse a video\'s sound?', a: 'Yes, drop the video and the reversed audio is saved as an audio file.' },
    ],
  }),
  a({
    slug: 'audio-fade-in-out',
    title: 'Audio Fade In and Fade Out',
    params: { op: 'fade', value: 3, value2: 3, action: 'Apply fades' },
    summary: 'Add a smooth fade in and fade out to any song or recording. Choose the lengths in seconds. No upload.',
    keywords: ['fade in', 'fade out', 'audio fade', 'fade mp3', 'fade music'],
    body: `An abrupt start or a sudden cut at the end sounds unfinished. A fade raises the volume smoothly from silence at the start and lowers it back to silence at the end.

Choose how long each fade lasts. Two to three seconds suits most music; half a second is enough to remove clicks from a speech clip. Set either value to 0 to skip that fade.

Fades are applied after any cut, so the usual workflow is MP3 Cutter first, then this tool, which also makes clips loop more smoothly in videos and slideshows.`,
    faq: [
      { q: 'What fade shape is used?', a: 'A straight linear ramp, which sounds natural for most material.' },
      { q: 'Can I fade only the end?', a: 'Yes. Set Fade in to 0.' },
    ],
  }),
  a({
    slug: 'stereo-to-mono',
    title: 'Stereo to Mono Converter',
    params: { op: 'channels', value: 1, channels: true, action: 'Convert to mono' },
    summary: 'Convert stereo audio to mono by mixing both channels. Smaller files, same content on both ears. No upload.',
    keywords: ['stereo to mono', 'mono audio', 'convert to mono', 'mix down', 'single channel'],
    body: `Mono audio has one channel instead of two. Mixing a stereo file down to mono is useful when one side is silent (a common problem with lapel microphones), when a voice recording should sound the same in both ears, or when an upload service asks for mono.

The left and right channels are averaged, so nothing that was only on one side is lost. A mono file is also roughly half the size of the same audio in stereo when saved as WAV.

Need the opposite? Mono to Stereo copies one channel onto both sides.`,
    faq: [
      { q: 'One side of my recording is silent. Will this fix it?', a: 'Yes. Mixing to mono puts the voice in both ears. Use Normalize Audio afterwards, as the mix is a little quieter.' },
      { q: 'Does mono lose quality?', a: 'You lose the left-right spread, but nothing else.' },
    ],
  }),
  a({
    slug: 'mono-to-stereo',
    title: 'Mono to Stereo Converter',
    params: { op: 'channels', value: 2, channels: true, action: 'Convert to stereo' },
    summary: 'Convert mono audio to two-channel stereo so it plays in both ears and meets upload requirements. No upload.',
    keywords: ['mono to stereo', 'stereo audio', 'two channel', 'dual mono', 'convert to stereo'],
    body: `Some players, editors and distribution services expect stereo files. A mono recording can play in only one ear on some setups. This tool copies the single channel to both left and right, producing standard two-channel stereo.

The sound is the same in both ears: it does not invent a fake stereo width, which would change the character of the recording.

If your file is already stereo, the first two channels are kept as they are.`,
    faq: [
      { q: 'Will it make my recording sound wider?', a: 'No. It creates identical left and right channels. For a moving effect, try the 8D Audio Converter.' },
      { q: 'Why does my mono file play in one ear?', a: 'Some players send mono to the left side only. A stereo copy fixes that.' },
    ],
  }),
  a({
    slug: 'audio-sample-rate-converter',
    title: 'Audio Sample Rate Converter',
    params: { op: 'samplerate', value: 44100, action: 'Resample' },
    summary: 'Change audio sample rate between 8 kHz and 96 kHz, such as 48000 to 44100 Hz. High-quality resampling, no upload.',
    keywords: ['sample rate converter', 'resample audio', '44100', '48000', 'hz', 'khz'],
    body: `The sample rate is how many times per second the sound was measured. Music CDs use 44,100 Hz, video and most phones use 48,000 Hz, telephone and speech-recognition systems often want 8,000 or 16,000 Hz.

Choose the new rate and press Resample. The browser's resampler filters the audio properly, so lowering the rate does not produce aliasing artifacts. Save as WAV to get an exact, uncompressed result for tools that check the rate strictly.

Raising the rate does not add detail that was not recorded, but it is sometimes needed to match a project's settings.`,
    faq: [
      { q: 'Which sample rate should I use?', a: '44,100 Hz for music, 48,000 Hz for video, 16,000 Hz for speech recognition and voice assistants.' },
      { q: 'Does resampling change the speed?', a: 'No. Speed and pitch stay the same; only the number of samples per second changes.' },
    ],
  }),
  a({
    slug: 'audio-joiner',
    title: 'Audio Joiner (Merge MP3 Files)',
    params: { op: 'join', action: 'Join files' },
    summary: 'Join several MP3, WAV, M4A or other audio files into one. Put them in order and download. Free, no upload.',
    keywords: ['audio joiner', 'merge mp3', 'join audio', 'combine audio', 'audio merger', 'concatenate'],
    body: `Combine several audio files into one continuous track. Add two or more files, put them in the right order with the arrow buttons and press Join files.

You can mix formats freely: an MP3 intro, a WAV recording and an M4A voice memo can all go into the same result. Files with different sample rates are converted to the highest one first, and mono parts are played in both ears when joined with stereo ones.

The pieces are joined back to back with no gap. To add a pause, record a few seconds of silence with the Voice Recorder or generate it with the White Noise Generator at a low setting.`,
    faq: [
      { q: 'How many files can I join?', a: 'As many as your device memory allows. Dozens of songs are fine on a normal laptop.' },
      { q: 'Is there a gap between parts?', a: 'No. Each file starts right where the previous one ends.' },
    ],
  }),
  a({
    slug: 'remove-silence-from-audio',
    title: 'Remove Silence from Audio',
    params: { op: 'silence', value: -45, kind: 'ends', action: 'Remove silence' },
    summary: 'Cut silence from the start and end of audio, or shorten long pauses throughout. Adjustable threshold, no upload.',
    keywords: ['remove silence', 'trim silence', 'cut pauses', 'silence remover', 'shorten pauses'],
    body: `Two modes cover most clean-up jobs. Silence at the start and end removes dead air before the first sound and after the last one, which is perfect for voice notes and samples. Long pauses everywhere shortens every gap longer than 0.4 seconds, tightening a lecture or podcast without touching the speech.

The threshold decides what counts as silence. -45 dB works for most recordings. If background noise is loud, raise it toward -35 dB; if soft words get cut, lower it toward -55 dB.

A short margin is kept around sounds so words do not start or end abruptly.`,
    faq: [
      { q: 'Some quiet words were removed. What do I change?', a: 'Lower the threshold, for example from -45 to -55 dB.' },
      { q: 'Does it remove background noise?', a: 'No. It removes quiet parts. Hum Remover can reduce mains hum.' },
    ],
  }),
  a({
    slug: 'bass-booster',
    title: 'Bass Booster',
    params: { op: 'bass', value: 8, action: 'Boost bass' },
    summary: 'Boost the bass of any song or audio file, in decibels. Deeper low end for headphones and small speakers. No upload.',
    keywords: ['bass booster', 'boost bass', 'bass boost mp3', 'more bass', 'low end'],
    body: `Small speakers and cheap earphones lose the low end. A bass boost lifts everything below about 150 Hz with a smooth shelf filter, so kick drums and bass lines come through without making vocals boomy.

Choose the boost in decibels: +6 is a noticeable lift, +10 to +12 is a heavy "bass boosted" sound. The result is normalized afterwards so the extra bass does not cause clipping. Negative values cut the bass instead, useful for thin voices recorded close to the microphone.

For brighter, clearer highs, try the Treble Booster.`,
    faq: [
      { q: 'How much bass boost is too much?', a: 'Above +12 dB most music starts to sound muddy and distorted on normal speakers.' },
      { q: 'Can I reduce bass instead?', a: 'Yes. Enter a negative number such as -6.' },
    ],
  }),
  a({
    slug: 'treble-booster',
    title: 'Treble Booster',
    params: { op: 'treble', value: 6, action: 'Boost treble' },
    summary: 'Boost or cut treble to make muffled audio clearer or harsh audio softer. Shelf filter above 4 kHz. No upload.',
    keywords: ['treble booster', 'boost treble', 'clearer audio', 'muffled audio fix', 'high frequencies'],
    body: `A recording made through clothing, a phone in a pocket or an old cassette often sounds muffled because the high frequencies were lost. Boosting the treble above about 4 kHz brings back clarity, consonants and cymbals.

Start with +4 to +6 dB. Large boosts also raise hiss, so more is not always better. Negative values do the opposite and soften harsh, sibilant recordings.

The result is normalized so it never clips.`,
    faq: [
      { q: 'Will it remove hiss?', a: 'No. Boosting treble makes hiss louder. Use a negative value to soften hiss at the cost of some clarity.' },
      { q: 'Which frequencies change?', a: 'Everything above roughly 4,000 Hz, with a smooth shelf.' },
    ],
  }),
  a({
    slug: 'vocal-remover',
    title: 'Vocal Remover (Karaoke Maker)',
    params: { op: 'vocals', action: 'Remove vocals' },
    summary: 'Remove or reduce vocals from stereo songs to make a karaoke track. Classic centre-cancel method, no upload.',
    keywords: ['vocal remover', 'karaoke maker', 'remove vocals', 'instrumental', 'acapella', 'karaoke'],
    body: `Most pop and rock songs are mixed with the lead vocal in the centre, equally loud in both speakers, while instruments are spread left and right. This tool subtracts one channel from the other, which cancels whatever is identical on both sides, usually the main voice.

It works best on studio recordings from the 1960s to today. Bass and kick drum are often also in the centre, so they get quieter too, and reverb on the voice may remain as a faint echo. Live recordings and mono files cannot be processed this way.

The result is an instrumental you can sing along to or practise over.`,
    faq: [
      { q: 'Why can I still hear some voice?', a: 'Reverb and backing vocals are often spread to the sides, so they survive. The method only removes what is exactly centred.' },
      { q: 'Does it work on mono songs?', a: 'No. It needs a stereo file with different left and right channels.' },
    ],
  }),
  a({
    slug: '8d-audio-converter',
    title: '8D Audio Converter',
    params: { op: '8d', value: 8, action: 'Make 8D audio' },
    summary: 'Turn any song into 8D audio that circles around your head. Choose the rotation speed. Best with headphones.',
    keywords: ['8d audio', '8d converter', '8d music', 'spatial audio', 'rotating audio', '16d'],
    body: `8D audio is the effect where music seems to move slowly around your head. It is made by panning the sound smoothly from one ear to the other and back in a constant cycle, with an equal-power curve so the volume stays steady as it moves.

Choose how many seconds a full circle takes. Eight seconds is the classic 8D speed; shorter feels dizzier, longer feels calmer. Listen with headphones: on speakers the effect mostly disappears.

For the full "8D" style, add the Reverb Effect afterwards to make the space feel bigger.`,
    faq: [
      { q: 'Do I need headphones?', a: 'Yes. The effect depends on each ear hearing a different level.' },
      { q: 'Is 8D audio the same as Dolby Atmos?', a: 'No. It is a simple stereo panning effect, not true 3D or surround sound.' },
    ],
  }),
  a({
    slug: 'echo-effect',
    title: 'Add Echo to Audio',
    params: { op: 'echo', value: 0.3, value2: 0.4, action: 'Add echo' },
    summary: 'Add an echo effect to voice or music. Set the delay and strength, preview and download. Free, no upload.',
    keywords: ['echo effect', 'add echo', 'delay effect', 'echo voice', 'audio echo'],
    body: `An echo repeats the sound after a short delay, each repeat quieter than the last, like shouting in a canyon. Set the delay between repeats (0.3 seconds is a natural slap-back, 0.6 seconds sounds like a large hall) and the strength, which controls how loud each repeat is compared with the one before.

The file gets a little longer so the last echoes can fade out instead of being cut off.

For a smooth, dense room sound rather than distinct repeats, use the Reverb Effect instead.`,
    faq: [
      { q: 'What is the difference between echo and reverb?', a: 'Echo is a few separate repeats you can count. Reverb is thousands of reflections blended into one smooth tail.' },
      { q: 'How many repeats are added?', a: 'Four, each one quieter by the strength you choose.' },
    ],
  }),
  a({
    slug: 'reverb-effect',
    title: 'Add Reverb to Audio',
    params: { op: 'reverb', value: 2.5, action: 'Add reverb' },
    summary: 'Add room or hall reverb to vocals and music. Choose the room size. Great for slowed and reverb edits. No upload.',
    keywords: ['reverb effect', 'add reverb', 'slowed and reverb', 'reverb vocals', 'hall reverb'],
    body: `Reverb makes a dry recording sound as if it was played in a room, hall or cathedral. Set the room size in seconds, which is how long the reverb tail takes to die away: 1 second is a small room, 2.5 seconds a concert hall, 5 seconds or more a huge stone space.

The effect uses convolution with a natural decaying response, mixed with the original so the words stay clear.

Combine it with the Audio Speed Changer at about 0.85 to make the popular "slowed and reverb" version of a song.`,
    faq: [
      { q: 'How do I make a slowed and reverb song?', a: 'First slow it to 0.8 to 0.85 with the Audio Speed Changer, then add reverb of 2.5 to 4 seconds here.' },
      { q: 'Can I remove reverb?', a: 'No. Removing reverb from a recording needs specialised AI tools.' },
    ],
  }),
  a({
    slug: 'hum-remover',
    title: 'Hum Remover (50 Hz and 60 Hz)',
    params: { op: 'hum', kind: '50', action: 'Remove hum' },
    summary: 'Remove electrical mains hum at 50 or 60 Hz and its harmonics from recordings, plus low rumble. No upload.',
    keywords: ['hum remover', 'remove hum', '50hz hum', '60hz hum', 'ground loop', 'buzz'],
    body: `A steady low buzz under a recording is usually mains hum: electrical interference at the frequency of the power grid, picked up through cables, guitar pickups or a ground loop. This tool cuts very narrow notches at that frequency and its next three harmonics, and removes rumble below 40 Hz, while leaving the rest of the sound almost untouched.

Choose 50 Hz if the recording was made in Europe, Asia, Africa or Australia, and 60 Hz for North and South America, South Korea, Taiwan and western Japan.

It does not remove hiss, wind or broadband noise.`,
    faq: [
      { q: 'Which frequency do I choose?', a: 'The power grid frequency where it was recorded: 50 Hz in most of the world, 60 Hz in the Americas.' },
      { q: 'The hum is still there. Why?', a: 'If the buzz is mostly high-pitched, it may come from higher harmonics or from noise that a notch filter cannot target.' },
    ],
  }),
  a({
    slug: 'audio-looper',
    title: 'Audio Looper (Repeat Audio)',
    params: { op: 'loop', value: 3, action: 'Repeat' },
    summary: 'Repeat a sound, song or beat several times in a row and save it as one file. Choose up to 100 repeats. No upload.',
    keywords: ['loop audio', 'repeat audio', 'audio looper', 'repeat mp3', 'extend song'],
    body: `Make a short sound play over and over in a single file. Loop a beat for practice, extend a short background track to fit a video, or repeat a meditation bell or white-noise clip for longer listening.

Enter how many times it should play. The copies are joined back to back with no gap, so a cleanly cut loop stays seamless. The result is capped at one hour.

For music that does not loop perfectly, cut it first with the MP3 Cutter at the start of a bar and the start of the next bar.`,
    faq: [
      { q: 'Will there be a click between repeats?', a: 'Only if the clip itself starts and ends at different levels. Trim at quiet points, or use short fades.' },
      { q: 'What is the maximum length?', a: 'One hour of audio in total.' },
    ],
  }),
  a({
    slug: 'audio-splitter',
    title: 'Audio Splitter',
    params: { op: 'split', value: 30, action: 'Split' },
    summary: 'Split a long audio file into equal parts of the length you choose. Download each part or all as ZIP. No upload.',
    keywords: ['audio splitter', 'split audio', 'split mp3', 'cut into parts', 'chunk audio'],
    body: `Break a long recording into equal pieces. Useful for WhatsApp and Telegram limits, for upload services that cap the length, for speech-to-text tools that accept short clips, and for audiobooks you want in chapters of a fixed size.

Enter the length of each piece in seconds, for example 60 for one-minute parts or 600 for ten-minute parts. The last piece contains whatever is left. Each part is numbered in order and can be downloaded on its own or together as a ZIP file.

To cut at exact custom times instead, use the MP3 Cutter.`,
    faq: [
      { q: 'How many parts can I make?', a: 'Up to 200 at a time. Choose a longer piece length for very long files.' },
      { q: 'Are the parts numbered?', a: 'Yes, as part01, part02 and so on, so they sort in order.' },
    ],
  }),
  a({
    slug: 'audio-info',
    title: 'Audio File Info (Metadata Viewer)',
    params: { op: 'info' },
    summary: 'See the duration, codec, bitrate, sample rate, channels and tags of any audio file. Instant and private.',
    keywords: ['audio info', 'audio metadata', 'bitrate checker', 'sample rate', 'mp3 tags', 'mediainfo'],
    body: `Find out exactly what is inside an audio file before you upload, edit or archive it. Drop the file and the viewer reads its container format, codec, duration, sample rate, number of channels, average bitrate, file size and any title, artist and album tags.

This answers common questions quickly: is this really a 320 kbps MP3, is the recording mono or stereo, was it recorded at 44.1 or 48 kHz, and why is the file so large.

Only the file header and a few hundred packets are read, so even big files are analysed in a moment.`,
    faq: [
      { q: 'Can it tell if an MP3 is a fake 320 kbps?', a: 'It shows the real average bitrate. A file upscaled from a low bitrate will still say 320, so trust your ears too.' },
      { q: 'Can I edit the tags?', a: 'Not yet. This tool only reads them.' },
    ],
  }),
  a({
    slug: 'audio-waveform-generator',
    title: 'Audio Waveform Image Generator',
    params: { op: 'waveform', action: 'Draw waveform' },
    summary: 'Turn any song or recording into a waveform PNG image in the colour you choose. For covers, posts and prints.',
    keywords: ['waveform generator', 'audio waveform', 'sound wave image', 'waveform png', 'soundwave art'],
    body: `Draw the shape of a sound as a clean image. The waveform shows loud and quiet moments across the whole file: a song's drops and choruses, a speech's sentences, a heartbeat or a baby's first words.

Pick a colour and press Draw waveform to get a 1600 by 400 pixel PNG with a transparent background. Use it in podcast cover art, social posts, video overlays, or as the base for a personalised soundwave print or tattoo design.

The picture is drawn from the actual samples, so it is a true picture of your recording.`,
    faq: [
      { q: 'Is the background transparent?', a: 'Yes. The PNG has a transparent background so it sits on any colour.' },
      { q: 'Can I choose the size?', a: 'The image is 1600 by 400 pixels, which scales well for print and screens.' },
    ],
  }),
  gen({
    slug: 'voice-recorder',
    title: 'Online Voice Recorder',
    params: { op: 'record', to: 'mp3', action: 'Record' },
    summary: 'Record your voice with your microphone and save it as MP3, WAV or M4A. Free, no sign-up, nothing uploaded.',
    keywords: ['voice recorder', 'online recorder', 'record audio', 'microphone recorder', 'record voice mp3'],
    body: `Record a voice note, a podcast take, a song idea or a message straight from your browser. Choose a format, press Start recording and allow the microphone when the browser asks. Press Stop and save when you are done and the recording appears on the page to play back and download.

Echo cancellation and noise suppression are turned on, which helps on laptop microphones. The recording stays on your device: it is never sent to a server, even while you record.

Afterwards you can trim it with the Audio Trimmer or make it louder with Normalize Audio.`,
    faq: [
      { q: 'Is there a time limit?', a: 'No fixed limit. Very long recordings use more memory, so save every hour or so.' },
      { q: 'The browser did not ask for the microphone.', a: 'Click the microphone or lock icon in the address bar and allow access, then try again.' },
    ],
  }),
  gen({
    slug: 'tone-generator',
    title: 'Tone Generator (Frequency Sound)',
    params: { op: 'tone', value: 440, value2: 5, to: 'wav', action: 'Generate tone' },
    summary: 'Generate a pure tone at any frequency from 1 to 22,000 Hz: sine, square, sawtooth or triangle. Download WAV or MP3.',
    keywords: ['tone generator', 'frequency generator', '440 hz', 'sine wave', 'test tone', 'hz sound'],
    body: `Create a test tone at the exact frequency you need. Enter a frequency in hertz, pick a wave shape and length, and press Generate tone to hear it and download it.

Common uses: 440 Hz to tune instruments, 1,000 Hz as a standard audio test tone, low frequencies such as 50 Hz to check subwoofers, very high ones to test your hearing range, and square or sawtooth waves for synthesiser and electronics experiments.

The tone has short fades at both ends so it does not click. Keep the volume low when testing high frequencies.`,
    faq: [
      { q: 'What frequency is the note A?', a: 'A4, the tuning standard, is 440 Hz. Middle C is about 261.6 Hz.' },
      { q: 'Can my speakers play 20 Hz?', a: 'Most laptop and phone speakers cannot reproduce much below 100 Hz. Use headphones or a subwoofer.' },
    ],
  }),
  gen({
    slug: 'white-noise-generator',
    title: 'White, Pink and Brown Noise Generator',
    params: { op: 'noise', value2: 60, to: 'mp3', action: 'Generate noise' },
    summary: 'Generate white, pink or brown noise up to 10 minutes long for sleep, focus, masking or audio testing. Download free.',
    keywords: ['white noise', 'pink noise', 'brown noise', 'noise generator', 'sleep sound', 'focus sound'],
    body: `Noise with no tune or rhythm masks distracting sounds and helps many people sleep and concentrate. White noise has equal energy at every frequency and sounds like a hiss. Pink noise is softer, like steady rain. Brown noise is deeper still, like a distant waterfall or the rumble inside a plane.

Choose the colour and a length of up to ten minutes, then download it as an MP3 or WAV. For longer listening, loop the file in your player or with the Audio Looper.

Pink noise is also the standard signal for setting up and measuring speakers.`,
    faq: [
      { q: 'Which noise is best for sleep?', a: 'Many people prefer pink or brown noise because they are less harsh than white noise. Try all three.' },
      { q: 'Can I make it longer than 10 minutes?', a: 'Generate 10 minutes and repeat it with the Audio Looper.' },
    ],
  }),
  a({
    slug: 'voice-changer',
    title: 'Voice Changer',
    params: { op: 'voice', kind: 'robot', action: 'Change voice' },
    summary: 'Change your voice with 10 effects: chipmunk, deep, robot, alien, monster, telephone and more. Record or upload. Free.',
    keywords: ['voice changer', 'voice effects', 'change my voice', 'funny voice', 'voice modulator', 'voice filter'],
    body: `Record yourself with the microphone or drop any audio or video file, pick a voice and download the result. There are ten effects: Chipmunk, Kid, Deep voice, Giant, Robot, Alien, Monster, Telephone, Old radio and Cave echo.

The pitch effects raise or lower your voice without changing its speed, so you still sound natural, just higher or lower. Robot and Alien add a metallic ring, Telephone and Old radio squeeze the sound into a narrow band, and Cave adds echo and reverb.

Use it for pranks, TikTok and Reels voiceovers, game characters, podcasts, or to hide your real voice in a recording you share.`,
    faq: [
      { q: 'Can I record directly?', a: 'Yes. Allow microphone access and press Start recording, or drop a file you already have.' },
      { q: 'Does it work on video files?', a: 'Yes. The sound track of MP4, MOV and WebM videos is used, and you get an audio file back.' },
    ],
  }),
  a({
    slug: 'chipmunk-voice-changer',
    title: 'Chipmunk Voice Changer',
    params: { op: 'voice', kind: 'chipmunk', action: 'Make chipmunk voice' },
    summary: 'Make any voice sound like a chipmunk: high, squeaky and fast-sounding, without changing the length. Record or upload.',
    keywords: ['chipmunk voice', 'chipmunk voice changer', 'high pitch voice', 'squeaky voice', 'helium voice'],
    body: `The chipmunk effect raises the pitch of a voice by nearly an octave, the cartoon squeak everyone recognises. Unlike speeding up the recording, this keeps the timing the same, so it lines up with your video.

Record yourself or drop an audio or video file, then download the squeaky version as an MP3 for TikTok, Reels, birthday messages and pranks. Switch to another voice in the menu to compare.`,
    faq: [
      { q: 'Will the video stay in sync?', a: 'Yes. The pitch changes but the length does not, so it still matches the original video.' },
      { q: 'Can I make it even higher?', a: 'Try the Kid voice for a milder version, or run the result through again for an extreme squeak.' },
    ],
  }),
  a({
    slug: 'deep-voice-changer',
    title: 'Deep Voice Changer',
    params: { op: 'voice', kind: 'deep', action: 'Make voice deeper' },
    summary: 'Make your voice deeper and lower like a movie trailer or radio host. Record or upload any audio. Free, no upload.',
    keywords: ['deep voice', 'deep voice changer', 'lower voice pitch', 'make voice deeper', 'bass voice', 'movie trailer voice'],
    body: `Lower the pitch of any voice for a rich, deep sound with extra bass, the style of movie trailers, late-night radio and villains. Pick Giant or Monster in the menu for even lower, larger-than-life voices.

The effect keeps the speed of the recording, so lip movements in a video still match. Record with the microphone or drop a voice note, podcast clip or video.`,
    faq: [
      { q: 'How much lower does it go?', a: 'Deep voice is about five semitones lower, Giant about nine, and Monster about ten with added grit.' },
      { q: 'Can I use it to hide my voice?', a: 'It makes a voice much harder to recognise, but it is not a guarantee of anonymity.' },
    ],
  }),
  a({
    slug: 'robot-voice-changer',
    title: 'Robot Voice Changer',
    params: { op: 'voice', kind: 'robot', action: 'Make robot voice' },
    summary: 'Turn any voice into a metallic robot voice in seconds. Record with your mic or upload a file. Free, private.',
    keywords: ['robot voice', 'robot voice changer', 'robotic voice', 'dalek voice', 'metallic voice', 'ai robot voice'],
    body: `The robot effect mixes your voice with a low hum, a technique called ring modulation that sci-fi films have used for decades. The result sounds metallic and mechanical while staying easy to understand.

Record a line or drop a file, download the robot version and use it for games, videos, school projects or announcements. Try the Alien voice for a higher, stranger version.`,
    faq: [
      { q: 'How is the robot sound made?', a: 'Your voice is multiplied by a 48 Hz tone (ring modulation), which gives it a buzzing, metallic character.' },
      { q: 'Can I turn text into a robot voice?', a: 'Yes. Make speech with the Text to Speech tool, then run the file through this changer.' },
    ],
  }),
];
