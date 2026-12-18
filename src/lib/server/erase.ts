import { eq, inArray, like } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

/** Removes everything stored for one anonymous user (right to erasure). */
export async function eraseUser(userId: string) {
  const db = await getDb();
  const sessions = await db.select({ id: schema.practiceSessions.id }).from(schema.practiceSessions).where(eq(schema.practiceSessions.userId, userId));
  if (sessions.length) await db.delete(schema.practiceMessages).where(inArray(schema.practiceMessages.sessionId, sessions.map((s) => s.id)));
  await db.delete(schema.practiceSessions).where(eq(schema.practiceSessions.userId, userId));
  await db.delete(schema.testAttempts).where(eq(schema.testAttempts.userId, userId));
  await db.delete(schema.checkEvents).where(eq(schema.checkEvents.userId, userId));
  await db.delete(schema.usage).where(like(schema.usage.key, `%:${userId}`)); // rate-limit counters keyed by this user
  await db.delete(schema.users).where(eq(schema.users.id, userId));
  return { sessions: sessions.length };
}
