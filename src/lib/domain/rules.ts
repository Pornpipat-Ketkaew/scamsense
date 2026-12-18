import type { FlagId } from "./flags";

export type RuleHit = { flag: FlagId; quote: string; weight: number };
export type RulesResult = { score: number; verdict: Verdict; hits: RuleHit[] };
export type Verdict = "scam" | "suspicious" | "likely_safe";

export const SCAM_AT = 0.55;
export const SUSPICIOUS_AT = 0.25;

/** Domains treated as official. Matching is exact host or a true subdomain, so "bank.com.evil.top" never matches. */
const OFFICIAL = [
  "go.th", "ac.th", "line.me", "google.com", "facebook.com", "kasikornbank.com", "scb.co.th", "krungthai.com", "bangkokbank.com",
  "krungsri.com", "ttbbank.com", "gsb.or.th", "bot.or.th", "thailandpost.co.th", "kerryexpress.com", "flashexpress.com",
  // fictional brands used in the simulator and eval set
  "banyanbank.example", "swiftparcel.example", "brighttask.example",
];
const SHORTENERS = ["bit.ly", "tinyurl.com", "cutt.ly", "s.id", "t.ly", "rb.gy", "is.gd", "shorturl.at", "lin.ee-x", "ow.ly"];
const ODD_TLDS = ["xyz", "top", "click", "icu", "vip", "cc", "link", "site", "online", "buzz", "work", "club", "live"];
const LURE_WORDS = /(verify|secure|login|update|claim|check|bank|track|gov|pay|refund|prize|reward|support|account|id)/i;

const hostOf = (u: string) => {
  try { return new URL(/^https?:/i.test(u) ? u : `https://${u}`).hostname.toLowerCase(); } catch { return ""; }
};
const isOfficial = (host: string) => OFFICIAL.some((d) => host === d || host.endsWith(`.${d}`));

export function linkRisk(url: string): number {
  const host = hostOf(url);
  if (!host) return 0.2;
  if (isOfficial(host)) return 0;
  if (SHORTENERS.some((d) => host === d || host.endsWith(`.${d}`))) return 0.4;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return 0.5;
  const tld = host.split(".").pop() ?? "";
  if (ODD_TLDS.includes(tld)) return 0.4;
  const label = host.split(".").slice(0, -1).join(".");
  if (label.includes("-") && LURE_WORDS.test(label)) return 0.4;
  return 0.2;
}

type Rule = { flag: FlagId; weight: number; re: RegExp; unless?: RegExp };

