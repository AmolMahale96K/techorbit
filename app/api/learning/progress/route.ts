import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureCourseCatalog } from "@/lib/course-progress";
import { getCurrentUser } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to view your learning progress." }, { status: 401 });
  const db = ensureCourseCatalog();
  const courses = db.prepare(`SELECT c.slug, c.title, COUNT(l.id) AS total_lessons,
      SUM(CASE WHEN p.completed_at IS NOT NULL THEN 1 ELSE 0 END) AS completed_lessons
    FROM courses c
    JOIN course_modules m ON m.course_slug = c.slug
    JOIN lessons l ON l.module_id = m.id
    LEFT JOIN learning_progress p ON p.lesson_id = l.id AND p.user_id = ?
    WHERE c.status = 'published'
    GROUP BY c.slug
    HAVING completed_lessons > 0
    ORDER BY MAX(p.completed_at) DESC`).all(user.id) as Array<{
      slug: string; title: string; total_lessons: number; completed_lessons: number;
    }>;
  return NextResponse.json({ courses });
}
