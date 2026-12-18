import type { Metadata } from "next";
import "@fontsource/ibm-plex-sans-thai/400.css";
import "@fontsource/ibm-plex-sans-thai/700.css";
import "./globals.css";
import { getLocale, tr } from "@/lib/i18n";
import LangSwitch from "@/components/LangSwitch";

export const metadata: Metadata = {
  title: "ScamSense",
  description: "Practise spotting scams in a safe simulation. ฝึกจับมิจฉาชีพในที่ปลอดภัย",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const l = await getLocale();
  return (
    <html lang={l}>
      <body>
        <header className="top">
          <div className="wrap">
            <a className="brand" href="/">ScamSense</a>
            <nav>
              <a href="/practice">{tr("navPractice", l)}</a>
              <a href="/check">{tr("navCheck", l)}</a>
              <a href="/stats">{tr("navStats", l)}</a>
              <a href="/about">{tr("navAbout", l)}</a>
            </nav>
            <LangSwitch label={tr("language", l)} next={l === "th" ? "en" : "th"} />
          </div>
        </header>
        <main><div className="wrap">{children}</div></main>
        <footer><div className="wrap">{tr("footer", l)}</div></footer>
      </body>
    </html>
  );
}
