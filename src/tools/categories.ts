import type { CategoryId } from './types';

export interface Category { id: CategoryId; name: string; description: string; icon: string }

export const CATEGORIES: Category[] = [
  { id: 'pdf', name: 'PDF', description: 'Merge, split, compress and edit PDFs.', icon: '📄' },
  { id: 'image', name: 'Images', description: 'Convert, compress, resize and edit images.', icon: '🖼️' },
  { id: 'converter', name: 'Converters', description: 'Convert length, weight, temperature, volume, data and more.', icon: '📐' },
  { id: 'calculator', name: 'Calculators', description: 'Percentages, money, health, dates and maths.', icon: '🧮' },
  { id: 'developer', name: 'Developer', description: 'Format, convert, encode and hash data.', icon: '🛠️' },
];
