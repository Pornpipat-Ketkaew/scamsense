import { getOrCreateUser } from "@/lib/server/identity";
import { allow, clientIp, hashIp, LIMITS } from "@/lib/server/limits";
import { runCheck } from "@/lib/server/check";
import { bad, json, readJson } from "@/lib/server/http";
import { lastAiError } from "@/lib/server/ai";

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body || typeof body.text !== "string") return bad("bad_request");
  const user = await getOrCreateUser();
  if (!(await allow(LIMITS.checkUser, user.id)) || !(await allow(LIMITS.checkIp, hashIp(clientIp(req))))) return bad("rate_limited", 429);
  const r = await runCheck(user.id, body.text, body.consent === true);
  return "error" in r ? bad(r.error!) : json({ ...r, aiError: r.usedAi ? null : lastAiError });
}
