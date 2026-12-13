import { dataTools } from './dev/data';
import { encodeTools } from './dev/encode';
import { caseTools } from './dev/case';
import { numberTools } from './dev/numbers';
import { miscTools } from './dev/misc';
import { codeTools } from './dev/code';
import { utilTools } from './dev/utils';
import { extraDevTools } from './dev/extra';
import type { ToolDef } from './types';

export const developerTools: ToolDef[] = [...dataTools, ...miscTools, ...encodeTools, ...caseTools, ...numberTools, ...codeTools, ...utilTools, ...extraDevTools];
