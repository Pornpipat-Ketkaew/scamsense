import { getOrCreateUser } from "@/lib/server/identity";
import { allow, clientIp, hashIp, LIMITS } from "@/lib/server/limits";
import { startSession, viewSession } from "@/lib/server/practice";
import { bad, json, readJson } from "@/lib/server/http";

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return bad("bad_request");
  const locale = body.locale === "en" ? "en" : "th";
  const user = await getOrCreateUser(locale);
  if (!(await allow(LIMITS.practiceStart, user.id))) return bad("rate_limited", 429);
  const id = await startSession(user.id, String(body.scenario), locale);
  if (!id) return bad("unknown_scenario", 404);
  return json(await viewSession(user.id, id));
}
