import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireStaff } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!await requireStaff()) return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
  const db = getDb();
  const summary = db.prepare(`SELECT
    (SELECT COUNT(*) FROM users WHERE role='learner') AS learners,
    (SELECT COUNT(*) FROM notes WHERE status='published') AS published_notes,
    (SELECT COUNT(*) FROM analytics_events WHERE event_type='pdf_open') AS pdf_opens,
    (SELECT COUNT(*) FROM analytics_events WHERE event_type='pdf_page_view') AS page_views
  `).get();
  const events = db.prepare(`SELECT event_type, COUNT(*) AS count FROM analytics_events
    WHERE created_at >= datetime('now', '-30 days') GROUP BY event_type ORDER BY count DESC`).all();
  const recent = db.prepare(`SELECT n.title, e.event_type, e.created_at, u.name AS learner
    FROM analytics_events e JOIN notes n ON n.id=e.note_id LEFT JOIN users u ON u.id=e.user_id
    ORDER BY e.created_at DESC LIMIT 8`).all();
  const audit = db.prepare(`SELECT a.action, a.detail, a.created_at, u.name AS admin
    FROM audit_log a JOIN users u ON u.id=a.admin_id ORDER BY a.created_at DESC LIMIT 6`).all();
  return NextResponse.json({ summary, events, recent, audit });
}
