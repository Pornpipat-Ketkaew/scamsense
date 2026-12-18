"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ScenarioList({ locale, items, errorText, limitedText }: { locale: string; items: { id: string; title: string; blurb: string }[]; errorText: string; limitedText: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");
  async function go(id: string) {
    setBusy(id); setErr("");
    const res = await fetch("/api/practice", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ scenario: id, locale }) });
    if (!res.ok) { setErr(res.status === 429 ? limitedText : errorText); setBusy(null); return; }
    const data = await res.json();
    router.push(`/practice/s/${data.id}`);
  }
  return (
    <>
      {err && <div className="alert" role="alert">{err}</div>}
      <ul className="rule-list">
        {items.map((s, i) => (
          <li key={s.id}>
            <button className="row" onClick={() => go(s.id)} disabled={busy !== null} data-testid={`scenario-${s.id}`}>
              <span><strong>{i + 1}. {s.title}</strong><span className="sub">{s.blurb}</span></span>
              <span className="tag">{busy === s.id ? "…" : "→"}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
