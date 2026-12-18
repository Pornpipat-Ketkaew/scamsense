export const FLAG_IDS = [
  "URGENCY", "THREAT", "AUTHORITY", "TOO_GOOD", "SECRECY", "UNSOLICITED", "SUSPICIOUS_LINK",
  "ASKS_OTP", "ASKS_PERSONAL", "ASKS_FEE", "PERSONAL_ACCOUNT", "MOVE_PLATFORM", "REMOTE_APP",
  "EMOTIONAL_HOOK", "UPFRONT_DEPOSIT",
] as const;
export type FlagId = (typeof FLAG_IDS)[number];

export const isFlag = (x: string): x is FlagId => (FLAG_IDS as readonly string[]).includes(x);

type Text = { th: string; en: string };
export const FLAGS: Record<FlagId, { name: Text; tip: Text }> = {
  URGENCY: { name: { th: "เร่งให้ตัดสินใจ", en: "Pressure to act now" }, tip: { th: "มิจฉาชีพเร่งเพื่อไม่ให้คุณมีเวลาคิด ให้หยุดและตรวจสอบเองก่อนเสมอ", en: "Scammers rush you so you cannot think. Stop and verify on your own first." } },
  THREAT: { name: { th: "ขู่ว่าจะเกิดผลเสีย", en: "Threat of consequences" }, tip: { th: "ธนาคารและหน่วยงานจริงไม่ขู่ผ่านข้อความหรือโทรศัพท์ ให้วางสายแล้วโทรกลับเบอร์ทางการ", en: "Real banks and agencies do not threaten you by message or phone. Hang up and call the official number." } },
  AUTHORITY: { name: { th: "อ้างเป็นหน่วยงานหรือเจ้าหน้าที่", en: "Claims to be an authority" }, tip: { th: "ใครก็อ้างตำแหน่งได้ ตรวจสอบจากช่องทางทางการที่คุณหาเอง", en: "Anyone can claim a title. Check through an official channel you look up yourself." } },
  TOO_GOOD: { name: { th: "ผลตอบแทนดีเกินจริง", en: "Too good to be true" }, tip: { th: "ไม่มีการลงทุนที่การันตีกำไรสูง และไม่มีงานง่ายที่จ่ายแพง", en: "No investment guarantees high returns and no easy job pays that much." } },
  SECRECY: { name: { th: "ให้เก็บเป็นความลับ", en: "Asks you to keep it secret" }, tip: { th: "การให้ปิดบังคนในครอบครัวหรือธนาคารคือสัญญาณอันตรายอย่างยิ่ง ให้บอกคนใกล้ตัวทันที", en: "Hiding it from family or the bank is a major warning sign. Tell someone you trust right away." } },
  UNSOLICITED: { name: { th: "ติดต่อมาเองโดยไม่ได้ขอ", en: "Unsolicited contact" }, tip: { th: "ถ้าคุณไม่ได้สมัครหรือรอสิ่งนี้อยู่ ให้สงสัยไว้ก่อน", en: "If you did not sign up for or expect it, be suspicious." } },
  SUSPICIOUS_LINK: { name: { th: "ลิงก์น่าสงสัย", en: "Suspicious link" }, tip: { th: "อย่ากดลิงก์จากข้อความ ให้เปิดแอปหรือเว็บทางการด้วยตัวเอง", en: "Do not tap links in messages. Open the official app or site yourself." } },
  ASKS_OTP: { name: { th: "ขอรหัส OTP/รหัสผ่าน", en: "Asks for OTP or password" }, tip: { th: "ไม่มีใครมีสิทธิ์ขอ OTP ของคุณ แม้แต่ธนาคาร", en: "No one is entitled to your OTP, not even your bank." } },
  ASKS_PERSONAL: { name: { th: "ขอข้อมูลส่วนตัว", en: "Asks for personal data" }, tip: { th: "เลขบัตรประชาชนและข้อมูลบัตรไม่ควรส่งให้ใครทางแชต", en: "ID and card details should never be sent through chat." } },
  ASKS_FEE: { name: { th: "ขอให้จ่ายค่าธรรมเนียม", en: "Asks for a fee" }, tip: { th: "ค่าธรรมเนียมเล็กน้อยคือเหยื่อล่อ เป้าหมายคือข้อมูลบัตรหรือเงินก้อนใหญ่ถัดไป", en: "A small fee is bait. The goal is your card data or the next, bigger payment." } },
  PERSONAL_ACCOUNT: { name: { th: "ให้โอนเข้าบัญชีบุคคล", en: "Pay into a personal account" }, tip: { th: "บริษัทและหน่วยงานจริงไม่ให้โอนเข้าบัญชีส่วนตัวหรือ \"บัญชีตรวจสอบ\"", en: "Real companies and agencies do not ask for transfers to personal or \"verification\" accounts." } },
  MOVE_PLATFORM: { name: { th: "ชวนย้ายไปแชตอื่น", en: "Moves you to another app" }, tip: { th: "การย้ายไปแอปที่ไม่มีใครเห็นเป็นวิธีหลบการตรวจจับ", en: "Moving to a private app helps them avoid detection." } },
  REMOTE_APP: { name: { th: "ให้ติดตั้งแอป/ควบคุมเครื่อง", en: "Install app or remote control" }, tip: { th: "อย่าติดตั้งแอปนอกร้านค้าทางการ หรือแชร์หน้าจอกับคนที่ไม่รู้จัก", en: "Never install apps from outside official stores or share your screen with strangers." } },
  EMOTIONAL_HOOK: { name: { th: "ใช้ความรู้สึกผูกมัด", en: "Emotional hook" }, tip: { th: "ความสนิทที่เกิดเร็วผิดปกติกับคนที่ไม่เคยพบหน้าเป็นสัญญาณเตือน", en: "Unusually fast closeness with someone you never met is a warning sign." } },
  UPFRONT_DEPOSIT: { name: { th: "ให้วางเงินก่อน", en: "Pay first to earn" }, tip: { th: "งานหรือการลงทุนที่ให้โอนเงินก่อนจึงจะได้เงิน คือหลอกลวง", en: "Any job or investment that makes you deposit money first is a scam." } },
};
