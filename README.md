# ScamSense

Practise spotting scams somewhere safe, before you meet a real one. Thai first, English switch.

**Live:** https://scamsense-rust.vercel.app

Phone and message scams cost Thai people billions of baht a year, and most people only learn the warning signs after they have been hit. ScamSense lets you chat with a simulated scammer, shows which red flags you missed, checks suspicious messages you paste in, and measures whether people really get better.

## What it does

- **Practice.** Six scenarios (fake bank, held parcel, task job, investment group, romance, "police" call). An AI plays the scammer. You can reply, tap the link, hang up, call the official number or ask someone. Flag red flags as you spot them.
- **Debrief.** Every red flag shown on the message where it appeared, marked spotted or missed, with what to do in real life. The score is computed by code, not by the AI: outcome 50, flags spotted 35, speed 15.
- **Check a message.** Paste an SMS or LINE message. You get a risk level, the exact words that triggered each warning, and what to do. The text is not stored unless you tick the box.
- **Measure.** An 8-message test before and after practice (two matched sets, random order, half genuine messages). The public [results page](/stats) shows the paired before/after change with a 95% confidence interval.

All banks, brands, people and links are fictional. Links in the simulator end in `.example` and can never resolve.

## Accuracy of the message checker

Measured on 112 hand-labelled Thai and English messages (70 scams, 42 genuine) in [`eval/messages.jsonl`](eval/messages.jsonl). "Flagged" means suspicious or scam.

| Rules engine only | Recall | Precision | False alarms on genuine | F1 |
|---|---|---|---|---|
| All 112 messages | 92.9% | 100% | 0% | 0.963 |
| 45 "test" messages | 89.3% | 100% | 0% | 0.943 |

How to read this honestly:

- I wrote the test messages myself, so real-world accuracy will be lower. The 112-message set is a regression test and a starting point, not a benchmark.
- Before any tuning the held-out F1 was 0.909 ([`eval/results-rules-baseline.json`](eval/results-rules-baseline.json)). I then tuned rules on the "dev" misses, and later lowered the weight of a fee-only mention after a genuine tuition notice was wrongly flagged during testing. So the test split is no longer untouched, and some Thai and English messages are translations of each other across splits. Treat the numbers as a regression gate, not a benchmark.
- CI fails if the rules-only F1 drops below 0.90 or false alarms exceed 8%.
- A manual workflow (`eval-ai.yml`) runs the AI layer and the blended checker on the same set and writes `eval/results-ai.json`.
- Known misses are listed by running `npx tsx scripts/eval-rules.ts --misses`. They include a scam that only asks for a callback number and one that only asks for a tax payment.

## How it works

```
Browser (Next.js, Thai/English)
  └─ API routes ── identity: signed anonymous cookie, no accounts
        ├─ practice engine ── mask PII → model (structured output) → output filter → score by code
        ├─ checker ───────── rules engine + model → blend (disagreement = "suspicious")
        ├─ quiz + stats ──── matched forms A/B, paired difference + 95% CI
        └─ limits ────────── per-user and per-IP rate limits, daily AI budget, scripted/rules fallback
Postgres (Neon) via Drizzle
```

Design decisions worth knowing:

- **The AI never decides the score or the outcome alone.** It writes the scammer's lines and labels red flags. Sharing an OTP, card or ID number is detected by code (masking), and the model cannot downgrade that.
- **Red-flag answers are never sent to the browser while a chat is active**, so they cannot be read from the network tab.
- **Safety for fictional content.** A last-line output filter rewrites any non-`.example` link, real bank and courier names and real phone numbers in model output.
- **The AI can only quote the message.** In the checker, every quote the model returns must be an exact substring of the input or it is discarded.
- **Fails safe.** If the model is down or the daily budget is used, practice runs on scripted lines and the checker runs on rules alone, and the page says so.
- **Privacy.** Personal-looking data is masked before storage or any model call. Checked text is stored only with consent. Practice transcripts are deleted after 30 days; scores remain.

See [`docs/DESIGN.md`](docs/DESIGN.md) for the full design.

## Run locally

```bash
npm install
cp .env.example .env.local     # leave everything empty to use an in-memory database and no AI
npm run dev
```

With no `AI_GATEWAY_API_KEY`, practice uses scripted lines and the checker uses rules only. Everything else works.

```bash
npm test            # unit and integration tests (in-memory Postgres via PGlite)
npm run e2e         # browser tests (needs: npx playwright install chromium)
npm run lint        # type check
npx tsx scripts/eval-rules.ts   # accuracy of the rules engine
```

## Deploy

Vercel + Neon. Set `DATABASE_URL`, `SESSION_SECRET`, `AI_GATEWAY_API_KEY`, `CRON_SECRET`, then run `npx drizzle-kit push` once. The daily cron in `vercel.json` removes old transcripts.

## Limitations

- Practice replies are not streamed; Haiku-class latency is acceptable but not instant.
- Rate limits live in Postgres, which is simple and correct but not the cheapest at very high volume.
- The Content-Security-Policy allows inline scripts that Next.js needs; a nonce-based policy is future work.
- Thai and English only. No voice calls, screenshots or LINE bot yet.
- Before/after improvement is only as strong as the number of people who finish both tests. The results page shows the real count.

## Next

Screenshot checking (OCR), a LINE bot, a teacher mode for classrooms, and more scenarios (QR and delivery-rider scams).

## Licence

MIT. If you were scammed for real in Thailand, call 1441 or report to the police.
