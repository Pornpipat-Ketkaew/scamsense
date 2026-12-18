// Two-sided 95% t critical values for df = 1..30; 1.96 beyond.
const T95 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086, 2.08, 2.074, 2.069, 2.064, 2.06, 2.056, 2.052, 2.048, 2.045, 2.042];

export type Paired = { n: number; meanPre: number; meanPost: number; meanDiff: number; ciLow: number | null; ciHigh: number | null };

/** Paired before/after difference with a 95% CI (null when fewer than 5 pairs). */
export function pairedStats(pairs: { pre: number; post: number }[]): Paired {
  const n = pairs.length;
  if (n === 0) return { n: 0, meanPre: 0, meanPost: 0, meanDiff: 0, ciLow: null, ciHigh: null };
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const diffs = pairs.map((p) => p.post - p.pre);
  const md = mean(diffs);
  let ciLow: number | null = null, ciHigh: number | null = null;
  if (n >= 5) {
    const sd = Math.sqrt(diffs.reduce((a, d) => a + (d - md) ** 2, 0) / (n - 1));
    const t = n - 1 <= 30 ? T95[n - 2] : 1.96;
    const half = (t * sd) / Math.sqrt(n);
    ciLow = md - half; ciHigh = md + half;
  }
  return { n, meanPre: mean(pairs.map((p) => p.pre)), meanPost: mean(pairs.map((p) => p.post)), meanDiff: md, ciLow, ciHigh };
}
