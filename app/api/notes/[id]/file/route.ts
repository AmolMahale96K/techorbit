import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import { getCurrentUser, originIsAllowed, requireAdmin } from "@/lib/security";
import { hasNoteAccess, recordAudit, trackNoteEvent } from "@/lib/notes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type RouteContext = { params: Promise<{ id: string }> };
const MAX_FILE_BYTES = 20 * 1024 * 1024;

export async function PUT(request: Request, { params }: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
  if (!originIsAllowed(request)) return NextResponse.json({ error: "Request origin was not allowed." }, { status: 403 });
  const { id } = await params;
  const note = getDb().prepare("SELECT id, title FROM notes WHERE id = ?").get(id) as { id: string; title: string } | undefined;
  if (!note) return NextResponse.json({ error: "Note not found." }, { status: 404 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.type !== "application/pdf" || file.size < 8 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "Choose a valid PDF up to 20 MB." }, { status: 400 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!bytes.subarray(0, 5).equals(Buffer.from("%PDF-"))) return NextResponse.json({ error: "The selected file is not a valid PDF." }, { status: 400 });
  const fileKey = `${randomUUID()}.pdf`;
  const directory = path.resolve(/*turbopackIgnore: true*/ process.env.PRIVATE_UPLOAD_DIR || "./private_uploads");
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(path.join(directory, fileKey), bytes, { flag: "wx" });
  let version: number;
  try {
    const db = getDb();
    version = db.transaction(() => {
      const current = db.prepare("SELECT version FROM notes WHERE id = ?").get(id) as { version: number } | undefined;
      if (!current) throw new Error("The note no longer exists.");
      const nextVersion = current.version + 1;
      db.prepare("UPDATE notes SET file_key = ?, file_size = ?, version = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
        .run(fileKey, bytes.byteLength, nextVersion, id);
      db.prepare("INSERT INTO note_versions (id, note_id, version, file_key, file_size, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)")
        .run(randomUUID(), id, nextVersion, fileKey, bytes.byteLength, admin.id);
      return nextVersion;
    })();
  } catch (error) {
    await fs.unlink(path.join(directory, fileKey)).catch(() => undefined);
    throw error;
  }
  recordAudit(admin.id, "note.file_replaced", id, `PDF for "${note.title}" replaced with version ${version} (${bytes.byteLength} bytes).`);
  return NextResponse.json({ ok: true, version });
}

export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const user = await getCurrentUser();
  const note = getDb().prepare("SELECT id, slug, title, file_key, file_size, status, access_type FROM notes WHERE id = ?").get(id) as
    { id: string; slug: string; title: string; file_key: string; file_size: number; status: string; access_type: string } | undefined;
  if (!note || !hasNoteAccess(user?.id || null, note.id, note.access_type, note.status, user?.role)) {
    return NextResponse.json({ error: "This note is locked. Sign in or check your access to continue." }, { status: note ? 403 : 404 });
  }
  const page = Number(new URL(request.url).searchParams.get("page"));
  trackNoteEvent(Number.isInteger(page) && page > 0 ? "pdf_page_view" : "pdf_open", id, user?.id || null, request, Number.isInteger(page) && page > 0 ? page : null);
  if (!/^[\da-f-]{36}\.pdf$/i.test(note.file_key)) return NextResponse.json({ error: "The private file reference is invalid." }, { status: 500 });
  const directory = path.resolve(/*turbopackIgnore: true*/ process.env.PRIVATE_UPLOAD_DIR || "./private_uploads");
  const filePath = path.join(directory, note.file_key);
  let file: Buffer;
  try { file = await fs.readFile(/*turbopackIgnore: true*/ filePath); } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return NextResponse.json({ error: "The PDF file is not available." }, { status: 410 });
    throw error;
  }
  return new NextResponse(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(file.byteLength),
      "Content-Disposition": `inline; filename="${note.slug}.pdf"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Accept-Ranges": "none",
    },
  });
}
