import { getLocale } from "@/lib/i18n";
import EraseButton from "@/components/EraseButton";

export default async function About() {
  const l = await getLocale();
  const th = l === "th";
  return (
    <>
      <h1>{th ? "เกี่ยวกับ ScamSense" : "About ScamSense"}</h1>
      <p className="lede">{th ? "โครงการเพื่อการเรียนรู้ที่ช่วยให้คนฝึกจับมิจฉาชีพในที่ปลอดภัย และวัดผลว่าได้ผลจริงหรือไม่" : "A learning project that lets people practise spotting scams safely, and measures whether it really works."}</p>

      <h2>{th ? "ข้อมูลที่เก็บ" : "What is stored"}</h2>
      <ul>
        <li>{th ? "รหัสสุ่มในคุกกี้ (ไม่มีบัญชี ไม่มีอีเมล ไม่มีชื่อ)" : "A random id in a cookie (no account, email or name)."}</li>
        <li>{th ? "บทสนทนาฝึก (ซ่อนข้อมูลที่ดูเหมือนข้อมูลจริงก่อนบันทึก) ลบอัตโนมัติหลัง 30 วัน" : "Practice chats, with anything that looks like real personal data masked first. Deleted automatically after 30 days."}</li>
        <li>{th ? "คะแนนแบบทดสอบและคะแนนฝึก" : "Test and practice scores."}</li>
        <li>{th ? "ข้อความที่ตรวจ: ไม่เก็บ เว้นแต่คุณติ๊กยินยอม เก็บเพียงระดับความเสี่ยงกับประเภทสัญญาณ" : "Checked messages: not stored unless you tick consent. Only the risk level and flag types are kept."}</li>
      </ul>

      <h2>{th ? "วิธีการ" : "Method"}</h2>
      <p>{th ? "AI รับบทมิจฉาชีพและติดป้ายสัญญาณเตือน คะแนนคำนวณด้วยโค้ด ไม่ใช่ AI ชื่อธนาคาร บริษัท และลิงก์ทั้งหมดเป็นของสมมติ ตัวตรวจข้อความใช้กฎร่วมกับ AI และแสดงหลักฐานเป็นข้อความที่อยู่ในต้นฉบับจริง ผลลัพธ์ไม่ใช่การรับประกัน ถ้าไม่แน่ใจให้ติดต่อองค์กรผ่านช่องทางทางการ" : "An AI plays the scammer and labels the warning signs. Scores are computed by code, not by the AI. All banks, companies and links are fictional. The checker combines rules with an AI and shows evidence as exact quotes from your message. Results are not a guarantee: if unsure, contact the organisation through an official channel."}</p>

      <h2>{th ? "ลบข้อมูลของฉัน" : "Delete my data"}</h2>
      <p>{th ? "ลบทุกอย่างที่ผูกกับเบราว์เซอร์นี้ทันที และไม่สามารถกู้คืนได้" : "Immediately removes everything tied to this browser. This cannot be undone."}</p>
      <EraseButton label={th ? "ลบข้อมูลของฉัน" : "Delete my data"} done={th ? "ลบข้อมูลแล้ว" : "Your data has been deleted."} />

      <p className="note"><a href="https://github.com/Pornpipat-Ketkaew/scamsense">{th ? "โค้ดและผลทดสอบความแม่นยำ" : "Source code and accuracy tests"}</a></p>
    </>
  );
}
