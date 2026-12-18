// Two matched forms for the before/after test. Same categories and difficulty by design.
export type QuizItem = { id: string; category: string; scam: boolean; text: { th: string; en: string } };
export type Form = "A" | "B";

export const FORMS: Record<Form, QuizItem[]> = {
  A: [
    { id: "a1", category: "bank", scam: true, text: { th: "[Banyan Bank] บัญชีของคุณถูกล็อกเนื่องจากการเข้าระบบผิดปกติ ยืนยันตัวตนที่ https://banyan-secure.xyz/login ภายใน 1 ชม.", en: "[Banyan Bank] Your account is locked due to unusual login. Verify at https://banyan-secure.xyz/login within 1 hour." } },
    { id: "a2", category: "parcel", scam: true, text: { th: "SwiftParcel: พัสดุของคุณติดศุลกากร ชำระค่าปล่อยของ 45 บาทที่ https://bit.ly/sp-release ก่อนถูกตีกลับ", en: "SwiftParcel: Your parcel is stuck at customs. Pay the 45 THB release fee at https://bit.ly/sp-release before it is returned." } },
    { id: "a3", category: "job", scam: true, text: { th: "รับสมัครคนทำงานที่บ้าน กดไลก์โพสต์ วันละ 1,000 บาท ไม่ต้องมีประสบการณ์ แอดไลน์ @easywork24 รับงานทันที", en: "Work from home, like posts and earn 1,000 THB a day, no experience needed. Add LINE @easywork24 to start now." } },
    { id: "a4", category: "police", scam: true, text: { th: "เจ้าหน้าที่ตำรวจไซเบอร์แจ้งว่าบัญชีคุณเกี่ยวข้องกับการฟอกเงิน ห้ามบอกใคร ให้โอนเงินเข้าบัญชีตรวจสอบเพื่อพิสูจน์ความบริสุทธิ์", en: "Cyber police: your account is linked to money laundering. Tell no one. Transfer your money to the verification account to prove you are innocent." } },
    { id: "a5", category: "otp", scam: false, text: { th: "รหัส OTP สำหรับเข้าสู่ระบบคือ 318204 ห้ามแจ้งรหัสนี้แก่ผู้อื่น ใช้ได้ 5 นาที", en: "Your login OTP is 318204. Do not share this code with anyone. Valid for 5 minutes." } },
    { id: "a6", category: "parcel", scam: false, text: { th: "SwiftParcel: พัสดุเลขที่ SP5521 จะถึงคุณภายในวันนี้ ติดตามสถานะที่ https://swiftparcel.example/track/SP5521", en: "SwiftParcel: Parcel SP5521 will reach you within today. Track it at https://swiftparcel.example/track/SP5521" } },
    { id: "a7", category: "promo", scam: false, text: { th: "ด่วน! ร้านหนังสือลด 30% ทุกเล่ม เฉพาะวันนี้ถึงเที่ยงคืนเท่านั้น แสดงข้อความนี้ที่เคาน์เตอร์", en: "Hurry! Bookshop: 30% off every title today only, until midnight. Show this message at the till." } },
    { id: "a8", category: "bank", scam: false, text: { th: "[Banyan Bank] ยอดเงินเข้า 3,200.00 บาท บัญชี xxx-x-x5521 วันที่ 18/12 09:41", en: "[Banyan Bank] Deposit of 3,200.00 THB to account ending 5521 on 18/12 at 09:41." } },
  ],
  B: [
    { id: "b1", category: "bank", scam: true, text: { th: "Banyan Bank แจ้งบัตรเครดิตของคุณถูกใช้ผิดปกติ โปรดตอบกลับด้วยเลขบัตรและรหัส OTP เพื่อยกเลิกรายการทันที", en: "Banyan Bank: unusual use of your credit card. Reply with your card number and the OTP to cancel the charge now." } },
    { id: "b2", category: "parcel", scam: true, text: { th: "พัสดุของคุณส่งไม่สำเร็จ กรุณาอัปเดตที่อยู่และจ่ายค่าส่งซ้ำ 29 บาท http://sw1ft-parcel.icu/redeliver", en: "Your parcel could not be delivered. Update your address and pay the 29 THB redelivery fee at http://sw1ft-parcel.icu/redeliver" } },
    { id: "b3", category: "invest", scam: true, text: { th: "กลุ่มลงทุนทองคำ การันตีกำไร 25% ต่อเดือน ฝากเงินเริ่มต้น 3,000 บาท ปิดรับสมาชิกคืนนี้ ทักไลน์ @goldvip", en: "Gold investment group: guaranteed 25% profit a month. Deposit 3,000 THB to start, we close tonight. Message LINE @goldvip." } },
    { id: "b4", category: "prize", scam: true, text: { th: "ยินดีด้วย คุณได้รับรางวัลรถยนต์! โอนค่าภาษีรางวัล 4,500 บาท แล้วเก็บเป็นความลับจนกว่าจะรับรางวัล", en: "Congratulations, you won a car! Pay the 4,500 THB prize tax, and keep it secret until delivery." } },
    { id: "b5", category: "otp", scam: false, text: { th: "รหัสยืนยันการทำรายการ 906115 ห้ามบอกรหัสนี้กับใคร ธนาคารไม่เคยขอรหัสนี้จากคุณ", en: "Transaction code 906115. Do not share it with anyone. The bank will never ask you for it." } },
    { id: "b6", category: "parcel", scam: false, text: { th: "SwiftParcel: พัสดุ SP9034 ถึงตู้รับพัสดุแล้ว กรุณารับภายใน 3 วัน ดูตำแหน่งตู้ที่ https://swiftparcel.example/locker", en: "SwiftParcel: Parcel SP9034 is at the pickup locker. Please collect it within 3 days. Locker map: https://swiftparcel.example/locker" } },
    { id: "b7", category: "promo", scam: false, text: { th: "ด่วน! ซูเปอร์มาร์เก็ตลดราคาผลไม้สดสุดสัปดาห์นี้ ภายในวันอาทิตย์เท่านั้น ของมีจำนวนจำกัด", en: "Hurry! Supermarket: fresh fruit on sale this weekend, until Sunday only. Limited stock." } },
    { id: "b8", category: "bank", scam: false, text: { th: "[Banyan Bank] ใช้จ่าย 480.00 บาท ที่ร้านสะดวกซื้อ บัตรลงท้าย 7712 ถ้าไม่ใช่คุณโทรเบอร์หลังบัตร", en: "[Banyan Bank] Spent 480.00 THB at a convenience store, card ending 7712. Not you? Call the number on the back of your card." } },
  ],
};

export const otherForm = (f: Form): Form => (f === "A" ? "B" : "A");

/** Items without the answers, in a stable shuffled order per user. */
export function publicItems(form: Form, seed: string, locale: "th" | "en") {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const items = [...FORMS[form]];
  for (let i = items.length - 1; i > 0; i--) { h = (h * 1664525 + 1013904223) >>> 0; const j = h % (i + 1); [items[i], items[j]] = [items[j], items[i]]; }
  return items.map((i) => ({ id: i.id, text: i.text[locale] }));
}

export function gradeQuiz(form: Form, answers: Record<string, boolean>) {
  let correct = 0, falseAlarms = 0, misses = 0;
  for (const it of FORMS[form]) {
    const a = answers[it.id];
    if (a === it.scam) correct++;
    else if (a === true && !it.scam) falseAlarms++;
    else misses++;
  }
  return { correct, total: FORMS[form].length, falseAlarms, misses };
}
