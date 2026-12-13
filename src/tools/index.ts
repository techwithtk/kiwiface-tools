import { developerTools } from './developer';
import { imageTools } from './image';
import { pdfTools } from './pdf';
import { unitTools } from './conv/units';
import { calcTools } from './calc';
import { textTools } from './text';
import { colorTools } from './color';
import { qrTools } from './qr';
import { randomTools } from './random';
import { videoTools } from './video';
import { aiTools } from './ai';
import { photoTools } from './photo';
import { creatorTools } from './creator';
import { studioTools } from './studio';
import { audioTools } from './audio';
import { ocrTools } from './ocr';
import { speechTools } from './speech';
import { validateRegistry } from './validate';
import type { CategoryId, ToolDef } from './types';
import type { SearchEntry } from '../lib/search';

export const tools: ToolDef[] = [...pdfTools, ...imageTools, ...aiTools, ...photoTools, ...creatorTools, ...studioTools, ...videoTools, ...audioTools, ...ocrTools, ...speechTools, ...unitTools, ...calcTools, ...textTools, ...colorTools, ...qrTools, ...randomTools, ...developerTools];
validateRegistry(tools);

const bySlug = new Map(tools.map((t) => [t.slug, t]));
export const toolBySlug = (slug: string) => bySlug.get(slug);
export const toolsIn = (cat: CategoryId) => tools.filter((t) => t.category === cat);

export const searchEntries = (): SearchEntry[] =>
  tools.map(({ slug, title, category, summary, keywords, accepts }) => ({ slug, title, category, summary, keywords, accepts }));
