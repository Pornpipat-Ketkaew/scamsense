import { lt, inArray } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

/** Deletes practice transcripts older than `days`. Scores and aggregates stay. */
export async function cleanupOldTranscripts(days = 30) {
  const db = await getDb();
  const cutoff = new Date(Date.now() - days * 86_400_000);
  const old = await db.select({ id: schema.practiceSessions.id }).from(schema.practiceSessions).where(lt(schema.practiceSessions.createdAt, cutoff));
  if (!old.length) return { sessions: 0 };
  await db.delete(schema.practiceMessages).where(inArray(schema.practiceMessages.sessionId, old.map((s) => s.id)));
  // Also drop stored (consented) check texts past retention.
  await db.update(schema.checkEvents).set({ maskedText: null }).where(lt(schema.checkEvents.createdAt, cutoff));
  return { sessions: old.length };
}
