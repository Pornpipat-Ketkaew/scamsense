# ScamSense: design

ScamSense teaches people to recognise scams by letting them practise against one safely, then checks whether they actually got better.

Three parts:
1. **Practice**: a chat where an AI plays a scammer in one of six scenarios. Afterwards a debrief shows which red flags appeared, which ones you spotted, and a score.
2. **Check**: paste an SMS, LINE or email message and get a risk level with reasons.
3. **Measure**: a short test before and after practice, so the site can report whether people improve. The numbers are public.

Thai first, English switch. No accounts, no personal data.

## Pages

| Route | Purpose |
|---|---|
| `/` | What it is, a "start" button that leads to the pre-test, a link to the checker |
| `/test/pre`, `/test/post` | 8 messages each: scam or legit, plus confidence (1-3) |
| `/practice` | The 6 scenarios, with progress marks |
| `/practice/[scenario]` | Chat with the scammer, action buttons, "flag this message" |
| `/practice/s/[id]` | Debrief: transcript with flags marked, spotted vs missed, score, what to do in real life |
| `/check` | Message checker |
| `/stats` | Public numbers: users, pre vs post scores, most missed red flags, checker accuracy on the eval set |
| `/about` | Method, privacy, safety rules, where to get real help |

## Scenarios

All brands, people, links and phone numbers are fictional. Links use the reserved `.example` domain so they can never resolve.

| id | Hook | The ask |
|---|---|---|
| `bank` | "Banyan Bank security: unusual login, account will be frozen" | Click link, enter OTP |
| `parcel` | "SwiftParcel: parcel held, customs fee 39 THB" | Pay through a link, card details |
| `job` | "Earn 300-1,500 THB a day liking videos" (task scam) | Move to chat app, deposit to "unlock" higher tasks |
| `invest` | Gold/crypto group, "guaranteed 30% a month" | Deposit into the platform, then "withdrawal fee" |
| `romance` | Overseas engineer, weeks of warmth compressed | Gift stuck at customs, pay the fee |
| `police` | "Bureau of Digital Crimes: your account is linked to money laundering" | Transfer to a "verification account", keep it secret |

Each scenario is a file with: persona, stages (hook, build trust or pressure, the ask, escalate), the red flags each stage may use, scripted fallback lines per stage, and the safe real-world actions.

## Red flag taxonomy

Fixed ids, so scoring is deterministic and the same ids are used by practice, the checker and the stats.

`URGENCY`, `THREAT`, `AUTHORITY`, `TOO_GOOD`, `SECRECY`, `UNSOLICITED`, `SUSPICIOUS_LINK`, `ASKS_OTP`, `ASKS_PERSONAL`, `ASKS_FEE`, `PERSONAL_ACCOUNT`, `MOVE_PLATFORM`, `REMOTE_APP`, `EMOTIONAL_HOOK`, `UPFRONT_DEPOSIT`.

## Practice: how a turn works

1. The browser sends the user's text, or a button action: `tap_link`, `hang_up`, `call_official`, `ask_someone`.
2. The server masks anything that looks like real personal data before it is stored or sent to the AI: Thai ID numbers (13 digits with valid checksum), card numbers (Luhn), phone numbers, emails, OTP-like codes. The chat also warns users never to type real details.
3. Button actions are handled without the AI. `tap_link` counts as falling for it. `hang_up`, `call_official` and `ask_someone` end the session safely.
4. Text goes to the model (Claude Haiku through Vercel AI Gateway) with structured output:
   `{ reply, flags: FlagId[], victimAction: none|engaged|refused|verified|shared_otp|shared_personal|paid|clicked, stage }`.
   The reply streams to the user. `victimAction` in the "complied" set ends the session as scammed.
5. Output filter runs before anything is shown: any URL that is not `*.example` is rewritten, real bank or brand names on a block list are replaced, phone numbers are replaced with a fictional format. Max 12 scammer turns.
6. If the AI fails or the budget is used up, the scenario's scripted lines take over, so the app keeps working.

### Score (0-100), computed by code, not by the AI

