import type { FaqItem, ToolDef } from './types';

const STT_LOCAL = 'Transcription runs on your device with OpenAI Whisper, an open-source speech recognition model, through Transformers.js. The first time, the model (80 MB for Fast, 250 MB for Accurate) downloads from Hugging Face and is kept in your browser; after that it works offline. Your recording is never uploaded, which matters for interviews, meetings, medical notes and anything confidential. A computer with a recent Chrome or Edge uses the graphics card and is much faster.';
const TTS_LOCAL = 'Speech is generated on your device with Kokoro, an open-source text-to-speech model (Apache 2.0 licence), so your text is never sent to a server and you may use the audio for any purpose, including commercial videos. The voice model, about 92 MB, downloads from Hugging Face the first time and is then kept in your browser for offline use.';
const AV = ['audio/', 'video/', '.mp3', '.wav', '.m4a', '.aac', '.ogg', '.opus', '.flac', '.webm', '.mp4', '.mov', '.mkv'];
const FAQ_STT_PRIVATE: FaqItem = { q: 'Is my audio uploaded?', a: 'No. The audio is decoded and transcribed on your device. Only the AI model is downloaded, once.' };
const FAQ_STT_SPEED: FaqItem = { q: 'How long does it take?', a: 'With a graphics card, an hour of audio takes a few minutes. On a CPU only, expect roughly real time with Fast, slower with Accurate.' };

type Def = Omit<ToolDef, 'category' | 'engine' | 'accepts' | 'body' | 'faq'> & { body: string; faq: FaqItem[]; accepts?: string[] };
function stt(t: Def): ToolDef {
  return { ...t, category: 'speech', engine: 'speech', accepts: t.params.input === 'mic' ? undefined : t.accepts ?? AV, body: `${t.body}\n\n${STT_LOCAL}`, faq: [...t.faq, FAQ_STT_PRIVATE, FAQ_STT_SPEED] };
}
function tts(t: Def): ToolDef {
  return { ...t, category: 'speech', engine: 'speech', body: `${t.body}\n\n${TTS_LOCAL}`, faq: [...t.faq, { q: 'Can I use the audio commercially?', a: 'Yes. The Kokoro model is Apache 2.0 licensed and the audio you create is yours to use.' }, { q: 'Is my text sent anywhere?', a: 'No. The voice is generated on your device.' }] };
}

