import { getLocale, tr } from "@/lib/i18n";

export default async function Home() {
  const l = await getLocale();
  return (
    <>
      <h1>{tr("tagline", l)}</h1>
      <p className="lede">{tr("intro", l)}</p>
      <p>
        <a className="btn" href="/test/pre" data-testid="cta-start">{tr("start", l)}</a>{" "}
        <a className="btn ghost" href="/check">{tr("navCheck", l)}</a>{" "}
        <a className="btn ghost" href="/stats">{tr("navStats", l)}</a>
      </p>
      <p className="note">{l === "th" ? "เริ่มด้วยแบบทดสอบสั้นๆ 8 ข้อ แล้วฝึก แล้วทำแบบทดสอบอีกครั้ง เพื่อดูว่าคุณดีขึ้นแค่ไหน" : "Start with a short 8-message test, practise, then test again to see how much you improved."}</p>
    </>
  );
}
