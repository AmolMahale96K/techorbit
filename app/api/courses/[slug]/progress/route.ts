import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureCourseCatalog, listCourseProgress } from "@/lib/course-progress";
import { getCurrentUser, originIsAllowed } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to save lesson progress." }, { status: 401 });
  const { slug } = await params;
  const db = ensureCourseCatalog();
  const course = db.prepare("SELECT slug FROM courses WHERE slug = ? AND status = 'published'").get(slug);
  if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
  return NextResponse.json({ lessons: listCourseProgress(user.id, slug) });
}

export async function POST(request: Request, { params }: RouteContext) {
  if (!originIsAllowed(request)) return NextResponse.json({ error: "Request origin was not allowed." }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to save lesson progress." }, { status: 401 });
  let body: { lessonId?: string; completed?: boolean };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid progress update." }, { status: 400 }); }
  if (typeof body.lessonId !== "string" || typeof body.completed !== "boolean") {
    return NextResponse.json({ error: "Choose a lesson and completion state." }, { status: 400 });
  }

  const { slug } = await params;
  const db = ensureCourseCatalog();
  const lesson = db.prepare(`SELECT l.id, l.is_preview, c.price_cents
    FROM lessons l JOIN course_modules m ON m.id = l.module_id
    JOIN courses c ON c.slug = m.course_slug
    WHERE l.id = ? AND c.slug = ? AND c.status = 'published'`).get(body.lessonId, slug) as
    { id: string; is_preview: number; price_cents: number } | undefined;
  if (!lesson) return NextResponse.json({ error: "Lesson not found." }, { status: 404 });

  const hasEntitlement = Boolean(db.prepare("SELECT 1 FROM course_entitlements WHERE user_id = ? AND course_slug = ?").get(user.id, slug));
  if (!lesson.is_preview && lesson.price_cents > 0 && !hasEntitlement) {
    return NextResponse.json({ error: "This lesson is locked. Enrol in the course to track it." }, { status: 403 });
  }

  if (body.completed) {
    db.prepare(`INSERT INTO learning_progress (id, user_id, lesson_id, completed_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET completed_at = CURRENT_TIMESTAMP`)
      .run(crypto.randomUUID(), user.id, lesson.id);
    db.prepare(`INSERT INTO course_analytics_events
      (id, event_type, user_id, course_slug, lesson_id, session_id)
      VALUES (?, 'lesson_complete', ?, ?, ?, ?)`)
      .run(crypto.randomUUID(), user.id, slug, lesson.id, request.headers.get("x-session-id"));
  } else {
    db.prepare("DELETE FROM learning_progress WHERE user_id = ? AND lesson_id = ?").run(user.id, lesson.id);
  }
  return NextResponse.json({ ok: true, completed: body.completed });
}
