import { getOrCreateUser } from "@/lib/server/identity";
import { setFeedback } from "@/lib/server/check";
import { bad, json, readJson } from "@/lib/server/http";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = await readJson(req);
  if (!body || (body.value !== "right" && body.value !== "wrong")) return bad("bad_request");
  const user = await getOrCreateUser();
  return (await setFeedback(user.id, id, body.value)) ? json({ ok: true }) : bad("not_found", 404);
}
