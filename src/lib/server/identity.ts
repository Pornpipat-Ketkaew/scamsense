import { cookies } from "next/headers";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

const COOKIE = "ss_uid";
const secret = () => process.env.SESSION_SECRET ?? "dev-secret-change-me";
const sign = (id: string) => createHmac("sha256", secret()).update(id).digest("base64url").slice(0, 32);

function verify(value: string | undefined): string | null {
  if (!value) return null;
  const [id, sig] = value.split(".");
  if (!id || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(id));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

/** Returns the anonymous user, creating one (and the cookie) on first use. */
export async function getOrCreateUser(locale: "th" | "en" = "th") {
  const jar = await cookies();
  const db = await getDb();
  const existing = verify(jar.get(COOKIE)?.value);
  if (existing) {
    const [row] = await db.select().from(schema.users).where(eq(schema.users.id, existing));
    if (row) return row;
  }
  const id = randomUUID();
  const preForm = Math.random() < 0.5 ? "A" : "B";
  const [row] = await db.insert(schema.users).values({ id, locale, preForm }).returning();
  jar.set(COOKIE, `${id}.${sign(id)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 365, path: "/" });
  return row;
}
