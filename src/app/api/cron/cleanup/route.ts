import { cleanupOldTranscripts } from "@/lib/server/cleanup";
import { bad, json } from "@/lib/server/http";

// Vercel Cron sends "Authorization: Bearer $CRON_SECRET".
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return bad("unauthorized", 401);
  return json(await cleanupOldTranscripts(30));
}
