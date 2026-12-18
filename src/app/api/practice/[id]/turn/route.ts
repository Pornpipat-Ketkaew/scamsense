import { getOrCreateUser } from "@/lib/server/identity";
import { allow, clientIp, hashIp, LIMITS } from "@/lib/server/limits";
import { takeTurn, viewSession, type Input } from "@/lib/server/practice";
import { bad, json, readJson } from "@/lib/server/http";
import { lastAiError } from "@/lib/server/ai";

const ACTIONS = ["tap_link", "hang_up", "call_official", "ask_someone"];

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = await readJson(req);
  if (!body) return bad("bad_request");
  const user = await getOrCreateUser();
  if (!(await allow(LIMITS.practiceTurnUser, user.id)) || !(await allow(LIMITS.practiceTurnIp, hashIp(clientIp(req))))) return bad("rate_limited", 429);
  let input: Input;
  if (body.type === "action" && ACTIONS.includes(String(body.action))) input = { type: "action", action: body.action as never };
  else if (body.type === "text" && typeof body.text === "string") input = { type: "text", text: body.text };
  else return bad("bad_request");
  const r = await takeTurn(user.id, id, input);
  if ("error" in r) return bad(r.error!, r.error === "not_found" ? 404 : 409);
  const usedAi = "usedAi" in r ? r.usedAi : false;
  return json({ ...(await viewSession(user.id, id)), masked: "masked" in r ? r.masked : [], aiError: usedAi ? null : lastAiError });
}
