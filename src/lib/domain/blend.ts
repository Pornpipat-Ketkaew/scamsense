import type { FlagId } from "./flags";
import type { RulesResult, Verdict } from "./rules";

export type AiResult = {
  verdict: Verdict; confidence: number; flags: FlagId[];
  quotes: { flag: FlagId; quote: string }[]; reasonTh: string; reasonEn: string;
};
export type Evidence = { flag: FlagId; quote: string; source: "rules" | "ai" };
export type Blended = { verdict: Verdict; score: number; evidence: Evidence[]; reasonTh?: string; reasonEn?: string; usedAi: boolean };

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/** Keep only quotes that really appear in the text, so the model cannot invent evidence. */
export function validQuotes(text: string, quotes: AiResult["quotes"]) {
  const hay = norm(text);
  return quotes.filter((q) => q.quote.trim().length >= 2 && hay.includes(norm(q.quote)));
}

export function blend(text: string, rules: RulesResult, ai: AiResult | null): Blended {
  const evidence: Evidence[] = rules.hits.map((h) => ({ flag: h.flag, quote: h.quote, source: "rules" as const }));
  if (!ai) return { verdict: rules.verdict, score: rules.score, evidence, usedAi: false };

  const have = new Set(evidence.map((e) => e.flag));
  for (const q of validQuotes(text, ai.quotes)) {
    if (!have.has(q.flag)) { evidence.push({ flag: q.flag, quote: q.quote, source: "ai" }); have.add(q.flag); }
  }
  // AI verdict as a probability-like number.
  const aiP = ai.verdict === "scam" ? 0.5 + 0.5 * ai.confidence : ai.verdict === "likely_safe" ? 0.5 - 0.5 * ai.confidence : 0.5;
  const score = Math.round(((rules.score / 0.55) * 0.5 * 0.4 + aiP * 0.6) * 100) / 100;

  let verdict: Verdict;
  if (rules.verdict === ai.verdict) verdict = rules.verdict;
  else if (rules.score >= 0.8) verdict = "scam"; // hard evidence (e.g. OTP request plus a bad link)
  else verdict = "suspicious"; // disagreement is shown honestly, never silently resolved
  // A "scam" verdict must be backed by at least one quoted piece of evidence.
  if (verdict === "scam" && evidence.length === 0) verdict = "suspicious";
  return { verdict, score: Math.min(1, score), evidence, reasonTh: ai.reasonTh, reasonEn: ai.reasonEn, usedAi: true };
}
