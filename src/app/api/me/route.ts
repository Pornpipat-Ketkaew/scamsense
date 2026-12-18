import { cookies } from "next/headers";
import { getOrCreateUser } from "@/lib/server/identity";
import { eraseUser } from "@/lib/server/erase";
import { json } from "@/lib/server/http";

/** Deletes all data tied to the caller's anonymous identity and clears the cookie. */
export async function DELETE() {
  const user = await getOrCreateUser();
  const r = await eraseUser(user.id);
  (await cookies()).delete("ss_uid");
  return json({ ok: true, ...r });
}
