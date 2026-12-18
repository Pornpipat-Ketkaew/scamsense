"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { FLAG_IDS, FLAGS, type FlagId } from "@/lib/domain/flags";

type Msg = { idx: number; role: "scammer" | "user"; content: string; marks: string[]; flags?: string[] };
type View = {
  id: string; scenario: string; status: "active" | "safe" | "ended" | "scammed"; score: number | null; userTurns: number; maxTurns: number;
  messages: Msg[]; masked?: string[];
  breakdown?: { total: number; outcomePoints: number; flagPoints: number; speedPoints: number; spotted: string[]; missed: string[]; wrong: number };
  realWorld?: { th: string; en: string };
};
type Props = { id: string; locale: "th" | "en"; strings: Record<string, string>; scenarios: Record<string, { title: string; channel: string }> };

export default function Chat({ id, locale, strings: s, scenarios }: Props) {
  const [v, setV] = useState<View | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [maskedNote, setMaskedNote] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const r = await fetch(`/api/practice/${id}`);
    if (!r.ok) { setErr(s.error); return; }
    setV(await r.json());
  }, [id, s.error]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [v?.messages.length]);

  async function post(url: string, body: unknown) {
    setBusy(true); setErr("");
    try {
      const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) { setErr(r.status === 429 ? s.limited : s.error); return null; }
      return await r.json();
    } catch { setErr(s.error); return null; } finally { setBusy(false); }
  }

  async function send() {
    const t = text.trim();
    if (!t || busy) return;
    const data = await post(`/api/practice/${id}/turn`, { type: "text", text: t });
    if (data) { setV(data); setText(""); setMaskedNote((data.masked ?? []).length > 0); }
  }
  async function act(action: string) {
    const data = await post(`/api/practice/${id}/turn`, { type: "action", action });
    if (data) setV(data);
  }
  async function toggle(idx: number, flag: string) {
    if (!v) return;
    // Optimistic: flip the chip immediately, restore it if the server refuses.
    const before = v;
    setV({ ...v, messages: v.messages.map((m) => (m.idx === idx ? { ...m, marks: m.marks.includes(flag) ? m.marks.filter((x) => x !== flag) : [...m.marks, flag] } : m)) });
    try {
      const r = await fetch(`/api/practice/${id}/mark`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ idx, flag }) });
      if (!r.ok) { setV(before); setErr(s.error); }
    } catch { setV(before); setErr(s.error); }
  }

  if (!v) return <p className="note">{err || "…"}</p>;
  const sc = scenarios[v.scenario];
  const active = v.status === "active";
  const fl = (f: string) => FLAGS[f as FlagId]?.name[locale] ?? f;

  return (
    <>
      <h1>{sc.title}</h1>
      <div className="chat">
        <div className="chat-head">
          <span>{s.scammer} · {sc.channel.toUpperCase()}</span>
          {active && <span>{s.turnsLeft}: {v.maxTurns - v.userTurns}</span>}
        </div>
        <div className="msgs" aria-live="polite">
          {v.messages.map((m) => {
            const isAction = m.role === "user" && m.content.startsWith("[") && m.content.endsWith("]");
            return (
              <div key={m.idx} className={`msg ${m.role}${isAction ? " system" : ""}`} data-testid={`msg-${m.idx}`}>
                <div className="who">{m.role === "user" ? s.you : s.scammer}</div>
                <div className="bubble">{m.content}</div>
                {m.role === "scammer" && (
                  <>
                    {active ? (
                      <>
                        <div><button className="flag-btn" onClick={() => setOpen(open === m.idx ? null : m.idx)} data-testid={`flag-open-${m.idx}`}>{s.flagThis}{m.marks.length ? ` (${m.marks.length})` : ""}</button></div>
                        {open === m.idx && (
                          <div className="flag-pick" role="group" aria-label={s.flagThis}>
                            {FLAG_IDS.map((f) => (
                              <button key={f} className={`ghost ${m.marks.includes(f) ? "on" : ""}`} aria-pressed={m.marks.includes(f)} onClick={() => toggle(m.idx, f)}>{fl(f)}</button>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="chips">
                        {(m.flags ?? []).map((f) => <span key={f} className={`chip ${m.marks.includes(f) ? "spotted" : "missed"}`}>{m.marks.includes(f) ? "✓" : "✗"} {fl(f)}</span>)}
                        {m.marks.filter((f) => !(m.flags ?? []).includes(f)).map((f) => <span key={f} className="chip wrong">{fl(f)}</span>)}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
          {busy && <div className="msg" aria-hidden="true"><div className="who">{s.scammer}</div><div className="bubble" data-testid="typing">…</div></div>}
          <div ref={end} />
        </div>
        {active && (
          <>
            <div className="actions">
              {(["tap_link", "hang_up", "call_official", "ask_someone"] as const).map((a) => (
                <button key={a} className="ghost" onClick={() => act(a)} disabled={busy} data-testid={`act-${a}`}>{s[`act_${a}`]}</button>
              ))}
            </div>
            <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
              <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={2} placeholder={s.placeholder} aria-label={s.placeholder}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} data-testid="input" />
              <button type="submit" disabled={busy || !text.trim()} data-testid="send">{s.send}</button>
            </form>
          </>
        )}
      </div>
      {err && <div className="alert" role="alert">{err}</div>}
      {active && <p className="note">{maskedNote ? s.maskedNotice : s.fakeNotice}</p>}

      {!active && v.breakdown && (
        <section data-testid="debrief">
          <h2>{s.debrief}</h2>
          <p>{s[`outcome_${v.status}`]}</p>
          <div className="score"><span className="n" data-testid="score">{v.breakdown.total}</span><span>/ 100</span></div>
          <table className="plain"><tbody>
            <tr><td>{s.scoreOutcome}</td><td>{v.breakdown.outcomePoints} / 50</td></tr>
            <tr><td>{s.scoreFlags} ({v.breakdown.spotted.length}/{v.breakdown.spotted.length + v.breakdown.missed.length})</td><td>{v.breakdown.flagPoints} / 35</td></tr>
            <tr><td>{s.scoreSpeed}</td><td>{v.breakdown.speedPoints} / 15</td></tr>
          </tbody></table>
          {v.breakdown.missed.length > 0 && (
            <>
              <h2>{s.missed}</h2>
              <ul className="rule-list">
                {v.breakdown.missed.map((f) => (
                  <li key={f}><div style={{ padding: "10px 4px" }}><strong>{fl(f)}</strong><span className="sub" style={{ display: "block", color: "var(--muted)", fontSize: "0.9rem" }}>{FLAGS[f as FlagId].tip[locale]}</span></div></li>
                ))}
              </ul>
            </>
          )}
          {v.realWorld && <div className="callout"><strong>{s.realWorld}</strong><br />{v.realWorld[locale]}</div>}
          <p><a className="btn" href="/practice">{s.tryAnother}</a>{" "}<a className="btn ghost" href="/test/post">{s.quizPostTitle}</a></p>
        </section>
      )}
    </>
  );
}
