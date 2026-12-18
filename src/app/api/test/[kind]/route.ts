import { getOrCreateUser } from "@/lib/server/identity";
import { getQuiz, submitQuiz } from "@/lib/server/quiz";
import { bad, json, readJson } from "@/lib/server/http";

const kindOf = (k: string) => (k === "pre" || k === "post" ? k : null);

export async function GET(req: Request, ctx: { params: Promise<{ kind: string }> }) {
  const kind = kindOf((await ctx.params).kind);
  if (!kind) return bad("not_found", 404);
  const locale = new URL(req.url).searchParams.get("locale") === "en" ? "en" : "th";
  const user = await getOrCreateUser(locale);
  return json(await getQuiz(user, kind, locale));
}

export async function POST(req: Request, ctx: { params: Promise<{ kind: string }> }) {
  const kind = kindOf((await ctx.params).kind);
  const body = await readJson(req);
  if (!kind || !body || typeof body.answers !== "object" || body.answers === null) return bad("bad_request");
  const user = await getOrCreateUser();
  const r = await submitQuiz(user, kind, body.answers as Record<string, boolean>);
  return "error" in r ? bad(r.error!, 409) : json(r);
}
