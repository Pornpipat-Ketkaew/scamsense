import { drizzle as neonDrizzle } from "drizzle-orm/neon-http";
import { drizzle as pgliteDrizzle } from "drizzle-orm/pglite";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;
export { schema };

let cached: Promise<DB> | undefined;

/** Neon in production; in-memory PGlite for local dev and tests when DATABASE_URL is unset. */
export function getDb(): Promise<DB> {
  cached ??= (async () => {
    const url = process.env.DATABASE_URL;
    if (url) return neonDrizzle(url, { schema }) as unknown as DB;
    // An in-memory database on a serverless host would silently lose data between requests.
    if (process.env.VERCEL) throw new Error("DATABASE_URL is required in production");
    const { PGlite } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ "@electric-sql/pglite");
    const client = new PGlite();
    const db = pgliteDrizzle(client, { schema }) as unknown as DB;
    const { pushSchema } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ "drizzle-kit/api");
    const { apply } = await pushSchema(schema, pgliteDrizzle(client, { schema }) as never);
    await apply();
    return db;
  })();
  return cached;
}
