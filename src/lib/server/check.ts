import { createHash, randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { maskPII } from "@/lib/domain/mask";
import { runRules } from "@/lib/domain/rules";
import { blend, type Blended } from "@/lib/domain/blend";
import { classifyMessage } from "./ai";
import { aiBudgetAvailable } from "./limits";

export const CHECK_MAX_CHARS = 2000;

export async function runCheck(userId: string, rawText: string, consent: boolean) {
  const text = rawText.trim().slice(0, CHECK_MAX_CHARS);
  if (text.length < 4) return { error: "too_short" as const };
  const { text: masked, masked: kinds } = maskPII(text);
  const rules = runRules(masked);
  const ai = (await aiBudgetAvailable()) ? await classifyMessage(masked) : null;
  const result: Blended = blend(masked, rules, ai);

  const norm = masked.toLowerCase().replace(/\s+/g, " ");
  const textHash = createHash("sha256").update(`${process.env.SESSION_SECRET ?? "dev"}:${norm}`).digest("hex").slice(0, 24);
  const id = randomUUID();
  const db = await getDb();
  await db.insert(schema.checkEvents).values({
    id, userId, verdict: result.verdict, score: result.score, flags: [...new Set(result.evidence.map((e) => e.flag))],
    usedAi: result.usedAi ? 1 : 0, textHash, maskedText: consent ? masked : null,
  });
  return { id, text: masked, maskedKinds: kinds, ...result };
}

export async function setFeedback(userId: string, id: string, value: "right" | "wrong") {
  const db = await getDb();
  const r = await db.update(schema.checkEvents).set({ feedback: value }).where(and(eq(schema.checkEvents.id, id), eq(schema.checkEvents.userId, userId))).returning({ id: schema.checkEvents.id });
  return r.length > 0;
}