const general: ToolDef[] = [
  stt({
    slug: 'audio-to-text',
    title: 'Audio to Text (Speech to Text)',
    params: { task: 'stt', action: 'Transcribe' },
    summary: 'Transcribe audio to text with free on-device AI (Whisper). 30+ languages, timestamps, SRT. No upload, no sign-up.',
    keywords: ['audio to text', 'speech to text', 'transcribe audio', 'transcription', 'whisper', 'convert audio to text'],
    body: `Turn recorded speech into text: interviews, lectures, meetings, podcasts, voice notes and phone calls. Drop an audio or video file, pick the spoken language (or let it detect automatically) and press Transcribe. Text appears part by part as it is recognised.

Switch between plain text with paragraphs, text with timestamps, and SRT or VTT subtitles, then copy or download. Fast is good for clear speech in widely spoken languages; Accurate handles accents, noise and less common languages better.

Whisper adds punctuation and capital letters automatically, so the text is ready to read and edit.`,
    faq: [
      { q: 'Which languages are supported?', a: 'More than 30 in the menu, including English, Hindi, Urdu, Arabic, Spanish, Chinese and Japanese. Automatic detection works for most of them.' },
      { q: 'Can it tell who is speaking?', a: 'No. Speaker labels are not added; the text is one continuous transcript.' },
    ],
  }),
  stt({
    slug: 'mp3-to-text',
    title: 'MP3 to Text Converter',
    params: { task: 'stt', action: 'Transcribe' },
    summary: 'Convert MP3 recordings to text with free AI transcription that runs in your browser. Timestamps and SRT too.',
    keywords: ['mp3 to text', 'mp3 transcription', 'transcribe mp3', 'mp3 speech to text', 'convert mp3 to text'],
    accepts: ['audio/mpeg', '.mp3', ...AV],
    body: `MP3 is the usual format for podcasts, recorded calls, dictaphone files and lecture recordings. Drop the MP3 file, choose the language and press Transcribe to get the spoken words as text.

The transcript is split at natural pauses so long recordings are processed in parts, and you can watch the text grow as it is recognised. When it is finished, download it as a TXT file, as timestamped text, or as SRT subtitles.

Other formats such as M4A, WAV and OGG work here too.`,
    faq: [
      { q: 'Is there a length limit?', a: 'No fixed limit. Recordings of several hours work, limited only by your device memory.' },
      { q: 'Does it add punctuation?', a: 'Yes. Whisper writes sentences with punctuation and capital letters.' },
    ],
  }),
  stt({
    slug: 'video-to-text',
    title: 'Video to Text (Transcribe Video)',
    params: { task: 'stt', action: 'Transcribe' },
    summary: 'Transcribe the speech in MP4, MOV and WebM videos to text with on-device AI. Download TXT, SRT or VTT. No upload.',
    keywords: ['video to text', 'transcribe video', 'mp4 to text', 'video transcription', 'youtube video to text'],
    accepts: ['video/', '.mp4', '.mov', '.webm', '.mkv', ...AV],
    body: `Get a written transcript of any video you have on your device: a recorded meeting, a lecture, a vlog, a webinar or a screen recording. Drop the video, choose the language and press Transcribe. The sound track is extracted and transcribed, with nothing uploaded.

Use the transcript to write notes or blog posts, to search inside a long recording, or to make subtitles. Switch to SRT or VTT to download a caption file that lines up with the video.

For a video file you downloaded from a website, make sure you have the right to use it.`,
    faq: [
      { q: 'Can I paste a YouTube link?', a: 'No. Drop a video file that is saved on your device.' },
      { q: 'Which video formats work?', a: 'MP4, MOV, WebM and most MKV files, as long as the browser can decode their sound.' },
    ],
  }),
  stt({
    slug: 'voice-to-text',
    title: 'Voice to Text (Dictation)',
    params: { task: 'stt', input: 'mic', action: 'Transcribe' },
    summary: 'Speak into your microphone and get the text. Free AI dictation in 30+ languages that never sends your voice online.',
    keywords: ['voice to text', 'dictation', 'speech to text online', 'talk to text', 'voice typing'],
    body: `Dictate instead of typing. Press Start speaking, allow the microphone, say what you want to write, then press Stop and transcribe. The text appears with punctuation, ready to copy into an email, a document or a chat.

It suits notes, drafts, messages and ideas you want to capture quickly. Unlike most voice typing services, your voice is never sent to a cloud server; the whole recognition happens on your device.

For long sessions, speak in natural sentences with short pauses. Choose your language for the best accuracy.`,
    faq: [
      { q: 'Does it type live while I speak?', a: 'No. It transcribes when you press Stop. That gives better accuracy than live captions.' },
      { q: 'The microphone is not working.', a: 'Click the lock or microphone icon in the address bar, allow the microphone, and reload the page.' },
    ],
  }),
  stt({
    slug: 'subtitle-generator',
    title: 'Subtitle Generator (SRT and VTT)',
    params: { task: 'stt', output: 'srt', action: 'Make subtitles' },
    summary: 'Generate SRT or VTT subtitles from any video or audio with on-device AI. Timed captions in 30+ languages, no upload.',
    keywords: ['subtitle generator', 'srt generator', 'auto subtitles', 'caption generator', 'vtt', 'generate subtitles'],
    accepts: ['video/', '.mp4', '.mov', '.webm', '.mkv', ...AV],
    body: `Make timed subtitles for a video automatically. Drop the video, choose the language and press Make subtitles. Each line gets start and end times, and long sentences are split into readable two-line captions.

Download SRT for YouTube, Premiere Pro, DaVinci Resolve, CapCut and most players, or VTT for web video players. You can tick Translate into English to create English subtitles for a video in another language.

Check the subtitles once before publishing: names and technical terms are the most common mistakes.`,
    faq: [
      { q: 'How do I add the SRT file to YouTube?', a: 'In YouTube Studio open the video, choose Subtitles, Add language, then Upload file and pick the SRT.' },
      { q: 'Can I burn the subtitles into the video?', a: 'Not with this tool. It creates a separate subtitle file that players show on top of the video.' },
    ],
  }),
  stt({
    slug: 'audio-translator',
    title: 'Translate Audio to English',
    params: { task: 'stt', translate: true, action: 'Translate' },
    summary: 'Translate speech in 30+ languages into English text or subtitles with on-device AI. Audio and video, no upload.',
    keywords: ['translate audio', 'audio translator', 'speech translation', 'translate video to english', 'foreign audio to english'],
    body: `Understand recordings in a language you do not speak. Drop an audio or video file, optionally pick its language, and press Translate. Whisper listens to the original speech and writes it directly in English.

The result can be read as text, with timestamps, or downloaded as SRT and VTT subtitles to show English captions on a foreign-language video.

Translation goes into English only. For a transcript in the original language, use Audio to Text instead.`,
    faq: [
      { q: 'Can it translate into other languages than English?', a: 'No. Whisper translates from many languages into English only.' },
      { q: 'How good is the translation?', a: 'It captures meaning well for clear speech. Use Accurate for better translations of less common languages.' },
    ],
  }),
];

