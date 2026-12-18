"use client";
import { useEffect, useState } from "react";

type Q = { locked: true; need: number; have: number } | { done: true; result: { correct: number; total: number; falseAlarms: number } } | { form: string; items: { id: string; text: string }[] };

export default function Quiz({ kind, locale, strings: s }: { kind: "pre" | "post"; locale: "th" | "en"; strings: Record<string, string> }) {
  const [q, setQ] = useState<Q | null>(null);
  const [ans, setAns] = useState<Record<string, boolean>>({});
  const [res, setRes] = useState<{ correct: number; total: number; falseAlarms: number; review: { id: string; scam: boolean; yours: boolean }[] } | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => { fetch(`/api/test/${kind}?locale=${locale}`).then((r) => r.json()).then(setQ).catch(() => setErr(s.error)); }, [kind, locale, s.error]);

  async function submit() {
    const r = await fetch(`/api/test/${kind}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ answers: ans }) });
    if (!r.ok) { setErr(s.error); return; }
    setRes(await r.json());
  }
  if (err) return <div className="alert">{err}</div>;
  if (!q) return <p className="note">…</p>;
  const title = kind === "pre" ? s.quizPreTitle : s.quizPostTitle;

  if ("locked" in q) return <><h1>{title}</h1><p>{s.quizLocked.replace("{n}", String(q.need)).replace("{h}", String(q.have))}</p><a className="btn" href="/practice">{s.navPractice}</a></>;
  if ("done" in q) return <><h1>{title}</h1><p data-testid="quiz-done">{s.quizDone}: {q.result.correct}/{q.result.total}</p><a className="btn" href={kind === "pre" ? "/practice" : "/stats"}>{kind === "pre" ? s.start : s.navStats}</a></>;
  if (res) return (
    <>
      <h1>{title}</h1>
      <div className="score"><span className="n" data-testid="quiz-score">{res.correct}</span><span>/ {res.total}</span></div>
      <p className="note">{s.quizFalseAlarms}: {res.falseAlarms}</p>
      <a className="btn" href={kind === "pre" ? "/practice" : "/stats"}>{kind === "pre" ? s.start : s.navStats}</a>
    </>
  );
  const complete = q.items.every((i) => typeof ans[i.id] === "boolean");
  return (
    <>
      <h1>{title}</h1>
      <p className="lede">{s.quizIntro}</p>
      <ol style={{ padding: 0, listStyle: "none" }}>
        {q.items.map((i, k) => (
          <li key={i.id} style={{ borderTop: "1px solid var(--rule)", padding: "14px 0" }}>
            <div className="note">{k + 1}/{q.items.length}</div>
            <div style={{ whiteSpace: "pre-wrap", marginBottom: 8 }}>{i.text}</div>
            <div style={{ display: "flex", gap: 8 }} role="group" aria-label={`${k + 1}`}>
              <button className={ans[i.id] === true ? "" : "ghost"} aria-pressed={ans[i.id] === true} onClick={() => setAns({ ...ans, [i.id]: true })} data-testid={`q-${k}-scam`}>{s.quizScam}</button>
              <button className={ans[i.id] === false ? "" : "ghost"} aria-pressed={ans[i.id] === false} onClick={() => setAns({ ...ans, [i.id]: false })} data-testid={`q-${k}-real`}>{s.quizReal}</button>
            </div>
          </li>
        ))}
      </ol>
      <button disabled={!complete} onClick={submit} data-testid="quiz-submit">{s.send}</button>
    </>
  );
}
