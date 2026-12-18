import { cookies } from "next/headers";
import type { Locale } from "@/lib/domain/scenarios";

export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get("ss_lang")?.value;
  return v === "en" ? "en" : "th";
}

export const T = {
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

export type Key = keyof typeof T;
export const tr = (k: Key, l: Locale) => T[k][l];
