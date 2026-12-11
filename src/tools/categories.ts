import type { CategoryId } from './types';

export interface Category { id: CategoryId; name: string; description: string; icon: string }

export const CATEGORIES: Category[] = [
  { id: 'pdf', name: 'PDF', description: 'Merge, split, compress and edit PDFs.', icon: '📄' },
  { id: 'image', name: 'Images', description: 'Convert, compress, resize and edit images.', icon: '🖼️' },
  { id: 'converter', name: 'Converters', description: 'Convert length, weight, temperature, volume, data and more.', icon: '📐' },
  { id: 'calculator', name: 'Calculators', description: 'Percentages, money, health, dates and maths.', icon: '🧮' },
  { id: 'text', name: 'Text', description: 'Count, clean, sort, encode and style text.', icon: '✍️' },
  { id: 'color', name: 'Colors', description: 'Convert colour codes, check contrast and build palettes.', icon: '🎨' },
  { id: 'qr', name: 'QR & Barcodes', description: 'Create and read QR codes and barcodes.', icon: '🔳' },
  { id: 'random', name: 'Random Generators', description: 'Random numbers, dice, coin flips, name pickers, teams and lottery numbers.', icon: '🎲' },
  { id: 'developer', name: 'Developer', description: 'Format, convert, encode and hash data.', icon: '🛠️' },
];
