import { NextResponse } from "next/server";
import { createSession, hashPassword, originIsAllowed } from "@/lib/security";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!originIsAllowed(request)) return NextResponse.json({ error: "Request origin was not allowed." }, { status: 403 });
  let body: { name?: string; email?: string; password?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Enter a valid registration form." }, { status: 400 }); }
  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password;
  if (!name || name.length > 80 || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length < 10 || password.length > 128) {
    return NextResponse.json({ error: "Enter a name, a valid email, and a password of at least 10 characters." }, { status: 400 });
  }
  const id = crypto.randomUUID();
  try {
    getDb().prepare("INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)")
      .run(id, name, email, hashPassword(password));
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    throw error;
  }
  await createSession(id);
  return NextResponse.json({ ok: true }, { status: 201 });
}
