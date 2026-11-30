import { NextResponse } from "next/server";
import { createSession, originIsAllowed, verifyPassword } from "@/lib/security";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
const attempts = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: Request) {
  if (!originIsAllowed(request)) return NextResponse.json({ error: "Request origin was not allowed." }, { status: 403 });
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const current = attempts.get(address);
  if (current && current.resetAt > Date.now() && current.count >= 8) return NextResponse.json({ error: "Too many sign-in attempts. Try again in a minute." }, { status: 429 });
  try {
    const body = await request.json() as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase();
    const password = body.password || "";
    const user = email ? getDb().prepare("SELECT id, password_hash, status FROM users WHERE email = ?").get(email) as { id: string; password_hash: string; status: string } | undefined : undefined;
    if (!user || user.status !== "active" || !verifyPassword(password, user.password_hash)) {
      attempts.set(address, { count: current?.resetAt && current.resetAt > Date.now() ? (current.count + 1) : 1, resetAt: Date.now() + 60_000 });
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    attempts.delete(address);
    await createSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: "Enter a valid sign-in form." }, { status: 400 });
    throw error;
  }
}