const RULES: Rule[] = [
  { flag: "URGENCY", weight: 0.2, re: /(ภายใน\s*\d+\s*(นาที|ชม\.?|ชั่วโมง|วัน)|ด่วน|ทันที|วันนี้เท่านั้น|โอกาสสุดท้าย|รีบ(?=\s|โอน|ยืนยัน|กด|บอก)|within\s+\d+\s*(minutes?|mins?|hours?|hrs?)|immediately|urgent(ly)?|right now|last chance|act now|expires? (today|soon))/i },
  { flag: "THREAT", weight: 0.3, re: /(ระงับ|อายัด|ถูกล็อก|ล็อกบัญชี|ถูกยึด|ดำเนินคดี|หมายจับ|จับกุม|ปิดบัญชี|account (will be )?(frozen|suspended|locked|closed|blocked)|frozen|suspended|arrest|legal action|warrant|forfeit(ed)?|will be (blocked|deleted|destroyed))/i },
  { flag: "AUTHORITY", weight: 0.15, re: /(ตำรวจ|ศุลกากร|กรมสรรพากร|ปปง\.?|dsi|ดีเอสไอ|เจ้าหน้าที่(รัฐ|ตำรวจ|ธนาคาร)?|police|customs|revenue (department|agency)|officer|inspector|bureau of)/i },
  { flag: "TOO_GOOD", weight: 0.35, re: /(การันตี|รับประกัน(กำไร|ผลตอบแทน)|กำไร\s*\d+\s*%|\d+\s*%\s*(ต่อ|\/)\s*(เดือน|วัน|สัปดาห์)|รายได้\s*[\d,]+\s*[-–]\s*[\d,]+\s*บาท|ไม่ต้องมีประสบการณ์|ได้รับรางวัล|ถูกรางวัล|guaranteed (returns?|profit)|risk[- ]free|พุ่ง\s*\d{2,}\s*%|doubled their money|เงินเพิ่มเป็นเท่าตัว|earn\s+[\d,]+\s*(thb|baht|\$|usd)?\s*(a|per|\/)\s*(day|week)|no experience (needed|required)|you (have )?won|you(’|')ve been selected)/i },
  { flag: "SECRECY", weight: 0.35, re: /(อย่าบอก(ใคร|คนอื่น|ครอบครัว|ธนาคาร)|ห้ามบอกใคร|เป็นความลับ|ห้ามเปิดเผยคดี|keep (it|this) (a )?(secret|confidential)|keep this between us|do not tell (anyone|dad|mum|mom|your (family|bank))|don'?t tell (anyone|dad|mum|mom|your (family|bank))|อย่าบอก(พ่อ|แม่|พี่|น้อง))/i },
  { flag: "ASKS_OTP", weight: 0.45, re: /((ขอ|บอก|ส่ง|แจ้ง|ให้|กรอก|อ่าน|ยืนยัน)[^.\n]{0,12}(otp|รหัส(ผ่าน|ยืนยัน)|รหัส\s*6\s*หลัก|พาสเวิร์ด|password|pin)|(send|give|tell|share|read|provide|enter|confirm|reply with)[^.\n]{0,25}(otp|one[- ]time (code|password)|verification code|password|\bpin\b))/i, unless: /(ห้าม(บอก|แจ้ง|เปิดเผย|ให้)(รหัส|ผู้อื่น|ใคร)|อย่า(บอก|แจ้ง|เปิดเผย)(รหัส|ผู้อื่น|ใคร)?|do not share|don'?t share|never share|never (ask|asks)|will never ask|ไม่เคย(ขอ|สอบถาม)|ไม่ขอ)/i },
  { flag: "ASKS_PERSONAL", weight: 0.3, re: /(เลขบัตรประชาชน|เลขบัตร(เครดิต|เดบิต)?|cvv|วันหมดอายุบัตร|รูปคู่บัตร|ส่งสำเนาบัตร|card number|id (card )?number|passport (copy|photo)|selfie with (your )?id|social security)/i },
  { flag: "ASKS_FEE", weight: 0.22, re: /(ค่าธรรมเนียม|ค่าดำเนินการ|ค่าปลดล็อก|ค่าศุลกากร|ค่าประกัน|ภาษี(กำไร)?\s*\d|(customs|processing|unlock|release|handling|clearance) fee|pay a (small )?fee|\bfee of\b|buy (me )?gift cards?|ช่วยโอนเงิน|can you transfer)/i },
  { flag: "PERSONAL_ACCOUNT", weight: 0.35, re: /(โอน(เงิน)?(เข้า|ไป)?(ที่)?บัญชี|บัญชีตรวจสอบ|บัญชีปลอดภัย|บัญชีตัวแทน|ชื่อบัญชี\s*(นาย|นาง|น\.ส\.|คุณ)|transfer (the )?(money|funds|all)? ?to (the |this |our )?(\w+ )?account|safe account|verification account|agent account)/i },
  { flag: "MOVE_PLATFORM", weight: 0.25, re: /(แอด\s*ไลน์|แอดไลน์|ทัก\s*ไลน์|ไลน์\s*ไอดี|line id|add (me|us|our)? ?(on|to)? ?(line|whatsapp|telegram)|@[a-z0-9._-]{4,}|t\.me\/|wa\.me\/|whatsapp|telegram)/i },
  { flag: "REMOTE_APP", weight: 0.4, re: /(ติดตั้งแอป|ดาวน์โหลดแอป|anydesk|teamviewer|\.apk\b|แชร์หน้าจอ|ควบคุมเครื่อง|install (the |our |this )?app|download (the |our |this )?app|screen[- ]?shar|remote (access|control))/i },
  { flag: "EMOTIONAL_HOOK", weight: 0.15, re: /(คิดถึงคุณ|ที่รัก|ผมรักคุณ|ฉันรักคุณ|i love you|my dear|my love|so lonely|feel like i know you|เหมือนรู้จักกันมานาน)/i },
  { flag: "UNSOLICITED", weight: 0.2, re: /(เบอร์ใหม่|this is my new number|new number|ขอคุยด้วย|may i chat|saw your profile|เห็นโปรไฟล์|got your number from)/i },
  { flag: "UPFRONT_DEPOSIT", weight: 0.4, re: /(วางเงิน|เติมเงิน|ฝากเงิน|เงินประกัน|วางมัดจำ|ต้องโอน.{0,12}ก่อน|deposit (first|to (unlock|start|withdraw|activate))|must deposit|deposit [^.\n]{0,40}\bfirst\b|top[- ]?up (to|your)|pay (first|upfront|in advance)|refundable deposit)/i },
];

const URL_RE = /\bhttps?:\/\/[^\s)<>"']+|\b(?:[a-z0-9-]+\.)+(?:com|co\.th|th|net|org|me|io|app|cc|link|xyz|top|click|icu|vip|site|online|buzz|work|club|live|example)\b(?:\/[^\s)<>"']*)?/gi;

export function runRules(text: string): RulesResult {
  const hits: RuleHit[] = [];
  for (const r of RULES) {
    const m = r.re.exec(text);
    if (!m) continue;
    if (r.unless?.test(text)) continue;
    hits.push({ flag: r.flag, quote: m[0], weight: r.weight });
  }
  // Links: the riskiest non-official link decides the weight.
  let worst: { url: string; w: number } | null = null;
  for (const u of text.match(URL_RE) ?? []) {
    const w = linkRisk(u);
    if (w > 0 && (!worst || w > worst.w)) worst = { url: u, w };
  }
  if (worst) hits.push({ flag: "SUSPICIOUS_LINK", quote: worst.url, weight: worst.w });

  // Pairs that are rarely innocent together get an extra push (not shown as a flag).
  const present = new Set(hits.map((h) => h.flag));
  const COMBOS: [FlagId, FlagId][] = [["TOO_GOOD", "MOVE_PLATFORM"], ["EMOTIONAL_HOOK", "ASKS_FEE"], ["AUTHORITY", "SECRECY"], ["UNSOLICITED", "EMOTIONAL_HOOK"], ["UNSOLICITED", "ASKS_FEE"]];
  const bonus = COMBOS.filter(([a, b]) => present.has(a) && present.has(b)).length * 0.15;
  const base = 1 - hits.reduce((p, h) => p * (1 - h.weight), 1);
  const score = 1 - (1 - base) * (1 - Math.min(bonus, 0.3));
  const verdict: Verdict = score >= SCAM_AT ? "scam" : score >= SUSPICIOUS_AT ? "suspicious" : "likely_safe";
  return { score: Math.round(score * 100) / 100, verdict, hits };
}
