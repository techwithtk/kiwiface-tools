export interface SearchEntry {
  slug: string; title: string; category: string; summary: string; keywords: string[]; accepts?: string[];
}

export function searchTools(entries: SearchEntry[], query: string, limit = 20): SearchEntry[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  const tokens = q.split(/\s+/);
  const scored: { e: SearchEntry; s: number }[] = [];
  for (const e of entries) {
    const title = e.title.toLowerCase();
    const kw = e.keywords.join(' ').toLowerCase();
    const sum = e.summary.toLowerCase();
    let s = 0;
    let all = true;
    for (const t of tokens) {
      const inTitle = title.includes(t), inKw = kw.includes(t), inSum = sum.includes(t) || e.slug.includes(t);
      if (!inTitle && !inKw && !inSum) { all = false; break; }
      s += (inTitle ? 20 : 0) + (inKw ? 10 : 0) + (inSum ? 3 : 0);
    }
    if (!all) continue;
    if (title.startsWith(q)) s += 100;
    else if (title.includes(q)) s += 50;
    scored.push({ e, s });
  }
  return scored.sort((a, b) => b.s - a.s || a.e.title.length - b.e.title.length).slice(0, limit).map((x) => x.e);
}
