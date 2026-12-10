export interface DiffLine { type: 'same' | 'add' | 'del'; line: string }

export const MAX_DIFF_LINES = 5000;

export function diffLines(a: string, b: string): DiffLine[] {
  const x = a.split('\n'), y = b.split('\n');
  if (x.length > MAX_DIFF_LINES || y.length > MAX_DIFF_LINES) {
    throw new Error(`Each text can have at most ${MAX_DIFF_LINES} lines`);
  }
  const n = x.length, m = y.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: DiffLine[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (x[i] === y[j]) { out.push({ type: 'same', line: x[i] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ type: 'del', line: x[i++] });
    else out.push({ type: 'add', line: y[j++] });
  }
  while (i < n) out.push({ type: 'del', line: x[i++] });
  while (j < m) out.push({ type: 'add', line: y[j++] });
  return out;
}
