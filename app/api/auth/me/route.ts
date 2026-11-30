import { NextResponse } from "next/server";
import { getCurrentUser, originIsAllowed } from "@/lib/security";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user: user ? { id: user.id, name: user.name, email: user.email, role: user.role } : null });
}

export async function PATCH(request: Request) {
  if (!originIsAllowed(request)) return NextResponse.json({ error: "Request origin was not allowed." }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to update your profile." }, { status: 401 });
  let body: { name?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Enter a valid profile form." }, { status: 400 }); }
  const name = body.name?.trim();
  if (!name || name.length > 80) return NextResponse.json({ error: "Name must be between 1 and 80 characters." }, { status: 400 });
  getDb().prepare("UPDATE users SET name = ? WHERE id = ?").run(name, user.id);
  return NextResponse.json({ ok: true, user: { ...user, name } });
}
