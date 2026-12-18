import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { runRules } from "@/lib/domain/rules";
import { FORMS } from "@/lib/domain/quiz";

const items = readFileSync("eval/messages.jsonl", "utf8").trim().split("\n").map((l) => JSON.parse(l));

it("eval set is balanced and well formed", () => {
  expect(items.length).toBeGreaterThanOrEqual(100);
  expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
  expect(items.filter((i) => i.label === "scam").length).toBeGreaterThan(50);
  expect(items.filter((i) => i.label === "legit").length).toBeGreaterThan(35);
});

it("rules engine keeps F1 >= 0.90 and false-positive rate <= 8% (CI gate)", () => {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (const i of items) {
    const flagged = runRules(i.text).verdict !== "likely_safe";
    if (i.label === "scam") flagged ? tp++ : fn++; else flagged ? fp++ : tn++;
  }
  const p = tp / (tp + fp), r = tp / (tp + fn);
  expect((2 * p * r) / (p + r)).toBeGreaterThanOrEqual(0.9);
  expect(fp / (fp + tn)).toBeLessThanOrEqual(0.08);
});

it("quiz forms A and B are matched: 4 scam and 4 legit each, same categories", () => {
  for (const f of ["A", "B"] as const) {
    expect(FORMS[f].filter((x) => x.scam)).toHaveLength(4);
    expect(FORMS[f].filter((x) => !x.scam)).toHaveLength(4);
  }
  const cats = (f: "A" | "B", scam: boolean) => FORMS[f].filter((x) => x.scam === scam).map((x) => x.category).sort();
  expect(cats("A", false)).toEqual(cats("B", false));
});