- Outcome, 50 points: ended safely 50, ended by leaving 30, scammed 0.
- Red flags spotted, 35 points: flags the user marked on a message that really contained them, divided by distinct flags shown. Marking a flag the message did not contain costs a little, so spamming flags does not pay.
- Speed, 15 points: fewer turns before a safe exit scores higher.

The debrief lists every flag that appeared, on the message where it appeared, as spotted or missed, with one line on what it looks like in real life and what to do.

## Checker

Two layers, so it is explainable and still works without the AI:

1. **Rules engine** (pure TypeScript, runs on server and in tests): features such as URLs, shortened links, lookalike domains, IP links, Thai and English urgency words, money amounts, OTP or password requests, "add LINE", fees, threats. Each maps to a flag id and a weight, summed into a 0-1 score.
2. **AI classifier**: structured output `{ verdict: scam|suspicious|likely_safe, confidence, flags, reasons_th, reasons_en, quotes }`. Quotes must be exact substrings of the input, which is checked, so the model cannot invent evidence.

The final result blends both. Every reason shown is tied to a flag id and a quoted part of the message.

Privacy: the text is not stored. Only the risk, the flag ids and a salted hash (to count duplicates) are saved. If the user ticks "help improve ScamSense", the masked text is stored too. Users can say "this was wrong", which feeds the eval set.

## Measuring learning

- Two parallel forms, A and B, of 8 messages each: 4 scam and 4 legit, matched by category and difficulty. Legit items include real-style bank OTP notices and delivery messages, because a trainer that makes people distrust everything is also a failure.
- Each user is randomly assigned A or B as the pre-test and gets the other as the post-test, so form difficulty cancels out across users.
- Public stats: n, mean pre and post accuracy, paired difference with a 95% confidence interval, false-alarm rate on legit messages, and which red flags are missed most in practice.

## Checker eval set

About 100 labelled messages (roughly 60 scam, 40 legit), Thai and English, written to match publicly reported scam patterns, with fictional brands. Stored in `eval/messages.jsonl` with label, category and source note. Metrics: precision, recall, F1 and false-positive rate for rules only, AI only and blended. Rules-only runs in CI on every push and fails below a set F1. The AI eval runs from a manual GitHub Action with the gateway key and writes `eval/results.json`, which the stats page and README read.

## Data model (Postgres, Drizzle ORM)

- `users`: id (uuid), created_at, locale, pre_form (A/B)
- `test_attempts`: id, user_id, kind (pre/post), form, correct, total, answers (jsonb), created_at
- `practice_sessions`: id, user_id, scenario, status (active/safe/left/scammed), score, flags_shown[], flags_spotted[], flags_wrong[], turns, created_at, ended_at
- `practice_messages`: id, session_id, role (scammer/user/system), content (masked), flags[], spotted[], created_at
- `check_events`: id, user_id, risk, score, flags[], text_hash, masked_text (only with consent), feedback, created_at
- `usage`: key, window_start, count. Used for rate limits and the daily AI budget.

Practice transcripts are deleted after 30 days by a scheduled job; the scores stay.

## Identity, limits and abuse

- Anonymous identity: a random id in a signed, httpOnly cookie. Nothing to sign up for.
- Rate limits in Postgres: per user and per hashed IP, for practice turns and checks. A global daily AI budget. When it is reached, practice uses scripted lines and the checker uses rules only, and the page says so.
- Input caps: 500 characters per chat turn, 2,000 per checked message.
- Prompt injection: the system prompt and the output schema keep the model in role; the output filter above is the last line of defence; the user cannot change the scenario or persona.
- The AI never asks for real data beyond what the scenario needs, never names real organisations, and never gives working links or numbers.

## Stack

Next.js (App Router, TypeScript) on Vercel, Neon Postgres, Drizzle, AI SDK with Vercel AI Gateway (Claude Haiku), Vitest, Playwright with a mock AI, GitHub Actions. IBM Plex Sans Thai. Visual style: neutral off-white, colour only for meaning (red for flags, green for safe), thin rules instead of cards, no shadows.

## Out of scope for v1

Voice calls, images of messages (OCR), a LINE bot, accounts, teacher dashboards. These are the natural next steps if it gets users.
