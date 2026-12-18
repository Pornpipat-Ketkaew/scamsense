// Applies the schema to Postgres before `next build` when DATABASE_URL is set (Vercel). Skipped locally and in CI.
import { spawnSync } from "node:child_process";

if (!process.env.DATABASE_URL) {
  console.log("migrate: DATABASE_URL not set, skipping");
  process.exit(0);
}
console.log("migrate: pushing schema");
const r = spawnSync("npx", ["drizzle-kit", "push", "--force"], { stdio: "inherit", env: process.env });
if (r.status === 0) await import("./oneoff-purge.mjs");
process.exit(r.status ?? 1);