const LANGS: [string, string, 'base' | 'small', string][] = [
  ['hi', 'Hindi', 'small', 'Hindi is transcribed in Devanagari script, ready to paste into documents and messages.'],
  ['ur', 'Urdu', 'small', 'Urdu is written out in Urdu script, right to left. Much spoken Urdu and Hindi overlaps; choose the one matching the script you want.'],
  ['ar', 'Arabic', 'base', 'Modern Standard Arabic is recognised best; strong dialects are transcribed with more mistakes.'],
  ['es', 'Spanish', 'base', 'Spanish from Spain and Latin America are both recognised, including accents and ñ.'],
  ['fr', 'French', 'base', 'French from France, Belgium, Switzerland, Canada and Africa is recognised, with correct accents.'],
  ['de', 'German', 'base', 'German is transcribed with umlauts and capitalised nouns.'],
  ['pt', 'Portuguese', 'base', 'Brazilian and European Portuguese are both recognised.'],
  ['ru', 'Russian', 'base', 'Russian is transcribed in Cyrillic with punctuation.'],
  ['ja', 'Japanese', 'base', 'Japanese is written with kanji, hiragana and katakana as a native writer would.'],
  ['zh', 'Chinese', 'base', 'Mandarin is transcribed in Chinese characters; Cantonese is recognised less accurately.'],
  ['ko', 'Korean', 'base', 'Korean is transcribed in Hangul with spacing between words.'],
  ['bn', 'Bengali', 'small', 'Bengali (Bangla) is transcribed in Bengali script. Use clear recordings for the best accuracy.'],
  ['ta', 'Tamil', 'small', 'Tamil is transcribed in Tamil script. Clear speech without background music gives the best results.'],
  ['tr', 'Turkish', 'base', 'Turkish is transcribed with its special letters such as ğ, ş and ı.'],
  ['id', 'Indonesian', 'base', 'Indonesian is recognised well, including everyday conversational speech.'],
  ['it', 'Italian', 'base', 'Italian is transcribed with correct accents and punctuation.'],
];

const perLanguage: ToolDef[] = LANGS.map(([code, name, model, note]) => stt({
  slug: `${name.toLowerCase()}-speech-to-text`,
  title: `${name} Speech to Text`,
  params: { task: 'stt', lang: code, model, action: 'Transcribe' },
  summary: `Transcribe ${name} audio and video to text with free on-device AI. Timestamps and subtitles included. No upload, no sign-up.`,
  keywords: [`${name.toLowerCase()} speech to text`, `${name.toLowerCase()} transcription`, `${name.toLowerCase()} audio to text`, `${name.toLowerCase()} voice to text`, 'transcribe'],
  body: `Convert spoken ${name} into written text. Drop a recording, voice note or video, check that ${name} is selected and press Transcribe. ${note}

This page starts with the ${model === 'small' ? 'Accurate' : 'Fast'} model, which suits ${name} well${model === 'small' ? ', because smaller models make many more mistakes in this language' : ''}. You can switch models at any time. Tick Translate into English if you would rather read an English version.

Download the result as text, as text with timestamps, or as SRT and VTT subtitles for videos.`,
  faq: [
    { q: `How accurate is ${name} transcription?`, a: `Clear ${name} speech with little background noise is transcribed with few mistakes. Music, crosstalk and strong accents lower accuracy.` },
    { q: `Can it handle ${name} mixed with English?`, a: 'Mostly. Whisper writes English words that appear in the speech, though it may sometimes transliterate them.' },
  ],
}));

