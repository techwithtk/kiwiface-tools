import type { CategoryId } from './types';

export interface Category { id: CategoryId; name: string; description: string; icon: string }

export const CATEGORIES: Category[] = [
  { id: 'pdf', name: 'PDF', description: 'Merge, split, compress and edit PDFs.', icon: '📄' },
  { id: 'image', name: 'Images', description: 'Convert, compress, resize and edit images.', icon: '🖼️' },
  { id: 'ai', name: 'AI Images', description: 'Generate pictures from text, remove backgrounds, upscale photos and make depth maps, all on your device.', icon: '✨' },
  { id: 'creator', name: 'Creator Tools', description: 'Make memes, YouTube thumbnails, Reels and Shorts, captioned videos and hashtags for social media, free and without a watermark.', icon: '🎥' },
  { id: 'video', name: 'Video', description: 'Convert, compress, trim, resize and mute videos, or turn them into GIFs and MP3s.', icon: '🎬' },
  { id: 'audio', name: 'Audio', description: 'Convert, cut, join and edit audio, boost volume or bass, remove vocals and record your voice.', icon: '🎧' },
  { id: 'speech', name: 'Speech AI', description: 'Transcribe audio and video to text, make subtitles, translate speech and turn text into natural voices, all on your device.', icon: '🗣️' },
  { id: 'ocr', name: 'Image to Text (OCR)', description: 'Copy text out of photos, screenshots and scanned PDFs in 39 languages, all on your device.', icon: '🔍' },
  { id: 'converter', name: 'Converters', description: 'Convert length, weight, temperature, volume, data and more.', icon: '📐' },
  { id: 'calculator', name: 'Calculators', description: 'Percentages, money, health, dates and maths.', icon: '🧮' },
  { id: 'text', name: 'Text', description: 'Count, clean, sort, encode and style text.', icon: '✍️' },
  { id: 'color', name: 'Colors', description: 'Convert colour codes, check contrast and build palettes.', icon: '🎨' },
  { id: 'qr', name: 'QR & Barcodes', description: 'Create and read QR codes and barcodes.', icon: '🔳' },
  { id: 'random', name: 'Random Generators', description: 'Random numbers, dice, coin flips, name pickers, teams and lottery numbers.', icon: '🎲' },
  { id: 'developer', name: 'Developer', description: 'Format, convert, encode and hash data.', icon: '🛠️' },
];
