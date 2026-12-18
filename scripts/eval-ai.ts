// Manual: runs the AI classifier and the blended checker on the labelled set.
// Needs AI_GATEWAY_API_KEY. Writes eval/results-ai.json. Costs a few cents for ~110 short calls.
import { readFileSync, writeFileSync } from "node:fs";
import { runRules } from "../src/lib/domain/rules";
import { blend } from "../src/lib/domain/blend";
import { classifyMessage, MODEL } from "../src/lib/server/ai";

type Item = { id: string; text: string; label: "scam" | "legit"; split: "dev" | "test" };
const items: Item[] = readFileSync("eval/messages.jsonl", "utf8").trim().split("\n").map((l) => JSON.parse(l));

function metrics(rows: { label: string; pred: boolean }[]) {
  const c = (l: string, p: boolean) => rows.filter((r) => r.label === l && r.pred === p).length;
  const tp = c("scam", true), fn = c("scam", false), fp = c("legit", true), tn = c("legit", false);
  const precision = tp / (tp + fp || 1), recall = tp / (tp + fn || 1);
  return { n: rows.length, tp, fp, fn, tn, precision: +precision.toFixed(3), recall: +recall.toFixed(3), f1: +((2 * precision * recall) / (precision + recall || 1)).toFixed(3), falsePositiveRate: +(fp / (fp + tn || 1)).toFixed(3) };
}

async function main() {
  const out: { item: Item; rules: boolean; ai: boolean | null; blended: boolean }[] = [];
  const queue = [...items];
  await Promise.all(Array.from({ length: 5 }, async () => {
    for (let it = queue.shift(); it; it = queue.shift()) {
      const rules = runRules(it.text);
      const ai = await classifyMessage(it.text);
      const b = blend(it.text, rules, ai);
      out.push({ item: it, rules: rules.verdict !== "likely_safe", ai: ai ? ai.verdict !== "likely_safe" : null, blended: b.verdict !== "likely_safe" });
    }
  }));
  const answered = out.filter((o) => o.ai !== null);
  const res = {
    generatedAt: new Date().toISOString(), model: MODEL,
    note: "Flagged = suspicious or scam. Author-written set; optimistic.",
    aiAnswered: `${answered.length}/${out.length}`,
    rulesOnly: metrics(answered.map((o) => ({ label: o.item.label, pred: o.rules }))),
    aiOnly: metrics(answered.map((o) => ({ label: o.item.label, pred: o.ai! }))),
    blended: metrics(answered.map((o) => ({ label: o.item.label, pred: o.blended }))),
    blendedTestSplit: metrics(answered.filter((o) => o.item.split === "test").map((o) => ({ label: o.item.label, pred: o.blended }))),
  };
  writeFileSync("eval/results-ai.json", JSON.stringify(res, null, 2) + "\n");
  console.log(JSON.stringify(res, null, 2));
}
main();
