import "server-only";
import { getDb } from "@/lib/db";

export type PublicNote = {
  id: string; slug: string; title: string; description: string; subject: string; topic: string;
  language: string; author: string; page_count: number | null; price_cents: number;
  access_type: "free" | "paid"; status: string; cover_color: string;
  created_at: string; file_size?: number; version?: number;
};

const PUBLIC_COLUMNS = `id, slug, title, description, subject, topic, language, author,
  page_count, price_cents, access_type, status, cover_color, created_at`;

export function listPublishedNotes() {
  return getDb().prepare(`SELECT ${PUBLIC_COLUMNS} FROM notes WHERE status = 'published' ORDER BY created_at DESC`).all() as PublicNote[];
}

export function getPublishedNote(slug: string) {
  return getDb().prepare(`SELECT ${PUBLIC_COLUMNS} FROM notes WHERE slug = ? AND status = 'published'`).get(slug) as PublicNote | undefined;
}

export function getAdminNote(slug: string) {
  return getDb().prepare(`SELECT ${PUBLIC_COLUMNS} FROM notes WHERE slug = ?`).get(slug) as PublicNote | undefined;
}

export function hasNoteAccess(userId: string | null, noteId: string, accessType: string, status: string, role?: string) {
  const isStaff = ["admin", "super_admin", "content_manager", "support_staff"].includes(role || "");
  if (status !== "published" && !isStaff) return false;
  if (isStaff || accessType === "free") return true;
  if (!userId) return false;
  return Boolean(getDb().prepare("SELECT 1 FROM entitlements WHERE user_id = ? AND note_id = ?").get(userId, noteId));
}

export function trackNoteEvent(eventType: string, noteId: string, userId: string | null, request: Request, pageNumber: number | null = null) {
  const db = getDb();
  db.prepare(`INSERT INTO analytics_events (id, event_type, note_id, user_id, session_id, page_number, referrer)
    VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
    crypto.randomUUID(), eventType, noteId, userId, request.headers.get("x-session-id"),
    pageNumber, request.headers.get("referer") || null,
  );
}

export function recordAudit(adminId: string, action: string, targetId: string | null, detail: string) {
  getDb().prepare("INSERT INTO audit_log (id, admin_id, action, target_id, detail) VALUES (?, ?, ?, ?, ?)")
    .run(crypto.randomUUID(), adminId, action, targetId, detail);
}
