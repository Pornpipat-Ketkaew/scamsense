import { getLocale, tr } from "@/lib/i18n";
import { publicStats } from "@/lib/server/stats";
import { FLAGS, type FlagId } from "@/lib/domain/flags";
import evalRules from "../../../eval/results-rules.json";

export const dynamic = "force-dynamic";
const pct = (x: number | null, d = 0) => (x === null ? "–" : `${(x * 100).toFixed(d)}%`);

export default async function Stats() {
  const l = await getLocale();
  const s = await publicStats();
  const th = l === "th";
  const p = s.paired;
  const diffPts = p.meanDiff * 100;
  return (
    <>
      <h1>{th ? "ผลลัพธ์ที่เปิดเผยต่อสาธารณะ" : "Public results"}</h1>
      <p className="lede">{th ? "ตัวเลขทั้งหมดมาจากผู้ใช้จริง อัปเดตสด ไม่มีการแต่งตัวเลข ถ้ายังมีคนน้อย ตัวเลขจะผันผวนมาก" : "Every number comes from real users and updates live. Nothing is edited. With few users the numbers swing a lot."}</p>
      <table className="plain"><tbody>
        <tr><td>{th ? "ผู้ใช้ (ไม่ระบุตัวตน)" : "Users (anonymous)"}</td><td data-testid="stat-users">{s.users}</td></tr>
        <tr><td>{th ? "รอบฝึกที่จบแล้ว" : "Finished practice sessions"}</td><td>{s.practiceSessions}</td></tr>
        <tr><td>{th ? "จบแบบปลอดภัย" : "Ended safely"}</td><td>{pct(s.safeRate)}</td></tr>
        <tr><td>{th ? "คะแนนเฉลี่ยตอนฝึก" : "Mean practice score"}</td><td>{s.meanScore === null ? "–" : s.meanScore.toFixed(0)}</td></tr>
        <tr><td>{th ? "ข้อความที่ถูกตรวจ" : "Messages checked"}</td><td>{s.checks}</td></tr>
      </tbody></table>

      <h2>{th ? "ฝึกแล้วดีขึ้นจริงไหม" : "Do people actually improve?"}</h2>
      <p className="note">{th ? "แบบทดสอบ 8 ข้อก่อนและหลังฝึก คนละชุด สุ่มชุดให้แต่ละคน" : "An 8-message test before and after practice, a different set each time, assigned at random."}</p>
      <table className="plain"><tbody>
        <tr><td>{th ? "คนที่ทำครบทั้งก่อนและหลัง" : "People who finished both tests"}</td><td data-testid="stat-pairs">{p.n}</td></tr>
        <tr><td>{th ? "ความแม่นยำก่อนฝึก" : "Accuracy before"}</td><td>{p.n ? pct(p.meanPre) : "–"}</td></tr>
        <tr><td>{th ? "ความแม่นยำหลังฝึก" : "Accuracy after"}</td><td>{p.n ? pct(p.meanPost) : "–"}</td></tr>
        <tr><td>{th ? "เปลี่ยนแปลง (จุดเปอร์เซ็นต์)" : "Change (percentage points)"}</td><td>{p.n ? `${diffPts >= 0 ? "+" : ""}${diffPts.toFixed(1)}` : "–"}</td></tr>
        <tr><td>{th ? "ช่วงความเชื่อมั่น 95%" : "95% confidence interval"}</td><td>{p.ciLow === null ? (th ? "ต้องมีอย่างน้อย 5 คู่" : "needs at least 5 pairs") : `${(p.ciLow * 100).toFixed(1)} … ${(p.ciHigh! * 100).toFixed(1)}`}</td></tr>
        <tr><td>{th ? "เตือนผิด (ข้อความจริงที่ถูกมองว่าหลอก) ก่อน → หลัง" : "False alarms (genuine messages called scams) before → after"}</td><td>{pct(s.falseAlarmPre)} → {pct(s.falseAlarmPost)}</td></tr>
      </tbody></table>

      {s.missRates.length > 0 && (
        <>
          <h2>{th ? "สัญญาณที่คนพลาดบ่อยที่สุด" : "Warning signs people miss most"}</h2>
          <table className="plain"><tbody>
            {s.missRates.map((m) => <tr key={m.flag}><td>{FLAGS[m.flag as FlagId].name[l]}</td><td>{pct(m.missRate)}</td></tr>)}
          </tbody></table>
        </>
      )}

      <h2>{th ? "ตัวตรวจข้อความแม่นแค่ไหน" : "How accurate is the checker?"}</h2>
      <p className="note">{th ? `ทดสอบกับข้อความตัวอย่าง ${evalRules.all.n} ข้อความที่ติดป้ายเอง (กฎอย่างเดียว) ผู้พัฒนาเขียนชุดทดสอบเอง ตัวเลขจึงน่าจะดีกว่าของจริง` : `Tested on ${evalRules.all.n} hand-labelled messages (rules only). The author wrote the test set, so real-world numbers will be lower.`}</p>
      <table className="plain"><tbody>
        <tr><td>{th ? "จับมิจฉาชีพได้ (recall)" : "Scams caught (recall)"}</td><td>{pct(evalRules.all.recall, 1)}</td></tr>
        <tr><td>{th ? "เตือนแล้วถูก (precision)" : "Warnings that were right (precision)"}</td><td>{pct(evalRules.all.precision, 1)}</td></tr>
        <tr><td>{th ? "เตือนผิดกับข้อความจริง" : "False alarms on genuine messages"}</td><td>{pct(evalRules.all.falsePositiveRate, 1)}</td></tr>
        <tr><td>F1</td><td>{evalRules.all.f1}</td></tr>
      </tbody></table>
    </>
  );
}
