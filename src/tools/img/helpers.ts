import type { ToolDef } from '../types';

type Def = Omit<ToolDef, 'category' | 'engine'> & { engine?: ToolDef['engine'] };

export const img = (d: Def): ToolDef => ({ category: 'image', engine: 'image', accepts: ['image/'], ...d });

export const LOCAL = 'Everything happens in your browser: your images are never uploaded, so it is safe for private photos, IDs and client work.';
