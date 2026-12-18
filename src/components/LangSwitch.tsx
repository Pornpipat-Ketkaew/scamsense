"use client";
import { useRouter } from "next/navigation";

export default function LangSwitch({ label, next }: { label: string; next: "th" | "en" }) {
  const router = useRouter();
  return (
    <button className="ghost lang" onClick={() => { document.cookie = `ss_lang=${next}; path=/; max-age=31536000; samesite=lax`; router.refresh(); }} aria-label="Switch language">
      {label}
    </button>
  );
}
