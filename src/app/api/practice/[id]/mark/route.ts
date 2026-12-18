import { getOrCreateUser } from "@/lib/server/identity";
import { markFlag } from "@/lib/server/practice";
import { bad, json, readJson } from "@/lib/server/http";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = await readJson(req);
  if (!body || typeof body.idx !== "number" || typeof body.flag !== "string") return bad("bad_request");
  const user = await getOrCreateUser();
  const r = await markFlag(user.id, id, body.idx, body.flag);
  return "error" in r ? bad(r.error!, r.error === "not_found" ? 404 : 409) : json(r);
}
