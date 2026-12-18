import { describe, it, expect, afterEach } from "vitest";
import { allow, aiBudgetAvailable, hit, type Limit } from "@/lib/server/limits";
import { cleanupOldTranscripts } from "@/lib/server/cleanup";
import { getDb, schema } from "@/lib/db";
import { startSession } from "@/lib/server/practice";
import { eq } from "drizzle-orm";

afterEach(() => { delete process.env.AI_FORCE; delete process.env.AI_DAILY_CAP; });

describe("rate limiting", () => {
  it("allows up to the max in a window and blocks the next call", async () => {
    const lim: Limit = { name: "t-unit", windowMs: 60_000, max: 3 };
    const r = [];
    for (let i = 0; i < 5; i++) r.push(await allow(lim, "someone"));
    expect(r).toEqual([true, true, true, false, false]);
    expect(await allow(lim, "someone-else")).toBe(true); // buckets are per caller
  });
  it("counts atomically under concurrency", async () => {
    const counts = await Promise.all(Array.from({ length: 20 }, () => hit("t-conc", 60_000)));
    expect(new Set(counts).size).toBe(20);
    expect(Math.max(...counts)).toBe(20);
  });
});

describe("daily AI budget", () => {
  it("is off without a key, and stops at the cap", async () => {
    expect(await aiBudgetAvailable()).toBe(false);
    process.env.AI_FORCE = "1";
    process.env.AI_DAILY_CAP = "2";
    const calls = [await aiBudgetAvailable(), await aiBudgetAvailable(), await aiBudgetAvailable()];
    expect(calls.slice(1)).toEqual([true, false]); // first call may land after earlier tests' counts
  });
});

describe("retention", () => {
  it("deletes transcripts older than 30 days but keeps the session score", async () => {
    const db = await getDb();
    await db.insert(schema.users).values({ id: "ret1", preForm: "A" });
    const id = (await startSession("ret1", "bank", "en"))!;
    await db.update(schema.practiceSessions).set({ createdAt: new Date(Date.now() - 40 * 86_400_000), score: 77, status: "safe" }).where(eq(schema.practiceSessions.id, id));
    await cleanupOldTranscripts(30);
    expect(await db.select().from(schema.practiceMessages).where(eq(schema.practiceMessages.sessionId, id))).toHaveLength(0);
    const [s] = await db.select().from(schema.practiceSessions).where(eq(schema.practiceSessions.id, id));
    expect(s.score).toBe(77);
  });
});
