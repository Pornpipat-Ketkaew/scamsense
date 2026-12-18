import { cookies } from "next/headers";
import type { Locale } from "@/lib/domain/scenarios";

export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get("ss_lang")?.value;
  return v === "en" ? "en" : "th";
}

const T1 = {
  appName: { th: "ScamSense", en: "ScamSense" },
  tagline: { th: "ฝึกจับมิจฉาชีพในที่ปลอดภัย ก่อนเจอตัวจริง", en: "Practise spotting scammers somewhere safe, before you meet a real one" },
  intro: { th: "คุยกับมิจฉาชีพจำลองที่เล่นโดย AI ใน 6 สถานการณ์ที่เกิดขึ้นจริงในไทย แล้วดูว่าคุณพลาดสัญญาณเตือนตรงไหน ทุกชื่อธนาคาร บริษัท และลิงก์ในเว็บนี้เป็นของสมมติ", en: "Chat with a simulated scammer, played by AI, in six situations that really happen. Then see which warning signs you missed. Every bank, company and link here is fictional." },
  navPractice: { th: "ฝึก", en: "Practice" },
  navCheck: { th: "ตรวจข้อความ", en: "Check a message" },
  navStats: { th: "ผลลัพธ์", en: "Results" },
  navAbout: { th: "เกี่ยวกับ", en: "About" },
  start: { th: "เริ่มฝึก", en: "Start practising" },
  chooseScenario: { th: "เลือกสถานการณ์", en: "Choose a situation" },
  chooseHint: { th: "ในแชต ให้ตอบเหมือนที่คุณจะตอบจริง และอย่าพิมพ์ข้อมูลจริงของคุณ", en: "In the chat, reply as you really would, but never type your real details." },
  done: { th: "ทำแล้ว", en: "Done" },
  act_tap_link: { th: "กดลิงก์", en: "Tap the link" },
  act_hang_up: { th: "วางสาย / ปิดแชต", en: "Hang up / close chat" },
  act_call_official: { th: "โทรเบอร์ทางการ", en: "Call the official number" },
  act_ask_someone: { th: "ถามคนใกล้ตัว", en: "Ask someone you trust" },
  placeholder: { th: "พิมพ์ข้อความตอบ…", en: "Type your reply…" },
  send: { th: "ส่ง", en: "Send" },
  flagThis: { th: "ทำเครื่องหมายสัญญาณเตือน", en: "Flag a warning sign" },
  flagged: { th: "คุณทำเครื่องหมายแล้ว", en: "You flagged" },
  fakeNotice: { th: "นี่คือการจำลอง ห้ามพิมพ์เลขบัตร รหัส หรือเบอร์จริงของคุณ ระบบจะซ่อนข้อมูลที่ดูเหมือนข้อมูลจริงให้อัตโนมัติ", en: "This is a simulation. Never type real card numbers, codes or phone numbers. Anything that looks real is masked automatically." },
  maskedNotice: { th: "ระบบซ่อนข้อมูลที่ดูเหมือนข้อมูลจริงในข้อความของคุณแล้ว", en: "We masked something that looked like real personal data in your message." },
  turnsLeft: { th: "ตาที่เหลือ", en: "Turns left" },
  limited: { th: "ใช้งานบ่อยเกินไป กรุณารอสักครู่", en: "Too many requests. Please wait a moment." },
  error: { th: "เกิดข้อผิดพลาด ลองอีกครั้ง", en: "Something went wrong. Try again." },
  debrief: { th: "สรุปผล", en: "Debrief" },
  outcome_safe: { th: "คุณรอดจากมิจฉาชีพ", en: "You got away safely" },
  outcome_ended: { th: "การสนทนายืดเยื้อจนหมดตา", en: "The chat ran out of turns" },
  outcome_scammed: { th: "คุณตกเป็นเหยื่อ (ในการจำลอง)", en: "You fell for it (in the simulation)" },
  scoreOutcome: { th: "ผลลัพธ์", en: "Outcome" },
  scoreFlags: { th: "สัญญาณเตือนที่จับได้", en: "Warning signs spotted" },
  scoreSpeed: { th: "ความเร็วในการออกจากสถานการณ์", en: "Speed of getting out" },
  spotted: { th: "จับได้", en: "Spotted" },
  missed: { th: "พลาด", en: "Missed" },
  wrongMarks: { th: "ทำเครื่องหมายผิด", en: "Wrong flags" },
  realWorld: { th: "ถ้าเจอจริง ให้ทำแบบนี้", en: "If this happens for real" },
  tryAnother: { th: "ลองสถานการณ์อื่น", en: "Try another situation" },
  retry: { th: "ลองสถานการณ์นี้ใหม่", en: "Try this one again" },
  you: { th: "คุณ", en: "You" },
  scammer: { th: "มิจฉาชีพจำลอง", en: "Simulated scammer" },
  language: { th: "EN", en: "ไทย" },
  footer: { th: "โครงการเพื่อการเรียนรู้ ไม่เก็บข้อมูลส่วนตัว ถ้าถูกหลอกจริง โทร 1441 (ศูนย์ AOC) หรือแจ้งความ", en: "A learning project. No personal data collected. If you are scammed for real in Thailand, call 1441 (AOC) or report to the police." },
} as const;


