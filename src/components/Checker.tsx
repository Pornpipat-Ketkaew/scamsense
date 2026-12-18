"use client";
import { useState } from "react";
import { FLAGS, type FlagId } from "@/lib/domain/flags";

type Evidence = { flag: FlagId; quote: string; source: string };
type Result = { id: string; text: string; verdict: "scam" | "suspicious" | "likely_safe"; evidence: Evidence[]; usedAi: boolean; reasonTh?: string; reasonEn?: string; maskedKinds: string[] };

const EXAMPLES = {
  scam: { th: "[Banyan Bank] ตรวจพบการเข้าสู่ระบบผิดปกติ บัญชีของคุณจะถูกระงับภายใน 30 นาที ยืนยันตัวตนที่ https://banyan-verify.example/c", en: "[Banyan Bank] Unusual login detected. Your account will be frozen within 30 minutes. Verify at https://banyan-verify.example/c" },
  safe: { th: "รหัส OTP ของคุณคือ 482913 ห้ามบอกรหัสนี้กับผู้อื่น รหัสนี้ใช้ได้ 5 นาที", en: "Your OTP is 482913. Never share it with anyone, including bank staff. Valid for 5 minutes." },
};

function highlight(text: string, evidence: Evidence[]) {
  const ranges: [number, number][] = [];
  const lower = text.toLowerCase();
  for (const e of evidence) {
    const i = lower.indexOf(e.quote.toLowerCase());
    if (i >= 0 && !ranges.some(([a, b]) => i < b && i + e.quote.length > a)) ranges.push([i, i + e.quote.length]);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const out: React.ReactNode[] = [];
  let pos = 0;
  ranges.forEach(([a, b], k) => { out.push(text.slice(pos, a)); out.push(<mark key={k} style={{ background: "var(--red-bg)", color: "var(--red)", padding: "0 2px" }}>{text.slice(a, b)}</mark>); pos = b; });
  out.push(text.slice(pos));
  return out;
}

export default function Checker({ locale, strings: s }: { locale: "th" | "en"; strings: Record<string, string> }) {
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [fb, setFb] = useState(false);

  async function check() {
    setBusy(true); setErr(""); setRes(null); setFb(false);
    try {
      const r = await fetch("/api/check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, consent }) });
      if (!r.ok) { setErr(r.status === 429 ? s.limited : (await r.json().catch(() => ({}))).error === "too_short" ? s.tooShort : s.error); return; }
      setRes(await r.json());
    } catch { setErr(s.error); } finally { setBusy(false); }
  }
  async function feedback(value: "right" | "wrong") {
    if (!res) return;
    await fetch(`/api/check/${res.id}/feedback`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ value }) });
    setFb(true);
  }

  const tone = res?.verdict === "scam" ? "var(--red)" : res?.verdict === "suspicious" ? "var(--amber)" : "var(--green)";
  return (
    <>
      <h1>{s.checkTitle}</h1>
      <p className="lede">{s.checkIntro}</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} rows={6} placeholder={s.checkPlaceholder} aria-label={s.checkPlaceholder} style={{ width: "100%" }} data-testid="check-input" />
      <p className="note">
        {s.examples}:{" "}
        <button className="flag-btn" onClick={() => setText(EXAMPLES.scam[locale])}>{s.exScam}</button>{" · "}
        <button className="flag-btn" onClick={() => setText(EXAMPLES.safe[locale])}>{s.exSafe}</button>
      </p>
      <label style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: "0.9rem" }}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} style={{ marginTop: 6 }} data-testid="consent" /> <span>{s.consent}</span>
      </label>
      <p className="note">{s.noStore}</p>
      <button onClick={check} disabled={busy || text.trim().length < 4} data-testid="check-btn">{busy ? "…" : s.checkButton}</button>
      {err && <div className="alert" role="alert">{err}</div>}

      {res && (
        <section data-testid="check-result" style={{ marginTop: 28 }}>
          <div style={{ borderLeft: `4px solid ${tone}`, paddingLeft: 14 }}>
            <div style={{ fontSize: "1.4rem", fontWeight: 700, color: tone }} data-testid="verdict" data-verdict={res.verdict}>{s[`verdict_${res.verdict}`]}</div>
            <div className="note">{res.usedAi ? s.usedAiYes : s.usedAiNo}</div>
          </div>
          <p style={{ whiteSpace: "pre-wrap", border: "1px solid var(--rule)", padding: 12, borderRadius: 6, background: "var(--paper)" }}>{highlight(res.text, res.evidence)}</p>
          {res.maskedKinds.length > 0 && <p className="note">{s.maskedNotice}</p>}
          <h2>{s.evidence}</h2>
          {res.evidence.length === 0 ? <p className="note">{s.noEvidence}</p> : (
            <ul className="rule-list">
              {res.evidence.map((e) => (
                <li key={e.flag}><div style={{ padding: "10px 4px" }}>
                  <strong>{FLAGS[e.flag].name[locale]}</strong> <span className="tag">“{e.quote}”</span>
                  <span style={{ display: "block", color: "var(--muted)", fontSize: "0.9rem" }}>{FLAGS[e.flag].tip[locale]}</span>
                </div></li>
              ))}
            </ul>
          )}
          {(locale === "th" ? res.reasonTh : res.reasonEn) && <p>{locale === "th" ? res.reasonTh : res.reasonEn}</p>}
          <div className="callout"><strong>{s.whatToDo}</strong><br />{s.whatToDoText}</div>
          <p className="note">{s.wasRight}{" "}
            {fb ? s.thanks : <><button className="ghost" onClick={() => feedback("right")}>{s.right}</button>{" "}<button className="ghost" onClick={() => feedback("wrong")}>{s.wrong}</button></>}
          </p>
        </section>
      )}
    </>
  );
}
