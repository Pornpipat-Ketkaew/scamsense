import { and, eq, ne } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { getDb, schema } from "@/lib/db";
import { FORMS, gradeQuiz, otherForm, publicItems, type Form } from "@/lib/domain/quiz";

export const MIN_SESSIONS_BEFORE_POST = 2;

export async function getQuiz(user: { id: string; preForm: string }, kind: "pre" | "post", locale: "th" | "en") {
  const db = await getDb();
  const form = (kind === "pre" ? user.preForm : otherForm(user.preForm as Form)) as Form;
  const done = await db.select().from(schema.testAttempts).where(and(eq(schema.testAttempts.userId, user.id), eq(schema.testAttempts.kind, kind)));
  const sessions = await db.select({ id: schema.practiceSessions.id }).from(schema.practiceSessions)
    .where(and(eq(schema.practiceSessions.userId, user.id), ne(schema.practiceSessions.status, "active")));
  if (kind === "post" && sessions.length < MIN_SESSIONS_BEFORE_POST) return { locked: true as const, need: MIN_SESSIONS_BEFORE_POST, have: sessions.length };
  if (done.length) return { done: true as const, result: { correct: done[0].correct, total: done[0].total, falseAlarms: done[0].falseAlarms } };
  return { form, items: publicItems(form, user.id + kind, locale) };
}

export async function submitQuiz(user: { id: string; preForm: string }, kind: "pre" | "post", answers: Record<string, boolean>) {
  const q = await getQuiz(user, kind, "en");
  if ("locked" in q) return { error: "locked" as const };
  if ("done" in q) return { error: "already_done" as const };
  const clean: Record<string, boolean> = {};
  for (const it of FORMS[q.form]) if (typeof answers[it.id] === "boolean") clean[it.id] = answers[it.id];
  if (Object.keys(clean).length !== FORMS[q.form].length) return { error: "incomplete" as const };
  const g = gradeQuiz(q.form, clean);
  const db = await getDb();
  await db.insert(schema.testAttempts).values({ id: randomUUID(), userId: user.id, kind, form: q.form, correct: g.correct, total: g.total, falseAlarms: g.falseAlarms, answers: clean });
  // Reveal the answers only after submission.
  return { ok: true as const, ...g, review: FORMS[q.form].map((it) => ({ id: it.id, scam: it.scam, yours: clean[it.id] })) };
}
