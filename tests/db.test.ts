import { it, expect } from "vitest";
import { getDb, schema } from "@/lib/db";
it("pglite boots with the schema", async () => {
  const db = await getDb();
  await db.insert(schema.users).values({ id: "u1", preForm: "A" });
  const rows = await db.select().from(schema.users);
  expect(rows).toHaveLength(1);
});
