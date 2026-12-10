import type { ToolDef } from '../types';

type Def = Omit<ToolDef, 'category' | 'engine'> & { engine?: ToolDef['engine'] };

export const dev = (d: Def): ToolDef => ({ category: 'developer', engine: 'text-transform', ...d });

export const TEXT_FILES = ['.txt', 'text/plain'];