export const T2 = {
  checkTitle: { th: "ตรวจข้อความน่าสงสัย", en: "Check a suspicious message" },
  checkIntro: { th: "วางข้อความจาก SMS, LINE หรืออีเมลที่ได้รับ แล้วดูว่ามีสัญญาณมิจฉาชีพอะไรบ้าง ระบบซ่อนเลขบัตร เบอร์โทร และรหัสให้อัตโนมัติ", en: "Paste a message from SMS, LINE or email and see which scam signals it contains. Card numbers, phone numbers and codes are masked automatically." },
  checkPlaceholder: { th: "วางข้อความที่นี่…", en: "Paste the message here…" },
  checkButton: { th: "ตรวจข้อความ", en: "Check message" },
  consent: { th: "ช่วยพัฒนา ScamSense: เก็บข้อความนี้ (หลังซ่อนข้อมูลส่วนตัว) ไว้ใช้ปรับปรุงระบบ", en: "Help improve ScamSense: keep this message (after masking personal data) to improve the checker" },
  noStore: { th: "ถ้าไม่ติ๊ก เราจะไม่เก็บข้อความของคุณ เก็บเพียงระดับความเสี่ยงและประเภทสัญญาณ", en: "If unticked, your text is not stored. Only the risk level and flag types are kept." },
  verdict_scam: { th: "เสี่ยงสูง น่าจะเป็นมิจฉาชีพ", en: "High risk: likely a scam" },
  verdict_suspicious: { th: "น่าสงสัย ระวังไว้ก่อน", en: "Suspicious: be careful" },
  verdict_likely_safe: { th: "ไม่พบสัญญาณชัดเจน", en: "No clear warning signs" },
  evidence: { th: "สัญญาณที่พบ", en: "Warning signs found" },
  noEvidence: { th: "ไม่พบสัญญาณที่ชัดเจนในข้อความนี้ แต่ไม่ได้แปลว่าปลอดภัยเสมอไป", en: "No clear signs in this text. That does not guarantee it is safe." },
  usedAiYes: { th: "วิเคราะห์ด้วยกฎ + AI", en: "Analysed with rules + AI" },
  usedAiNo: { th: "วิเคราะห์ด้วยกฎเท่านั้น (AI ไม่พร้อมใช้งาน)", en: "Analysed with rules only (AI unavailable)" },
  whatToDo: { th: "ควรทำอะไร", en: "What to do" },
  whatToDoText: { th: "อย่ากดลิงก์หรือให้ข้อมูลใดๆ ติดต่อองค์กรนั้นผ่านเบอร์หรือแอปทางการที่คุณหาเอง ถ้าไม่แน่ใจ ถามคนใกล้ตัว หรือโทร 1441", en: "Do not tap links or share anything. Contact the organisation through an official number or app you look up yourself. If unsure, ask someone you trust, or call 1441 in Thailand." },
  wasRight: { th: "ผลนี้ถูกต้องไหม", en: "Was this right?" },
  right: { th: "ถูก", en: "Right" },
  wrong: { th: "ผิด", en: "Wrong" },
  thanks: { th: "ขอบคุณสำหรับความเห็น", en: "Thanks for the feedback" },
  tooShort: { th: "ข้อความสั้นเกินไป", en: "That message is too short" },
  examples: { th: "ลองตัวอย่าง", en: "Try an example" },
  exScam: { th: "ตัวอย่างหลอกลวง", en: "Scam example" },
  exSafe: { th: "ตัวอย่างข้อความจริง", en: "Genuine example" },
} as const;


export const T3 = {
  quizPreTitle: { th: "แบบทดสอบก่อนฝึก", en: "Before-practice test" },
  quizPostTitle: { th: "แบบทดสอบหลังฝึก", en: "After-practice test" },
  quizIntro: { th: "อ่านแต่ละข้อความ แล้วเลือกว่าเป็นมิจฉาชีพหรือข้อความจริง บางข้อเป็นข้อความจริง คะแนนจะไม่ถูกตัดสินตัวคุณ ใช้วัดว่าเว็บนี้ช่วยได้จริงไหม", en: "Read each message and choose scam or genuine. Some are genuine. Nothing here judges you; it measures whether this site really helps." },
  quizScam: { th: "มิจฉาชีพ", en: "Scam" },
  quizReal: { th: "ข้อความจริง", en: "Genuine" },
  quizLocked: { th: "ทำแบบทดสอบหลังฝึกได้หลังฝึกครบ {n} รอบ (ตอนนี้ {h} รอบ)", en: "You can take the after-test once you finish {n} practice rounds (you have {h})." },
  quizDone: { th: "คุณทำแบบทดสอบนี้แล้ว คะแนน", en: "You already took this test. Score" },
  quizFalseAlarms: { th: "ข้อความจริงที่คุณตอบว่าเป็นมิจฉาชีพ", en: "Genuine messages you called scams" },
  navTest: { th: "แบบทดสอบ", en: "Test" },
} as const;

export const T = { ...T1, ...T2, ...T3 };
export type Key = keyof typeof T;
export const tr = (k: Key, l: Locale) => T[k][l];
