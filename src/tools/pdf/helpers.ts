import type { ToolDef } from '../types';

type Def = Omit<ToolDef, 'category' | 'engine'> & { engine?: ToolDef['engine'] };

export const PDF_ACCEPTS = ['application/pdf', '.pdf'];

export const pdf = (d: Def): ToolDef => ({ category: 'pdf', engine: 'pdf', accepts: PDF_ACCEPTS, ...d });

export const PRIVATE = 'Your files never leave your device. Everything runs in your browser, so it is safe for contracts, bank statements, medical records and anything else you would not upload to a stranger\'s server. It also works offline once the page has loaded.';
