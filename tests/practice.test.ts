import { describe, it, expect, beforeAll, afterEach } from "vitest";
import { getDb, schema } from "@/lib/db";
import { startSession, takeTurn, markFlag, viewSession } from "@/lib/server/practice";
import { setAiOverride } from "@/lib/server/ai";

let n = 0;
async function newUser() {
  const db = await getDb();
  const id = `u${++n}`;
  await db.insert(schema.users).values({ id, preForm: "A" });
  return id;
}
afterEach(() => { setAiOverride(null); delete process.env.AI_FORCE; });

describe("practice engine (scripted fallback)", () => {
  it("starts with an opener and never leaks flags while active", async () => {
    const u = await newUser();
    const id = (await startSession(u, "bank", "en"))!;
    const v = await viewSession(u, id);
    expect(v!.messages).toHaveLength(1);
    expect(v!.messages[0]).not.toHaveProperty("flags");
    expect(v).not.toHaveProperty("breakdown");
  });

  it("ends as scammed when the user shares an OTP, and masks it in storage", async () => {
    const u = await newUser();
    const id = (await startSession(u, "bank", "en"))!;
    await takeTurn(u, id, { type: "text", text: "what is this about?" });
    const r = await takeTurn(u, id, { type: "text", text: "ok the otp is 483920" });
    expect(r).toMatchObject({ ended: true });
    const v = (await viewSession(u, id))!;
    expect(v.status).toBe("scammed");
    expect(JSON.stringify(v.messages)).not.toContain("483920");
    expect(v.score).toBe(0 + (v.breakdown!.flagPoints));
  });

  it("scores a refusal as safe, with spotted flags counted", async () => {
    const u = await newUser();
    const id = (await startSession(u, "bank", "en"))!;
    expect(await markFlag(u, id, 0, "URGENCY")).toMatchObject({ ok: true });
    expect(await markFlag(u, id, 0, "SUSPICIOUS_LINK")).toMatchObject({ ok: true });
    await takeTurn(u, id, { type: "text", text: "This looks like a scam, I will not click." });
    const v = (await viewSession(u, id))!;
    expect(v.status).toBe("safe");
    expect(v.breakdown!.outcomePoints).toBe(50);
    expect(v.breakdown!.spotted.sort()).toEqual(["SUSPICIOUS_LINK", "URGENCY"]);
    expect(v.messages[0]).toHaveProperty("flags");
  });

  it("handles safe and unsafe actions without the AI", async () => {
    const u = await newUser();
    const a = (await startSession(u, "parcel", "th"))!;
    await takeTurn(u, a, { type: "action", action: "call_official" });
    expect((await viewSession(u, a))!.status).toBe("safe");
    const b = (await startSession(u, "parcel", "th"))!;
    await takeTurn(u, b, { type: "action", action: "tap_link" });
    expect((await viewSession(u, b))!.status).toBe("scammed");
  });

  it("ends after the turn limit and rejects turns on finished sessions", async () => {
    const u = await newUser();
    const id = (await startSession(u, "job", "en"))!;
    for (let i = 0; i < 12; i++) await takeTurn(u, id, { type: "text", text: "hmm tell me more" });
    expect((await viewSession(u, id))!.status).toBe("ended");
    expect(await takeTurn(u, id, { type: "text", text: "hi" })).toEqual({ error: "finished" });
  });

  it("isolates sessions between users and validates marks", async () => {
    const u1 = await newUser(), u2 = await newUser();
    const id = (await startSession(u1, "bank", "en"))!;
    expect(await viewSession(u2, id)).toBeNull();
    expect(await takeTurn(u2, id, { type: "text", text: "x" })).toEqual({ error: "not_found" });
    expect(await markFlag(u1, id, 0, "NOPE")).toEqual({ error: "bad_flag" });
    expect(await markFlag(u1, id, 7, "URGENCY")).toEqual({ error: "bad_message" });
  });
});

describe("practice engine (AI path)", () => {
  it("filters real links from model output and drops hallucinated flag ids", async () => {
    process.env.AI_FORCE = "1";
    setAiOverride(() => ({ reply: "Click https://kasikornbank.com/x now", flags: ["URGENCY", "BOGUS"], victimAction: "engaged" }));
    const u = await newUser();
    const id = (await startSession(u, "bank", "en"))!;
    await takeTurn(u, id, { type: "text", text: "hello" });
    const v = (await viewSession(u, id))!;
    const reply = v.messages[2].content;
    expect(reply).toContain("[link removed]");
    expect(reply).not.toContain("kasikornbank");
  });

  it("does not let the model downgrade shared codes", async () => {
    process.env.AI_FORCE = "1";
    setAiOverride(() => ({ reply: "ok", flags: [], victimAction: "none" }));
    const u = await newUser();
    const id = (await startSession(u, "bank", "en"))!;
    await takeTurn(u, id, { type: "text", text: "my otp is 111222" });
    expect((await viewSession(u, id))!.status).toBe("scammed");
  });

  it("falls back to the script when the model fails", async () => {
    process.env.AI_FORCE = "1";
    setAiOverride(() => null);
    const u = await newUser();
    const id = (await startSession(u, "bank", "en"))!;
    await takeTurn(u, id, { type: "text", text: "hello" });
    expect((await viewSession(u, id))!.messages[2].content).toContain("Banyan Bank security");
  });
});
