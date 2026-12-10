/** Parse "1-3, 5, 8-" (1-based, inclusive) into zero-based page indices, in order, de-duplicated. */
export function parseRanges(spec: string, total: number): number[] {
  const out: number[] = [];
  const seen = new Set<number>();
  const push = (i: number) => { if (!seen.has(i)) { seen.add(i); out.push(i); } };
  const parts = spec.split(/[,;\s]+/).map((s) => s.trim()).filter(Boolean);
  if (!parts.length) throw new Error('Enter at least one page number, for example 1-3, 5.');
  for (const part of parts) {
    const m = /^(\d*)\s*-\s*(\d*)$/.exec(part) ?? /^(\d+)$/.exec(part);
    if (!m) throw new Error(`"${part}" is not a page number or range.`);
    const [a, b] = m.length === 3 ? [m[1] ? +m[1] : 1, m[2] ? +m[2] : total] : [+m[1], +m[1]];
    if (a < 1 || b < 1 || a > total || b > total) throw new Error(`Page ${a > total || a < 1 ? a : b} does not exist. This PDF has ${total} pages.`);
    const step = a <= b ? 1 : -1;
    for (let i = a; step > 0 ? i <= b : i >= b; i += step) push(i - 1);
  }
  return out;
}

/** Split spec into groups: "1-3, 4-6" -> [[0,1,2],[3,4,5]]. */
export function parseGroups(spec: string, total: number): number[][] {
  return spec.split(/[,;]+/).map((s) => s.trim()).filter(Boolean).map((g) => parseRanges(g, total));
}

/** Chunks of n pages: total 5, n 2 -> [[0,1],[2,3],[4]]. */
export function chunks(total: number, n: number): number[][] {
  const size = Math.max(1, Math.floor(n));
  const out: number[][] = [];
  for (let i = 0; i < total; i += size) out.push(Array.from({ length: Math.min(size, total - i) }, (_, k) => i + k));
  return out;
}

export function complement(indices: number[], total: number): number[] {
  const s = new Set(indices);
  return Array.from({ length: total }, (_, i) => i).filter((i) => !s.has(i));
}

/** Zero-based indices -> compact 1-based spec: [0,1,2,4] -> "1-3, 5". */
export function toRanges(indices: number[]): string {
  const s = [...new Set(indices)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < s.length; ) {
    let j = i;
    while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
    out.push(j > i ? `${s[i] + 1}-${s[j] + 1}` : `${s[i] + 1}`);
    i = j + 1;
  }
  return out.join(', ');
}