const ttsTools: ToolDef[] = [
  tts({
    slug: 'text-to-speech',
    title: 'Text to Speech (Natural AI Voices)',
    params: { task: 'tts', action: 'Generate speech' },
    summary: 'Turn text into natural-sounding speech with free AI voices that run in your browser. Download MP3 or WAV. No sign-up.',
    keywords: ['text to speech', 'tts', 'read text aloud', 'ai voice', 'text to voice', 'natural voice'],
    body: `Paste text, choose a voice and press Generate speech to hear it read in a natural, human-sounding voice. Nine English voices are available, American and British, female and male, and you can make the speech slower or faster.

Use it for video voice-overs, narrated slides, audiobook drafts, e-learning, accessibility, or simply to listen to an article. Up to 5,000 characters are read at a time; long texts are spoken sentence by sentence with natural pauses.

When it is ready, play it on the page and download it as MP3 or WAV.`,
    faq: [
      { q: 'Which languages are supported?', a: 'English, in American and British accents. Other languages are not supported by this voice model yet.' },
      { q: 'How long can the text be?', a: 'Up to 5,000 characters per run, about four minutes of speech. Run it again for the next part.' },
    ],
  }),
  tts({
    slug: 'text-to-mp3',
    title: 'Text to MP3 Converter',
    params: { task: 'tts', to: 'mp3', action: 'Convert to MP3' },
    summary: 'Convert text to an MP3 audio file with a natural AI voice. Free, private and done in your browser.',
    keywords: ['text to mp3', 'text to audio', 'convert text to mp3', 'tts mp3', 'text to audio file'],
    body: `Need an audio file rather than live reading? Paste your text, choose a voice and speed, and press Convert to MP3. The speech is generated on your device and saved as an MP3 you can put in a video editor, a podcast, a presentation or a phone.

MP3 is small and plays everywhere. Choose WAV instead if your editing software prefers uncompressed audio.

For best results, write numbers and abbreviations the way they should be spoken, for example "twenty twenty-six" or "doctor".`,
    faq: [
      { q: 'Can I change the pronunciation of a word?', a: 'Write it the way it sounds. For example, spell a brand name phonetically.' },
      { q: 'What bitrate is the MP3?', a: 'High quality, suitable for narration in videos and podcasts.' },
    ],
  }),
  tts({
    slug: 'ai-voice-generator',
    title: 'AI Voice Generator',
    params: { task: 'tts', voice: 'am_michael', action: 'Generate voice' },
    summary: 'Generate realistic AI voice-overs for videos, ads and presentations. Free voices, commercial use allowed, no sign-up.',
    keywords: ['ai voice generator', 'voice over generator', 'ai narrator', 'free voice over', 'youtube voice'],
    body: `Create voice-overs without a microphone. Write your script, pick one of nine American or British voices and a speaking speed, and generate a clean narration track in seconds. It suits YouTube and TikTok videos, explainer animations, product demos, ads and training material.

Because the model is open source under the Apache 2.0 licence, there is no subscription, no character credit system and no watermark, and you may use the result commercially.

Tip: short sentences and commas give the voice natural pauses. Generate a few versions with different voices to pick the best fit.`,
    faq: [
      { q: 'Can I clone my own voice?', a: 'No. Only the nine built-in voices are available.' },
      { q: 'Is there a watermark?', a: 'No. The audio file is clean and yours to use.' },
    ],
  }),
  tts({
    slug: 'british-text-to-speech',
    title: 'British Accent Text to Speech',
    params: { task: 'tts', voice: 'bf_emma', action: 'Generate speech' },
    summary: 'Read text aloud in a natural British English accent with free AI voices. Female and male voices, MP3 or WAV download.',
    keywords: ['british text to speech', 'uk accent tts', 'british voice', 'english accent voice generator'],
    body: `Hear your text in a British English accent. Emma and Isabella are female voices, George and Fable are male; American voices are also in the menu. British voices are popular for documentaries, audiobooks, language learning and narration with a calm, formal tone.

Paste up to 5,000 characters, adjust the speed and press Generate speech. Spelling does not change the accent, but British spellings such as "colour" keep the text consistent.

Download the result as MP3 or WAV for any project.`,
    faq: [
      { q: 'Which British voices are there?', a: 'Emma and Isabella (female) and George and Fable (male).' },
      { q: 'Can it do Scottish or Irish accents?', a: 'No. The British voices use a standard southern English accent.' },
    ],
  }),
];

export const speechTools: ToolDef[] = [...general, ...perLanguage, ...ttsTools];
