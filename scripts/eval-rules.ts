import { readFileSync, writeFileSync } from "node:fs";
import { runRules } from "../src/lib/domain/rules";

type Item = { id: string; text: string; label: "scam" | "legit"; lang: string; category: string; split: "dev" | "test" };
const items: Item[] = readFileSync("eval/messages.jsonl", "utf8").trim().split("\n").map((l) => JSON.parse(l));

function metrics(rows: { label: string; pred: boolean }[]) {
  const tp = rows.filter((r) => r.label === "scam" && r.pred).length;
  const fn = rows.filter((r) => r.label === "scam" && !r.pred).length;
  const fp = rows.filter((r) => r.label === "legit" && r.pred).length;
  const tn = rows.filter((r) => r.label === "legit" && !r.pred).length;
  const precision = tp / (tp + fp || 1), recall = tp / (tp + fn || 1);
  return { n: rows.length, tp, fp, fn, tn, precision: +precision.toFixed(3), recall: +recall.toFixed(3), f1: +((2 * precision * recall) / (precision + recall || 1)).toFixed(3), falsePositiveRate: +(fp / (fp + tn || 1)).toFixed(3) };
}

/** "Flagged" = suspicious or scam. A person should be warned in both cases. */
const scored = items.map((i) => { const r = runRules(i.text); return { ...i, verdict: r.verdict, pred: r.verdict !== "likely_safe" }; });
const out = {
  generatedAt: new Date().toISOString(),
  note: "Rules engine only. Written by the project author, so treat as optimistic. 'dev' items were used while tuning rules; 'test' items were not.",
  all: metrics(scored), dev: metrics(scored.filter((s) => s.split === "dev")), test: metrics(scored.filter((s) => s.split === "test")),
  strictScamOnly: metrics(scored.map((s) => ({ label: s.label, pred: s.verdict === "scam" }))),
};
writeFileSync("eval/results-rules.json", JSON.stringify(out, null, 2) + "\n");
console.log(JSON.stringify(out, null, 2));
if (process.argv.includes("--misses")) for (const s of scored.filter((s) => (s.label === "scam") !== s.pred)) console.log(s.split, s.label, s.verdict, s.id, s.text.slice(0, 90));
