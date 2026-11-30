import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { originIsAllowed, requireAdmin } from "@/lib/security";
import { recordAudit } from "@/lib/notes";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
  if (!originIsAllowed(request)) return NextResponse.json({ error: "Request origin was not allowed." }, { status: 403 });
  const { id: noteId } = await params;
  let body: { email?: string; reason?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Enter an email and reason." }, { status: 400 }); }
  const email = body.email?.trim().toLowerCase();
  const reason = body.reason?.trim();
  if (!email || !reason || reason.length < 5 || reason.length > 300) return NextResponse.json({ error: "Enter an email and a reason of 5–300 characters." }, { status: 400 });
  const user = getDb().prepare("SELECT id FROM users WHERE email = ? AND status='active'").get(email) as { id: string } | undefined;
  const note = getDb().prepare("SELECT title FROM notes WHERE id = ?").get(noteId) as { title: string } | undefined;
  if (!user || !note) return NextResponse.json({ error: "Check that the learner and note exist." }, { status: 404 });
  getDb().prepare(`INSERT INTO entitlements (id, user_id, note_id, source, reason, granted_by)
    VALUES (?, ?, ?, 'admin', ?, ?) ON CONFLICT(user_id, note_id) DO NOTHING`)
    .run(crypto.randomUUID(), user.id, noteId, reason, admin.id);
  recordAudit(admin.id, "entitlement.granted", noteId, `Access to "${note.title}" granted to ${email}. Reason: ${reason}`);
  return NextResponse.json({ ok: true });
}
