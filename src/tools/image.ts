import { editTools } from './img/edit';
import { convertTools } from './img/convert';
import { sizeTools } from './img/sizes';
import type { ToolDef } from './types';

export const imageTools: ToolDef[] = [...editTools, ...convertTools, ...sizeTools];
