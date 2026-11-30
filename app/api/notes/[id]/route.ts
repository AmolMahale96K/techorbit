import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { originIsAllowed, requireAdmin } from "@/lib/security";
import { recordAudit } from "@/lib/notes";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
  if (!originIsAllowed(request)) return NextResponse.json({ error: "Request origin was not allowed." }, { status: 403 });
  const { id } = await params;
  const body = await request.json() as Record<string, unknown>;
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const topic = typeof body.topic === "string" ? body.topic.trim() : "";
  const status = body.status;
  const accessType = body.access_type;
  if (!title || title.length > 160 || !subject || subject.length > 100 || topic.length > 100 || !["draft", "published", "archived"].includes(String(status)) || !["free", "paid"].includes(String(accessType))) {
    return NextResponse.json({ error: "Check the note details and try again." }, { status: 400 });
  }
  const existing = getDb().prepare("SELECT id FROM notes WHERE id = ?").get(id);
  if (!existing) return NextResponse.json({ error: "Note not found." }, { status: 404 });
  const fields = {
    title, subject, topic, description: typeof body.description === "string" ? body.description.slice(0, 1200) : "",
    language: typeof body.language === "string" ? body.language.slice(0, 40) : "English",
    page_count: Number.isInteger(body.page_count) && Number(body.page_count) > 0 ? Number(body.page_count) : null,
    price_cents: Math.round(Math.max(0, Number(body.price) || 0) * 100),
    access_type: accessType, status,
    cover_color: ["violet", "cyan", "blue", "amber"].includes(String(body.cover_color)) ? body.cover_color : "violet",
  };
  getDb().prepare(`UPDATE notes SET title=@title, subject=@subject, topic=@topic, description=@description,
    language=@language, page_count=@page_count, price_cents=@price_cents, access_type=@access_type,
    status=@status, cover_color=@cover_color, updated_at=CURRENT_TIMESTAMP WHERE id=@id`)
    .run({ ...fields, id });
  recordAudit(admin.id, "note.updated", id, `Note "${title}" updated (${String(status)}, ${String(accessType)}).`);
  return NextResponse.json({ ok: true });
}
