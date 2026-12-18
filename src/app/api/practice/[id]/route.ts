import { getOrCreateUser } from "@/lib/server/identity";
import { viewSession } from "@/lib/server/practice";
import { bad, json } from "@/lib/server/http";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const user = await getOrCreateUser();
  const v = await viewSession(user.id, id);
  return v ? json(v) : bad("not_found", 404);
}
