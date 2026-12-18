// ONE-OFF (pre-launch): removes leftover anonymous test users that never started a practice round or test
// (created by cookie-less diagnostic calls before launch). Safe to run repeatedly; removed after one deploy.
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) process.exit(0);
const CUTOFF = "2026-12-18T17:00:00Z";
const sql = neon(url);
const ghosts = `select u.id from users u where u.created_at < $1 and not exists (select 1 from practice_sessions s where s.user_id = u.id) and not exists (select 1 from test_attempts t where t.user_id = u.id)`;
try {
  const ev = await sql.query(`delete from check_events where user_id in (${ghosts}) returning id`, [CUTOFF]);
  const us = await sql.query(`delete from usage where split_part(key, ':', 3) in (${ghosts})`, [CUTOFF]).catch(() => []);
  const du = await sql.query(`delete from users where id in (${ghosts}) returning id`, [CUTOFF]);
  console.log(`oneoff-purge: removed ${du.length} ghost users and ${ev.length} check events`);
} catch (e) {
  console.log("oneoff-purge skipped:", e.message);
}
