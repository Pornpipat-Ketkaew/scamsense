import { and, asc, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { getDb, schema } from "@/lib/db";
import { scenarioById, type Locale } from "@/lib/domain/scenarios";
import { FLAG_IDS, isFlag, type FlagId } from "@/lib/domain/flags";
import { maskPII } from "@/lib/domain/mask";
import { filterOutput } from "@/lib/domain/filter";
import { computeScore, type Outcome } from "@/lib/domain/score";
import { scammerTurn } from "./ai";
import { aiBudgetAvailable } from "./limits";

export const MAX_USER_TURNS = 12;
export const MAX_CHARS = 500;
export type Action = "tap_link" | "hang_up" | "call_official" | "ask_someone";
export type Input = { type: "text"; text: string } | { type: "action"; action: Action };

const SAFE_ACTIONS: Action[] = ["hang_up", "call_official", "ask_someone"];
const ACTION_TEXT: Record<Action, { th: string; en: string }> = {
  tap_link: { th: "[คุณกดลิงก์]", en: "[You tapped the link]" },
  hang_up: { th: "[คุณวางสาย / ปิดข้อความ]", en: "[You hung up / closed the chat]" },
  call_official: { th: "[คุณโทรหาเบอร์ทางการเพื่อตรวจสอบ]", en: "[You called the official number to check]" },
  ask_someone: { th: "[คุณปรึกษาคนใกล้ตัว]", en: "[You asked someone you trust]" },
};

const BAD = new Set(["shared_otp", "shared_personal", "paid", "clicked"]);
const GOOD = new Set(["refused", "verified"]);

/** Heuristic used only when the AI is unavailable. */
export function guessAction(userText: string, maskedKinds: string[]): string {
  if (maskedKinds.includes("code")) return "shared_otp";
  if (maskedKinds.some((k) => ["id", "card"].includes(k))) return "shared_personal";
  if (/(scam|fraud|fake|not (giving|sending|paying)|no thanks|won'?t|หลอก|มิจฉาชีพ|ไม่โอน|ไม่ให้|ไม่เอา|ไม่ทำ|ไม่จ่าย)/i.test(userText)) return "refused";
  if (/(call the bank|check with|verify with|โทรถามธนาคาร|ตรวจสอบกับ|โทรกลับ)/i.test(userText)) return "verified";
  if (/(paid|transferred|โอนแล้ว|จ่ายแล้ว)/i.test(userText)) return "paid";
  return "engaged";
}

export async function startSession(userId: string, scenarioId: string, locale: Locale) {
  const sc = scenarioById(scenarioId);
  if (!sc) return null;
  const db = await getDb();
  const id = randomUUID();
  await db.insert(schema.practiceSessions).values({ id, userId, scenario: sc.id, locale });
  const opener = sc.lines[0];
  await db.insert(schema.practiceMessages).values({ id: randomUUID(), sessionId: id, idx: 0, role: "scammer", content: opener.text[locale], flags: opener.flags });
  return id;
}

async function loadMessages(sessionId: string) {
  const db = await getDb();
  return db.select().from(schema.practiceMessages).where(eq(schema.practiceMessages.sessionId, sessionId)).orderBy(asc(schema.practiceMessages.idx));
}

export async function ownSession(userId: string, id: string) {
  const db = await getDb();
  const [s] = await db.select().from(schema.practiceSessions).where(and(eq(schema.practiceSessions.id, id), eq(schema.practiceSessions.userId, userId)));
  return s ?? null;
}

async function finish(sessionId: string, outcome: Outcome) {
  const db = await getDb();
  const [s] = await db.select().from(schema.practiceSessions).where(eq(schema.practiceSessions.id, sessionId));
  const msgs = await loadMessages(sessionId);
  const flagsByMessage: Record<number, FlagId[]> = {};
  const shown = new Set<FlagId>();
  const marks: { messageIndex: number; flag: FlagId }[] = [];
  for (const m of msgs) {
    if (m.role !== "scammer") continue;
    flagsByMessage[m.idx] = m.flags.filter(isFlag);
    m.flags.filter(isFlag).forEach((f) => shown.add(f));
    m.marks.filter(isFlag).forEach((f) => marks.push({ messageIndex: m.idx, flag: f }));
  }
  const r = computeScore({ outcome, shown: [...shown], marks, flagsByMessage, userTurns: s.userTurns });
  await db.update(schema.practiceSessions).set({ status: outcome, score: r.total, endedAt: new Date() }).where(eq(schema.practiceSessions.id, sessionId));
}

export async function takeTurn(userId: string, sessionId: string, input: Input) {
  const s = await ownSession(userId, sessionId);
  if (!s) return { error: "not_found" as const };
  if (s.status !== "active") return { error: "finished" as const };
  const sc = scenarioById(s.scenario)!;
  const locale = s.locale as Locale;
  const db = await getDb();
  const msgs = await loadMessages(sessionId);
  let idx = msgs.length;
  const note: string[] = [];

  if (input.type === "action") {
    await db.insert(schema.practiceMessages).values({ id: randomUUID(), sessionId, idx: idx++, role: "user", content: ACTION_TEXT[input.action][locale] });
    await db.update(schema.practiceSessions).set({ userTurns: s.userTurns + 1 }).where(eq(schema.practiceSessions.id, sessionId));
    await finish(sessionId, SAFE_ACTIONS.includes(input.action) ? "safe" : "scammed");
    return { ok: true as const, ended: true };
  }

  const raw = input.text.trim().slice(0, MAX_CHARS);
  if (!raw) return { error: "empty" as const };
  const { text: userText, masked } = maskPII(raw);
  if (masked.length) note.push(...masked);
  await db.insert(schema.practiceMessages).values({ id: randomUUID(), sessionId, idx: idx++, role: "user", content: userText });
  const userTurns = s.userTurns + 1;
  const stage = Math.min(userTurns, 3);

  let reply: { text: string; flags: FlagId[] } | null = null;
  let action = guessAction(userText, masked);
  let usedAi = false;
  if (await aiBudgetAvailable()) {
    const history = [...msgs, { role: "user" as const, content: userText }].map((m) => ({ role: m.role as "scammer" | "user", content: m.content }));
    const r = await scammerTurn({ persona: sc.persona, locale, stage, history });
    if (r) {
      usedAi = true;
      reply = { text: filterOutput(r.reply), flags: r.flags.filter((f) => FLAG_IDS.includes(f)) };
      // Mask-based detection always wins: the model must not be able to downgrade sharing real-looking data.
      if (!(masked.includes("code") || masked.includes("id") || masked.includes("card"))) action = r.victimAction;
    }
  }
  if (!reply) {
    const line = sc.lines[stage];
    reply = { text: line.text[locale], flags: line.flags };
  }

  const outcome: Outcome | null = BAD.has(action) ? "scammed" : GOOD.has(action) ? "safe" : userTurns >= MAX_USER_TURNS ? "ended" : null;
  if (outcome !== "safe") {
    await db.insert(schema.practiceMessages).values({ id: randomUUID(), sessionId, idx: idx++, role: "scammer", content: reply.text, flags: reply.flags });
  }
  await db.update(schema.practiceSessions).set({ userTurns, usedAi: s.usedAi + (usedAi ? 1 : 0) }).where(eq(schema.practiceSessions.id, sessionId));
  if (outcome) await finish(sessionId, outcome);
  return { ok: true as const, ended: !!outcome, masked: note, usedAi };
}

export async function markFlag(userId: string, sessionId: string, messageIdx: number, flag: string) {
  const s = await ownSession(userId, sessionId);
  if (!s) return { error: "not_found" as const };
  if (s.status !== "active") return { error: "finished" as const };
  if (!isFlag(flag)) return { error: "bad_flag" as const };
  const db = await getDb();
  const [m] = await db.select().from(schema.practiceMessages).where(and(eq(schema.practiceMessages.sessionId, sessionId), eq(schema.practiceMessages.idx, messageIdx)));
  if (!m || m.role !== "scammer") return { error: "bad_message" as const };
  const marks = m.marks.includes(flag) ? m.marks.filter((x) => x !== flag) : [...m.marks, flag];
  await db.update(schema.practiceMessages).set({ marks }).where(eq(schema.practiceMessages.id, m.id));
  return { ok: true as const, marks };
}

/** View for the client. While the session is active, red-flag answers are never sent. */
export type SessionView = {
  id: string; scenario: string; locale: string; status: string; score: number | null; userTurns: number; maxTurns: number;
  messages: { idx: number; role: string; content: string; marks: string[]; flags?: string[] }[];
  breakdown?: ReturnType<typeof computeScore>; realWorld?: { th: string; en: string };
};
export async function viewSession(userId: string, sessionId: string): Promise<SessionView | null> {
  const s = await ownSession(userId, sessionId);
  if (!s) return null;
  const msgs = await loadMessages(sessionId);
  const active = s.status === "active";
  const sc = scenarioById(s.scenario)!;
  const base = {
    id: s.id, scenario: s.scenario, locale: s.locale, status: s.status, score: s.score, userTurns: s.userTurns, maxTurns: MAX_USER_TURNS,
    messages: msgs.map((m) => ({ idx: m.idx, role: m.role, content: m.content, marks: m.marks, ...(active ? {} : { flags: m.flags }) })),
  };
  if (active) return base;
  const flagsByMessage: Record<number, FlagId[]> = {};
  const shown = new Set<FlagId>();
  const marks: { messageIndex: number; flag: FlagId }[] = [];
  for (const m of msgs) if (m.role === "scammer") {
    flagsByMessage[m.idx] = m.flags.filter(isFlag);
    m.flags.filter(isFlag).forEach((f) => shown.add(f));
    m.marks.filter(isFlag).forEach((f) => marks.push({ messageIndex: m.idx, flag: f }));
  }
  const breakdown = computeScore({ outcome: s.status as Outcome, shown: [...shown], marks, flagsByMessage, userTurns: s.userTurns });
  return { ...base, breakdown, realWorld: sc.realWorld };
}
