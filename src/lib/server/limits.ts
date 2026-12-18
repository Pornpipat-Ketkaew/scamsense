import { sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { createHash } from "node:crypto";

export const hashIp = (ip: string) => createHash("sha256").update(`${process.env.SESSION_SECRET ?? "dev"}:${ip}`).digest("hex").slice(0, 16);

const bucket = (windowMs: number) => String(Math.floor(Date.now() / windowMs));

/** Atomically increments a counter and returns the new value. */
export async function hit(key: string, windowMs: number): Promise<number> {
  const db = await getDb();
  const [row] = await db
    .insert(schema.usage)
    .values({ key, windowStart: bucket(windowMs), count: 1 })
    .onConflictDoUpdate({ target: [schema.usage.key, schema.usage.windowStart], set: { count: sql`${schema.usage.count} + 1` } })
    .returning({ count: schema.usage.count });
  return row.count;
}

export type Limit = { name: string; windowMs: number; max: number };
export const LIMITS = {
  practiceTurnUser: { name: "turn:u", windowMs: 60 * 60_000, max: 60 },
  practiceTurnIp: { name: "turn:ip", windowMs: 60 * 60_000, max: 150 },
  practiceStart: { name: "start:u", windowMs: 60 * 60_000, max: 20 },
  checkUser: { name: "check:u", windowMs: 60 * 60_000, max: 30 },
  checkIp: { name: "check:ip", windowMs: 60 * 60_000, max: 100 },
} satisfies Record<string, Limit>;

/** Returns true when the caller is within the limit. */
export async function allow(limit: Limit, who: string): Promise<boolean> {
  return (await hit(`${limit.name}:${who}`, limit.windowMs)) <= limit.max;
}

const AI_DAILY_CAP = () => Number(process.env.AI_DAILY_CAP ?? 1500);

/** Global daily AI budget. False means: use the scripted/rules fallback. */
export async function aiBudgetAvailable(): Promise<boolean> {
  // On Vercel the AI Gateway authenticates with the deployment's OIDC identity, so no key is needed there.
  if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN && !process.env.VERCEL && process.env.AI_FORCE !== "1") return false;
  return (await hit("ai:day", 24 * 60 * 60_000)) <= AI_DAILY_CAP();
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
