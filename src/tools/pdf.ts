import { pageTools } from './pdf/pages';
import { convertTools } from './pdf/convert';
import type { ToolDef } from './types';

export const pdfTools: ToolDef[] = [...pageTools, ...convertTools];
