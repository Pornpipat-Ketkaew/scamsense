import { NextResponse } from "next/server";
export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const len = Number(req.headers.get("content-length") ?? 0);
    if (len > 10_000) return null;
    const b = await req.json();
    return b && typeof b === "object" ? (b as Record<string, unknown>) : null;
  } catch { return null; }
}
