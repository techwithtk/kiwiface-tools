export const ENGINE_IDS = ['text-transform', 'generator', 'regex', 'diff'] as const;
export type EngineId = (typeof ENGINE_IDS)[number];
