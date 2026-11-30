import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import { getCurrentUser, originIsAllowed, requireAdmin } from "@/lib/security";
import { listPublishedNotes, recordAudit } from "@/lib/notes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const allowedColors = new Set(["violet", "cyan", "blue", "amber"]);

export async function GET() {
  const admin = await requireAdmin();
  const notes = admin
    ? getDb().prepare(`SELECT id, slug, title, description, subject, topic, language, author, page_count, price_cents, access_type, status, cover_color, file_size, version, created_at FROM notes ORDER BY created_at DESC`).all()
    : listPublishedNotes();
  return NextResponse.json({ notes });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
  if (!originIsAllowed(request)) return NextResponse.json({ error: "Request origin was not allowed." }, { status: 403 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a PDF file to upload." }, { status: 400 });
  if (file.type !== "application/pdf" || file.size < 8 || file.size > MAX_FILE_BYTES) return NextResponse.json({ error: "Upload a valid PDF up to 20 MB." }, { status: 400 });
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!bytes.subarray(0, 5).equals(Buffer.from("%PDF-"))) return NextResponse.json({ error: "The selected file is not a valid PDF." }, { status: 400 });

  const title = String(form.get("title") || "").trim();
  const subject = String(form.get("subject") || "").trim();
  const topic = String(form.get("topic") || "").trim();
  const description = String(form.get("description") || "").trim();
  const accessType = String(form.get("access_type") || "free");
  const status = String(form.get("status") || "draft");
  const price = Number(form.get("price") || 0);
  const pageCountValue = Number(form.get("page_count") || 0);
  const color = String(form.get("cover_color") || "violet");
  if (!title || title.length > 160 || !subject || subject.length > 100 || topic.length > 100 || description.length > 1200 ||
      !["free", "paid"].includes(accessType) || !["draft", "published"].includes(status) ||
      !Number.isFinite(price) || price < 0 || price > 100000 || !Number.isInteger(pageCountValue) || pageCountValue < 0 || pageCountValue > 10000 ||
      !allowedColors.has(color)) {
    return NextResponse.json({ error: "Check the note details and try again." }, { status: 400 });
  }
  const id = randomUUID();
  const slugBase = title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "study-note";
  const slug = `${slugBase}-${id.slice(0, 6)}`;
  const fileKey = `${id}.pdf`;
  const uploadDirectory = path.resolve(/*turbopackIgnore: true*/ process.env.PRIVATE_UPLOAD_DIR || "./private_uploads");
  await fs.mkdir(uploadDirectory, { recursive: true });
  await fs.writeFile(path.join(uploadDirectory, fileKey), bytes, { flag: "wx" });
  try {
    const db = getDb();
    db.transaction(() => {
      db.prepare(`INSERT INTO notes (id, slug, title, description, subject, topic, language, author, page_count, price_cents, access_type, status, cover_color, file_key, file_size)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
        id, slug, title, description, subject, topic, String(form.get("language") || "English").slice(0, 40),
        String(form.get("author") || "TechOrbit").slice(0, 80), pageCountValue || null,
        Math.round(price * 100), accessType, status, color, fileKey, bytes.byteLength,
      );
      db.prepare("INSERT INTO note_versions (id, note_id, version, file_key, file_size, uploaded_by) VALUES (?, ?, 1, ?, ?, ?)")
        .run(randomUUID(), id, fileKey, bytes.byteLength, admin.id);
    })();
  } catch (error) {
    await fs.unlink(path.join(uploadDirectory, fileKey)).catch(() => undefined);
    throw error;
  }
  recordAudit(admin.id, "note.uploaded", id, `${status} ${accessType} note "${title}" uploaded (${bytes.byteLength} bytes).`);
  return NextResponse.json({ ok: true, note: { id, slug, title, status } }, { status: 201 });
}
