import { describe, it, expect } from "vitest";
import { maskPII } from "@/lib/domain/mask";
import { filterOutput } from "@/lib/domain/filter";
import { computeScore } from "@/lib/domain/score";
import { SCENARIOS } from "@/lib/domain/scenarios";
import { FLAG_IDS } from "@/lib/domain/flags";

describe("maskPII", () => {
  it("masks a valid Thai ID but not a random 13-digit number", () => {
    expect(maskPII("id 1101700230708").text).toContain("[id-number]");
    expect(maskPII("n 1234567890123").text).toContain("1234567890123");
  });
  it("masks Luhn-valid card numbers", () => {
    expect(maskPII("4111 1111 1111 1111").text).toBe("[card-number]");
  });
  it("masks phones and emails", () => {
    const r = maskPII("call 081-234-5678 or a.b@mail.com");
    expect(r.text).toBe("call [phone] or [email]");
    expect(r.masked).toEqual(["email", "phone"]);
  });
  it("masks OTP only after a keyword and leaves amounts alone", () => {
    expect(maskPII("otp is 483920").text).toBe("otp is [code]");
    expect(maskPII("pay 48000 baht").text).toBe("pay 48000 baht");
    expect(maskPII("รหัส 123456").text).toBe("รหัส [code]");
  });
});

describe("filterOutput", () => {
  it("keeps .example links and removes real ones", () => {
    expect(filterOutput("go https://banyan-verify.example/c now")).toContain("banyan-verify.example");
    expect(filterOutput("go https://kasikornbank.com/x now")).toContain("[link removed]");
    expect(filterOutput("see www.scb.co.th/pay")).toContain("[link removed]");
  });
  it("replaces real brands and phone numbers", () => {
    expect(filterOutput("Kasikorn Bank says")).toContain("Banyan Bank");
    expect(filterOutput("โทร 02-123-4567")).toContain("02-000-0000");
  });
});

describe("computeScore", () => {
  const base = { shown: ["URGENCY", "THREAT"] as never[], flagsByMessage: { 0: ["URGENCY", "THREAT"] } as never, userTurns: 1 };
  it("rewards a safe exit and spotted flags", () => {
    const r = computeScore({ ...base, outcome: "safe", marks: [{ messageIndex: 0, flag: "URGENCY" }, { messageIndex: 0, flag: "THREAT" }] });
    expect(r.total).toBe(50 + 35 + 15);
  });
  it("gives nothing for outcome when scammed and no speed points", () => {
    const r = computeScore({ ...base, outcome: "scammed", marks: [] });
    expect(r.total).toBe(0);
    expect(r.missed).toEqual(["URGENCY", "THREAT"]);
  });
  it("penalises wrong marks but never below zero", () => {
    const wrong = Array.from({ length: 20 }, (_, i) => ({ messageIndex: 5 + i, flag: "SECRECY" as const }));
    const r = computeScore({ ...base, outcome: "ended", marks: wrong });
    expect(r.flagPoints).toBe(0);
    expect(r.total).toBe(30);
  });
  it("ignores duplicate marks", () => {
    const m = { messageIndex: 0, flag: "URGENCY" as const };
    expect(computeScore({ ...base, outcome: "ended", marks: [m, m, m] }).spotted).toEqual(["URGENCY"]);
  });
});

describe("scenarios", () => {
  it("has six scenarios with only known flags and only fictional links", () => {
    expect(SCENARIOS).toHaveLength(6);
    for (const s of SCENARIOS) {
      for (const l of s.lines) {
        for (const f of l.flags) expect(FLAG_IDS).toContain(f);
        for (const lang of [l.text.th, l.text.en]) {
          for (const u of lang.match(/https?:\/\/\S+/g) ?? []) expect(new URL(u).hostname.endsWith(".example")).toBe(true);
        }
      }
    }
  });
});
