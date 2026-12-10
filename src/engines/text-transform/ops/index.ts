import { dataOps } from './data';
import { encodeOps } from './encode';
import { caseOps } from './case';
import { miscOps } from './misc';
import type { TextOp } from './types';

export type { TextOp };
export const ops: Record<string, TextOp> = { ...dataOps, ...encodeOps, ...caseOps, ...miscOps };
