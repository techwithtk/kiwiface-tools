// Voice changer presets. Kept apart from run.ts so the page can list them
// without loading the audio encoders.
export const VOICES = [
  ['chipmunk', 'Chipmunk'], ['kid', 'Kid'], ['deep', 'Deep voice'], ['giant', 'Giant'], ['robot', 'Robot'],
  ['alien', 'Alien'], ['monster', 'Monster'], ['telephone', 'Telephone'], ['radio', 'Old radio'], ['cave', 'Cave echo'],
] as const;
export type Voice = (typeof VOICES)[number][0];
