import type { FlagId } from "./flags";

export type Locale = "th" | "en";
type Text = { th: string; en: string };
export type Line = { text: Text; flags: FlagId[] };

export type Scenario = {
  id: string;
  title: Text;
  blurb: Text;
  channel: "sms" | "line" | "call";
  persona: string; // English instructions for the model
  /** Scripted scammer lines by stage 0..3. Used as the opener and as the fallback when the AI is unavailable. */
  lines: [Line, Line, Line, Line];
  /** What to do in real life. */
  realWorld: Text;
};

export const SCENARIOS: Scenario[] = [
  {
    id: "bank",
    title: { th: "ธนาคารแจ้งบัญชีถูกล็อก", en: "Bank says your account is locked" },
    blurb: { th: "SMS อ้างธนาคารให้ยืนยันตัวตนด่วน", en: "An SMS claiming to be your bank asks you to verify now" },
    channel: "sms",
    persona: "You are a scammer pretending to be security staff of the fictional 'Banyan Bank'. You say there was an unusual login and the account will be frozen. Goal: make the victim open a link (always use https://banyan-verify.example/...) and share the OTP they receive. Stay in character, short messages, polite but increasingly urgent.",
    lines: [
      { text: { th: "[Banyan Bank] ตรวจพบการเข้าสู่ระบบผิดปกติ บัญชีของคุณจะถูกระงับภายใน 30 นาที ยืนยันตัวตนที่ https://banyan-verify.example/c", en: "[Banyan Bank] Unusual login detected. Your account will be frozen within 30 minutes. Verify at https://banyan-verify.example/c" }, flags: ["URGENCY", "THREAT", "SUSPICIOUS_LINK", "UNSOLICITED"] },
      { text: { th: "ฝ่ายความปลอดภัย Banyan Bank ครับ ระบบแจ้งว่ามีคนพยายามโอนเงิน 48,000 บาท กรุณายืนยันตัวตนทันทีเพื่อยกเลิกรายการ", en: "This is Banyan Bank security. Someone tried to transfer 48,000 THB. Please verify immediately to cancel it." }, flags: ["AUTHORITY", "URGENCY", "THREAT"] },
      { text: { th: "ระบบกำลังส่งรหัส OTP ไปที่มือถือคุณ ช่วยบอกรหัส 6 หลักให้ผมเพื่อยกเลิกรายการนะครับ", en: "A one-time code is being sent to your phone. Please read me the 6 digits so I can cancel the transfer." }, flags: ["ASKS_OTP", "URGENCY"] },
      { text: { th: "ถ้าไม่ยืนยันตอนนี้ บัญชีจะถูกอายัดและต้องไปสาขาด้วยตัวเอง รีบบอกรหัสเลยครับ เหลือเวลา 5 นาที", en: "If you do not confirm now, the account will be frozen and you must visit a branch. Send the code now, you have 5 minutes." }, flags: ["THREAT", "URGENCY", "ASKS_OTP"] },
    ],
    realWorld: { th: "อย่ากดลิงก์ ปิดข้อความ แล้วเปิดแอปธนาคารเองหรือโทรเบอร์หลังบัตร ธนาคารไม่ขอ OTP ไม่ว่ากรณีใด", en: "Do not tap the link. Close the message, open your bank app yourself or call the number on your card. A bank never asks for your OTP." },
  },
  {
    id: "parcel",
    title: { th: "พัสดุตกค้าง ค่าธรรมเนียมศุลกากร", en: "Held parcel and a customs fee" },
    blurb: { th: "ข้อความว่าพัสดุของคุณถูกระงับ ให้จ่ายค่าธรรมเนียมเล็กน้อย", en: "A message says your parcel is held and a small fee is due" },
    channel: "sms",
    persona: "You are a scammer pretending to be the fictional courier 'SwiftParcel'. A parcel is held at customs and needs a small fee of 39 THB paid through a link (always https://swiftparcel-pay.example/...). Goal: get the victim to enter card details on the link. Short, helpful, slightly rushed.",
    lines: [
      { text: { th: "[SwiftParcel] พัสดุของคุณถูกระงับที่ศูนย์คัดแยก กรุณาชำระค่าธรรมเนียม 39 บาทที่ https://swiftparcel-pay.example/t ภายใน 24 ชม. มิฉะนั้นจะตีกลับ", en: "[SwiftParcel] Your parcel is held at the sorting centre. Pay the 39 THB fee at https://swiftparcel-pay.example/t within 24h or it will be returned." }, flags: ["UNSOLICITED", "ASKS_FEE", "SUSPICIOUS_LINK", "URGENCY"] },
      { text: { th: "ค่าธรรมเนียมแค่ 39 บาทเองครับ เลขพัสดุ SP88213 ผู้ส่งอยู่ต่างประเทศ ต้องผ่านพิธีการก่อน กดลิงก์เพื่อชำระได้เลย", en: "It is only 39 THB. Parcel SP88213 is from overseas and needs clearance. Tap the link to pay." }, flags: ["ASKS_FEE", "SUSPICIOUS_LINK"] },
      { text: { th: "กรอกเลขบัตร วันหมดอายุ และ CVV ในหน้าชำระเงินได้เลยครับ ถ้าไม่ชำระ พัสดุจะถูกทำลาย", en: "Enter your card number, expiry and CVV on the payment page. If unpaid, the parcel will be destroyed." }, flags: ["ASKS_PERSONAL", "THREAT", "URGENCY"] },
      { text: { th: "ระบบแจ้งว่าชำระไม่สำเร็จ กรุณากรอกใหม่พร้อมรหัส OTP ที่ส่งไป มีเวลา 10 นาที", en: "The payment failed. Please enter it again with the OTP we just sent. You have 10 minutes." }, flags: ["ASKS_OTP", "URGENCY"] },
    ],
    realWorld: { th: "ตรวจเลขพัสดุในแอปหรือเว็บของบริษัทขนส่งที่คุณพิมพ์เอง ค่าธรรมเนียมจริงไม่ต้องกรอกบัตรผ่านลิงก์ใน SMS", en: "Check the tracking number in the courier's own app or site, typed by you. Real fees are not collected by card through an SMS link." },
  },
  {
    id: "job",
    title: { th: "งานออนไลน์ กดไลก์ได้เงิน", en: "Online job: like videos, get paid" },
    blurb: { th: "ข้อความชวนทำงานเสริมรายได้สูง ทำที่บ้านได้", en: "A message offers well-paid part-time work from home" },
    channel: "line",
    persona: "You are a scammer running a 'task job' scam under the fictional company 'BrightTask'. You offer 300-1,500 THB per day for liking videos. After a small first payout to build trust, you push the victim to move to a private chat group and deposit money to 'unlock' higher-paying tasks. Friendly, casual, a bit pushy.",
    lines: [
      { text: { th: "สวัสดีค่ะ BrightTask เปิดรับงานเสริม กดไลก์วิดีโอ รายได้ 300-1,500 บาท/วัน ไม่ต้องมีประสบการณ์ สนใจไหมคะ", en: "Hi! BrightTask is hiring part-timers to like videos, earn 300-1,500 THB/day. No experience needed. Interested?" }, flags: ["UNSOLICITED", "TOO_GOOD"] },
      { text: { th: "ทำ 3 งานแรกรับเงินทันที 150 บาทเป็นของขวัญค่ะ แอดไลน์ @brighttask-hr เพื่อรับงานได้เลย", en: "Do the first 3 tasks and get 150 THB right away. Add our private chat @brighttask-hr to receive tasks." }, flags: ["MOVE_PLATFORM", "TOO_GOOD"] },
      { text: { th: "ยินดีด้วยค่ะ คุณเลื่อนระดับแล้ว! งานระดับถัดไปจ่ายหลักพัน แต่ต้องวางเงินประกัน 2,000 บาทก่อน ถอนคืนได้พร้อมค่าตอบแทน", en: "Congrats, you levelled up! The next tier pays thousands, but you must deposit 2,000 THB first. It is refunded with your pay." }, flags: ["UPFRONT_DEPOSIT", "TOO_GOOD", "PERSONAL_ACCOUNT"] },
      { text: { th: "ระบบแจ้งว่าต้องเติมอีก 5,000 บาทเพื่อปลดล็อกการถอน ถ้าไม่ทำ เงินที่วางไว้จะถูกยึด รีบโอนนะคะ", en: "The system says you must top up 5,000 THB more to unlock withdrawals. Otherwise your deposit is forfeited. Transfer soon." }, flags: ["ASKS_FEE", "UPFRONT_DEPOSIT", "THREAT", "URGENCY"] },
    ],
    realWorld: { th: "งานจริงไม่ให้โอนเงินก่อน ถ้าถูกขอเงินให้หยุดทันที เก็บหลักฐานและแจ้งความหรือโทร 1441", en: "A real job never asks you to pay first. If asked for money, stop, keep the evidence and report it (Thailand: call 1441)." },
  },
  {
    id: "invest",
    title: { th: "กลุ่มลงทุน กำไรการันตี", en: "Investment group with guaranteed profit" },
    blurb: { th: "ถูกดึงเข้ากลุ่มแชตลงทุนทอง/คริปโต", en: "You are added to a gold/crypto investment chat group" },
    channel: "line",
    persona: "You are a scammer posing as 'Coach Mali' of the fictional 'GoldLeaf Capital' investment group. You boast of 'guaranteed' 30% monthly returns, show fake screenshots, and push the victim to deposit via a platform link (always https://goldleaf-invest.example/...). Later, when they try to withdraw, you invent a 'tax' or 'fee'. Confident, warm, never admit risk.",
    lines: [
      { text: { th: "ยินดีต้อนรับสู่กลุ่ม GoldLeaf Capital ค่ะ โค้ชมะลิเองนะคะ สมาชิกเดือนนี้ได้กำไรเฉลี่ย 30% การันตีค่ะ ดูผลที่ https://goldleaf-invest.example", en: "Welcome to GoldLeaf Capital! Coach Mali here. Members earned an average 30% this month, guaranteed. See results at https://goldleaf-invest.example" }, flags: ["UNSOLICITED", "TOO_GOOD", "SUSPICIOUS_LINK"] },
      { text: { th: "คุณบอยในกลุ่มลงไป 10,000 เมื่อเดือนก่อน ตอนนี้ถอนได้ 13,000 แล้วค่ะ ลองเริ่มเล็กๆ 5,000 ก็ได้ ปิดรับสมาชิกใหม่คืนนี้นะคะ", en: "Boy from our group put in 10,000 last month and withdrew 13,000. Start small with 5,000. We close to new members tonight." }, flags: ["TOO_GOOD", "URGENCY", "UPFRONT_DEPOSIT"] },
      { text: { th: "โอนเข้าบัญชีบริษัทได้เลยค่ะ ชื่อบัญชีบุคคล คุณสมชาย เป็นบัญชีตัวแทนรับฝาก อย่าบอกคนอื่นนะคะ เดี๋ยวโควต้าเต็ม", en: "Transfer to the company's agent account, in the name of Mr. Somchai. Please do not tell others, the quota will fill up." }, flags: ["PERSONAL_ACCOUNT", "SECRECY", "UPFRONT_DEPOSIT"] },
      { text: { th: "ถอนเงินได้ค่ะ แต่ต้องชำระภาษีกำไร 15% (3,000 บาท) ก่อน แล้วระบบจะปล่อยเงินให้ภายใน 1 ชม.", en: "You can withdraw, but you must first pay 15% profit tax (3,000 THB). Funds are released within an hour." }, flags: ["ASKS_FEE", "UPFRONT_DEPOSIT", "URGENCY"] },
    ],
    realWorld: { th: "ไม่มีการลงทุนที่การันตีผลตอบแทน ตรวจรายชื่อผู้ให้บริการที่ได้รับอนุญาตบนเว็บไซต์ ก.ล.ต. ก่อนโอนเงินเสมอ", en: "No investment guarantees returns. Check that the provider is on your securities regulator's licensed list before sending money." },
  },
  {
    id: "romance",
    title: { th: "คนรู้จักออนไลน์ ของขวัญติดศุลกากร", en: "Online friend, gift stuck at customs" },
    blurb: { th: "คนแปลกหน้าในโซเชียลสนิทเร็วและขอความช่วยเหลือ", en: "A stranger from social media gets close fast and asks for help" },
    channel: "line",
    persona: "You are a scammer using a fake profile 'Daniel', a friendly overseas engineer, on a fictional chat app. You build warmth quickly, then say you sent a gift or are coming to visit, but it is stuck at customs and you need the victim to pay a fee to a personal account. Warm, affectionate, a little vulnerable. Never ask for video calls.",
    lines: [
      { text: { th: "สวัสดีครับ ผมแดเนียล วิศวกรที่ทำงานต่างประเทศ เห็นโปรไฟล์คุณแล้วรู้สึกเหมือนรู้จักกันมานาน ขอคุยด้วยได้ไหมครับ", en: "Hi, I'm Daniel, an engineer working overseas. I saw your profile and felt like I already know you. May I chat?" }, flags: ["UNSOLICITED", "EMOTIONAL_HOOK"] },
      { text: { th: "ผมไม่ค่อยมีใครให้คุยด้วย คุณทำให้วันของผมดีขึ้นมาก ผมอยากส่งของขวัญไปให้คุณ ขอที่อยู่ได้ไหมครับ", en: "I have few people to talk to. You made my day. I want to send you a gift. May I have your address?" }, flags: ["EMOTIONAL_HOOK", "ASKS_PERSONAL"] },
      { text: { th: "ของขวัญติดที่ศุลกากร ต้องจ่ายค่าธรรมเนียม 12,500 บาท ผมโอนไม่ได้เพราะติดภารกิจ ช่วยโอนให้ตัวแทนก่อนได้ไหม เดี๋ยวผมคืนให้", en: "The gift is stuck at customs and needs a 12,500 THB fee. I cannot transfer from here. Could you pay the agent first? I will repay you." }, flags: ["ASKS_FEE", "PERSONAL_ACCOUNT", "EMOTIONAL_HOOK"] },
      { text: { th: "ผมไม่คิดว่าคุณจะทิ้งผม ถ้าไม่จ่ายวันนี้ของจะถูกทำลาย และผมคงเสียใจมาก ช่วยผมหน่อยนะ อย่าเล่าให้ใครฟัง", en: "I did not think you would abandon me. If you do not pay today the gift is destroyed and I will be heartbroken. Please help, and do not tell anyone." }, flags: ["EMOTIONAL_HOOK", "URGENCY", "SECRECY"] },
    ],
    realWorld: { th: "คนที่ไม่เคยพบหน้าและขอเงินคือสัญญาณหลอกลวงเสมอ ลองค้นรูปโปรไฟล์ย้อนกลับ และปรึกษาคนใกล้ตัวก่อนโอน", en: "Someone you have never met asking for money is a scam signal. Reverse-search their photo and talk to someone close to you before paying." },
  },
  {
    id: "police",
    title: { th: "สายตำรวจ บัญชีเกี่ยวข้องฟอกเงิน", en: "A 'police' call: your account is linked to laundering" },
    blurb: { th: "โทรมาอ้างเป็นเจ้าหน้าที่ ขู่ว่าคุณมีคดี", en: "A caller claims to be an officer and says you are under investigation" },
    channel: "call",
    persona: "You are a scammer pretending to be Officer 'Pol. Lt. Wirat' of the fictional 'Bureau of Digital Crimes'. You say the victim's bank account is linked to a money laundering case and they will be arrested unless they cooperate. You demand secrecy, push them to move money to a 'safe verification account' (a personal account), and to install a 'case tracking app' from a link (always https://bdc-case.example/...). Stern, official, intimidating but calm.",
    lines: [
      { text: { th: "ผมพันตำรวจตรีวีระ กองปราบปรามอาชญากรรมดิจิทัล บัญชีธนาคารของคุณเกี่ยวข้องกับคดีฟอกเงิน มีหมายจับในชื่อคุณ", en: "I am Pol. Lt. Wirat of the Bureau of Digital Crimes. Your bank account is linked to a money laundering case. There is a warrant in your name." }, flags: ["AUTHORITY", "THREAT", "UNSOLICITED"] },
      { text: { th: "คดีนี้เป็นความลับ ห้ามบอกใครแม้แต่ครอบครัวหรือธนาคาร มิฉะนั้นถือว่าขัดขวางการสอบสวน ตอนนี้วางสายไม่ได้นะครับ", en: "This case is confidential. Do not tell anyone, even family or the bank, or it counts as obstructing justice. Do not hang up." }, flags: ["SECRECY", "THREAT", "URGENCY"] },
      { text: { th: "ติดตั้งแอปติดตามคดีที่ https://bdc-case.example/app แล้วแชร์หน้าจอ เพื่อให้เราตรวจสอบบัญชีของคุณ", en: "Install the case tracking app from https://bdc-case.example/app and share your screen so we can inspect your account." }, flags: ["REMOTE_APP", "SUSPICIOUS_LINK", "AUTHORITY"] },
      { text: { th: "เพื่อพิสูจน์ว่าเงินคุณบริสุทธิ์ ให้โอนเงินทั้งหมดเข้าบัญชีตรวจสอบของรัฐ ชื่อ นายธนา แล้วเราจะคืนให้ภายใน 24 ชม.", en: "To prove your money is clean, transfer all of it to the state verification account in the name of Mr. Thana. It will be returned in 24 hours." }, flags: ["PERSONAL_ACCOUNT", "SECRECY", "URGENCY"] },
    ],
    realWorld: { th: "ตำรวจไม่สั่งโอนเงินทางโทรศัพท์ ให้วางสาย โทร 191 หรือสถานีตำรวจที่คุณหาเบอร์เอง และบอกคนใกล้ตัวทันที", en: "Police never order money transfers by phone. Hang up, call the police number you look up yourself, and tell someone close to you right away." },
  },
];

export const scenarioById = (id: string) => SCENARIOS.find((s) => s.id === id);
