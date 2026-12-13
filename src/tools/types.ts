import type { EngineId } from '../engines/ids';

export type CategoryId = 'pdf' | 'image' | 'developer' | 'converter' | 'calculator' | 'text' | 'color' | 'qr' | 'random' | 'video' | 'ai' | 'audio' | 'ocr' | 'speech' | 'creator';

export interface FaqItem { q: string; a: string }

export interface ToolDef {
  slug: string;
  title: string;
  category: CategoryId;
  engine: EngineId;
  params: Record<string, unknown>;
  summary: string;
  body: string;
  faq: FaqItem[];
  keywords: string[];
  accepts?: string[];
}
