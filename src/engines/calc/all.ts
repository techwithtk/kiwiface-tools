import { CALCS } from './calcs';
import { MORE } from './more';
import type { Calc } from './calcs';

export const ALL_CALCS: Record<string, Calc> = { ...CALCS, ...MORE };
