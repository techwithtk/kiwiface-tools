import { dataTools } from './dev/data';
import { encodeTools } from './dev/encode';
import { caseTools } from './dev/case';
import { numberTools } from './dev/numbers';
import { miscTools } from './dev/misc';
import type { ToolDef } from './types';

export const developerTools: ToolDef[] = [...dataTools, ...miscTools, ...encodeTools, ...caseTools, ...numberTools];
