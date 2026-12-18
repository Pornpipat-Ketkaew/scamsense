import { describe, it, expect } from "vitest";
import { getDb, schema } from "@/lib/db";
import { getQuiz, submitQuiz } from "@/lib/server/quiz";
import { startSession, takeTurn } from "@/lib/server/practice";
import { FORMS } from "@/lib/domain/quiz";
import { pairedStats } from "@/lib/domain/stats";
import { publicStats } from "@/lib/server/stats";

let n = 500;
async function user(preForm: "A" | "B") {
  const db = await getDb();
  const u = { id: `q${++n}`, preForm };
  await db.insert(schema.users).values(u);
  return u;
}
const perfect = (form: "A" | "B") => Object.fromEntries(FORMS[form].map((i) => [i.id, i.scam]));

describe("quiz", () => {
  it("never sends answers and assigns the other form for the post-test", async () => {
    const u = await user("A");
    const pre = await getQuiz(u, "pre", "en");
    expect(pre).toHaveProperty("form", "A");
    expect(JSON.stringify(pre)).not.toContain('"scam"');
    expect(await getQuiz(u, "post", "en")).toMatchObject({ locked: true, need: 2, have: 0 });
  });

  it("grades, counts false alarms, and allows each test only once", async () => {
    const u = await user("B");
    const allScam = Object.fromEntries(FORMS.B.map((i) => [i.id, true]));
    const r = await submitQuiz(u, "pre", allScam);
    expect(r).toMatchObject({ ok: true, correct: 4, falseAlarms: 4 });
    expect(await submitQuiz(u, "pre", allScam)).toEqual({ error: "already_done" });
    expect(await getQuiz(u, "pre", "th")).toHaveProperty("done", true);
  });

  it("rejects incomplete answers and unlocks the post-test after two finished practice rounds", async () => {
    const u = await user("A");
    expect(await submitQuiz(u, "pre", { a1: true })).toEqual({ error: "incomplete" });
    for (let i = 0; i < 2; i++) {
      const id = (await startSession(u.id, "bank", "en"))!;
      await takeTurn(u.id, id, { type: "action", action: "hang_up" });
    }
    const post = await getQuiz(u, "post", "en");
    expect(post).toHaveProperty("form", "B");
  });

  it("feeds the public stats", async () => {
    const u = await user("A");
    await submitQuiz(u, "pre", Object.fromEntries(FORMS.A.map((i) => [i.id, !i.scam])));
    for (let i = 0; i < 2; i++) { const id = (await startSession(u.id, "job", "en"))!; await takeTurn(u.id, id, { type: "action", action: "ask_someone" }); }
    await submitQuiz(u, "post", perfect("B"));
    const s = await publicStats();
    expect(s.paired.n).toBeGreaterThanOrEqual(1);
    expect(s.paired.meanDiff).toBeGreaterThan(0);
    expect(s.practiceSessions).toBeGreaterThanOrEqual(2);
  });
});

describe("pairedStats", () => {
  it("computes mean difference and hides the CI below 5 pairs", () => {
    const small = pairedStats([{ pre: 0.5, post: 0.75 }, { pre: 0.5, post: 0.875 }]);
    expect(small.meanDiff).toBeCloseTo(0.3125);
    expect(small.ciLow).toBeNull();
  });
  it("gives a sensible 95% CI for 10 pairs", () => {
    const pairs = Array.from({ length: 10 }, (_, i) => ({ pre: 0.5, post: 0.75 + (i % 2 ? 0.125 : -0.125) }));
    const r = pairedStats(pairs);
    expect(r.meanDiff).toBeCloseTo(0.25);
    expect(r.ciLow!).toBeLessThan(0.25);
    expect(r.ciHigh!).toBeGreaterThan(0.25);
    expect(r.ciLow!).toBeGreaterThan(0.1);
  });
});
