"use client";
import { useState } from "react";

export default function EraseButton({ label, done }: { label: string; done: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  async function erase() {
    setState("busy");
    await fetch("/api/me", { method: "DELETE" });
    setState("done");
  }
  return state === "done" ? <p className="callout" role="status">{done}</p> : <button className="ghost" onClick={erase} disabled={state === "busy"} data-testid="erase">{label}</button>;
}
