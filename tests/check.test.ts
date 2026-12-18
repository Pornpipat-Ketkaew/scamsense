import { describe, it, expect, afterEach } from "vitest";
import { getDb, schema } from "@/lib/db";
import { runCheck, setFeedback } from "@/lib/server/check";
import { setAiOverride } from "@/lib/server/ai";
import { eq } from "drizzle-orm";

let n = 100;
async function newUser() {
  const db = await getDb();
  const id = `c${++n}`;
  await db.insert(schema.users).values({ id, preForm: "A" });
  return id;
}
afterEach(() => { setAiOverride(null); delete process.env.AI_FORCE; });
const SCAM = "Your account will be frozen within 30 minutes. Verify at https://banyan-verify.example/c and read me the OTP";

describe("runCheck", () => {
  it("does not store the text without consent, only a hash and flags", async () => {
    const u = await newUser();
    const r = await runCheck(u, SCAM, false);
    if ("error" in r) throw new Error(r.error);
    expect(r.verdict).toBe("scam");
    const db = await getDb();
    const [row] = await db.select().from(schema.checkEvents).where(eq(schema.checkEvents.id, r.id));
    expect(row.maskedText).toBeNull();
    expect(row.textHash).toHaveLength(24);
    expect(row.flags).toContain("ASKS_OTP");
  });
  it("stores only masked text with consent", async () => {
    const u = await newUser();
    const r = await runCheck(u, "call me on 081-234-5678 and send the OTP, card 4111 1111 1111 1111", true);
    if ("error" in r) throw new Error(r.error);
    const db = await getDb();
    const [row] = await db.select().from(schema.checkEvents).where(eq(schema.checkEvents.id, r.id));
    expect(row.maskedText).toContain("[phone]");
    expect(row.maskedText).toContain("[card-number]");
    expect(row.maskedText).not.toContain("4111");
  });
  it("uses the AI when available and ignores invented quotes", async () => {
    process.env.AI_FORCE = "1";
    setAiOverride(() => ({ verdict: "scam", confidence: 0.9, flags: ["SECRECY"], quotes: [{ flag: "SECRECY", quote: "never tell anyone" }], reasonTh: "ก", reasonEn: "a" }));
    const u = await newUser();
    const r = await runCheck(u, SCAM, false);
    if ("error" in r) throw new Error(r.error);
    expect(r.usedAi).toBe(true);
    expect(r.evidence.find((e) => e.flag === "SECRECY")).toBeUndefined();
  });
  it("falls back to rules if the model call fails, and rejects tiny input", async () => {
    process.env.AI_FORCE = "1";
    setAiOverride(() => null);
    const u = await newUser();
    const r = await runCheck(u, SCAM, false);
    if ("error" in r) throw new Error(r.error);
    expect(r.usedAi).toBe(false);
    expect(await runCheck(u, "hi", false)).toEqual({ error: "too_short" });
  });
  it("only the owner can leave feedback", async () => {
    const u = await newUser(), other = await newUser();
    const r = await runCheck(u, SCAM, false);
    if ("error" in r) throw new Error(r.error);
    expect(await setFeedback(other, r.id, "wrong")).toBe(false);
    expect(await setFeedback(u, r.id, "right")).toBe(true);
  });
});
