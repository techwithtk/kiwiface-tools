import { dataOps } from './data';
import { encodeOps } from './encode';
import { caseOps } from './case';
import { miscOps } from './misc';
import { textOps } from './text';
import { codeOps } from './code';
import { devtoolOps } from './devtools';
import { textExtraOps } from './textextra';
import { devExtraOps } from './devextra';
import type { TextOp } from './types';

export type { TextOp };
export const ops: Record<string, TextOp> = { ...dataOps, ...encodeOps, ...caseOps, ...miscOps, ...textOps, ...codeOps, ...devtoolOps, ...textExtraOps, ...devExtraOps };
