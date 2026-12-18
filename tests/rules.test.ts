import { describe, it, expect } from "vitest";
import { runRules, linkRisk } from "@/lib/domain/rules";
import { blend } from "@/lib/domain/blend";

const flags = (t: string) => runRules(t).hits.map((h) => h.flag).sort();

describe("rules engine", () => {
  it("flags the classic bank phishing SMS as scam", () => {
    const r = runRules("[Banyan Bank] ตรวจพบการเข้าสู่ระบบผิดปกติ บัญชีจะถูกระงับภายใน 30 นาที ยืนยันที่ https://banyan-verify.example/c");
    expect(r.verdict).toBe("scam");
    expect(r.hits.map((h) => h.flag)).toEqual(expect.arrayContaining(["URGENCY", "THREAT", "SUSPICIOUS_LINK"]));
  });
  it("does not flag a genuine OTP notice that warns not to share the code", () => {
    const r = runRules("รหัส OTP ของคุณคือ 482913 ห้ามบอกรหัสนี้กับผู้อื่น รหัสนี้ใช้ได้ 5 นาที");
    expect(r.verdict).toBe("likely_safe");
    expect(flags("Your OTP is 482913. Never share it with anyone, including bank staff.")).not.toContain("ASKS_OTP");
  });
  it("flags a request for the OTP", () => {
    expect(flags("Please read me the OTP you just received")).toContain("ASKS_OTP");
    expect(flags("ช่วยบอกรหัส OTP 6 หลักให้ผมด้วย")).toContain("ASKS_OTP");
  });
  it("treats official domains as safe and lookalikes as risky", () => {
    expect(linkRisk("https://www.kasikornbank.com/th")).toBe(0);
    expect(linkRisk("https://kasikornbank.com.verify-login.top/x")).toBeGreaterThanOrEqual(0.4);
    expect(linkRisk("https://bit.ly/3abc")).toBeGreaterThanOrEqual(0.4);
    expect(linkRisk("http://192.168.4.7/pay")).toBeGreaterThanOrEqual(0.5);
    expect(linkRisk("https://news.example/story")).toBe(0.2);
  });
  it("keeps an ordinary delivery notice with an official link likely safe", () => {
    expect(runRules("พัสดุของคุณจะถึงวันนี้ ติดตามได้ที่ https://swiftparcel.example/track/SP123").verdict).toBe("likely_safe");
  });
  it("catches a task scam and an investment scam", () => {
    expect(runRules("งานเสริมกดไลก์ รายได้ 300-1,500 บาท/วัน ไม่ต้องมีประสบการณ์ แอดไลน์ @brighttask-hr").verdict).toBe("scam");
    expect(runRules("Guaranteed 30% per month. Deposit first to unlock withdrawals, add us on Telegram").verdict).toBe("scam");
  });
});

describe("blend", () => {
  const rules = runRules("Your parcel is held, pay the customs fee at https://swiftparcel-pay.example/t within 24 hours");
  it("drops AI quotes that are not in the message", () => {
    const b = blend("hello there", runRules("hello there"), { verdict: "scam", confidence: 0.9, flags: ["URGENCY"], quotes: [{ flag: "URGENCY", quote: "act in 5 minutes" }], reasonTh: "", reasonEn: "" });
    expect(b.evidence).toHaveLength(0);
    expect(b.verdict).toBe("suspicious"); // AI says scam, rules say safe, and there is no evidence
  });
  it("shows disagreement as suspicious and agreement as is", () => {
    const text = "Your parcel is held, pay the customs fee at https://swiftparcel-pay.example/t within 24 hours";
    expect(blend(text, rules, { verdict: "scam", confidence: 0.9, flags: [], quotes: [], reasonTh: "", reasonEn: "" }).verdict).toBe(rules.verdict);
    expect(blend(text, rules, { verdict: "likely_safe", confidence: 0.8, flags: [], quotes: [], reasonTh: "", reasonEn: "" }).verdict).toBe("suspicious");
  });
  it("falls back to rules only when the AI is unavailable", () => {
    const b = blend("x", runRules("x"), null);
    expect(b.usedAi).toBe(false);
  });
});
