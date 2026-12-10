export interface RegexMatch { match: string; index: number; groups: string[] }

export function runRegex(pattern: string, flags: string, text: string): { matches: RegexMatch[]; error?: string } {
  let re: RegExp;
  try {
    re = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g');
  } catch (e) {
    return { matches: [], error: (e as Error).message };
  }
  const matches: RegexMatch[] = [];
  for (const m of text.matchAll(re)) {
    matches.push({ match: m[0], index: m.index ?? 0, groups: m.slice(1).map((g) => g ?? '') });
    if (matches.length >= 5000) break;
  }
  return { matches };
}
