import { getLocale, tr } from "@/lib/i18n";

export default async function Home() {
  const l = await getLocale();
  return (
    <>
      <h1>{tr("tagline", l)}</h1>
      <p className="lede">{tr("intro", l)}</p>
      <p><a className="btn" href="/practice">{tr("start", l)}</a>{" "}<a className="btn ghost" href="/check">{tr("navCheck", l)}</a></p>
    </>
  );
}
