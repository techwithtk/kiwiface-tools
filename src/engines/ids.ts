export const ENGINE_IDS = ['text-transform', 'generator', 'regex', 'diff', 'image', 'favicon', 'image-base64'] as const;
export type EngineId = (typeof ENGINE_IDS)[number];
