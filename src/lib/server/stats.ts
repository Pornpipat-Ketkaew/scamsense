import { eq, ne } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { pairedStats } from "@/lib/domain/stats";
import { isFlag } from "@/lib/domain/flags";

export async function publicStats() {
  const db = await getDb();
  const attempts = await db.select().from(schema.testAttempts);
  const byUser = new Map<string, { pre?: typeof attempts[number]; post?: typeof attempts[number] }>();
  for (const a of attempts) {
    const e = byUser.get(a.userId) ?? {};
    if (a.kind === "pre") e.pre = a; else e.post = a;
    byUser.set(a.userId, e);
  }
  const pairs = [...byUser.values()].filter((e) => e.pre && e.post).map((e) => ({ pre: e.pre!.correct / e.pre!.total, post: e.post!.correct / e.post!.total }));
  const falseAlarm = (k: "pre" | "post") => {
    const xs = attempts.filter((a) => a.kind === k);
    return xs.length ? xs.reduce((s, a) => s + a.falseAlarms, 0) / (xs.length * 4) : null; // 4 legit items per form
  };
  const sessions = await db.select().from(schema.practiceSessions).where(ne(schema.practiceSessions.status, "active"));
  const msgs = await db.select().from(schema.practiceMessages).where(eq(schema.practiceMessages.role, "scammer"));
  const finished = new Set(sessions.map((s) => s.id));
  const shown = new Map<string, number>(), spotted = new Map<string, number>();
  for (const m of msgs) {
    if (!finished.has(m.sessionId)) continue;
    for (const f of m.flags) if (isFlag(f)) { shown.set(f, (shown.get(f) ?? 0) + 1); if (m.marks.includes(f)) spotted.set(f, (spotted.get(f) ?? 0) + 1); }
  }
  const missRates = [...shown.entries()].filter(([, n]) => n >= 3).map(([flag, n]) => ({ flag, shown: n, missRate: 1 - (spotted.get(flag) ?? 0) / n })).sort((a, b) => b.missRate - a.missRate).slice(0, 5);
  const checks = await db.select({ id: schema.checkEvents.id }).from(schema.checkEvents);
  const users = await db.select({ id: schema.users.id }).from(schema.users);
  return {
    users: users.length,
    practiceSessions: sessions.length,
    safeRate: sessions.length ? sessions.filter((s) => s.status === "safe").length / sessions.length : null,
    meanScore: sessions.length ? sessions.reduce((a, s) => a + (s.score ?? 0), 0) / sessions.length : null,
    checks: checks.length,
    paired: pairedStats(pairs),
    falseAlarmPre: falseAlarm("pre"), falseAlarmPost: falseAlarm("post"),
    missRates,
  };
}
