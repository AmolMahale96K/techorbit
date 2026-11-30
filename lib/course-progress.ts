import "server-only";
import { getDb } from "@/lib/db";
import { learningPaths } from "@/lib/courses";

export type CourseLessonProgress = {
  id: string;
  title: string;
  is_preview: number;
  completed: boolean;
};

export function ensureCourseCatalog() {
  const db = getDb();
  const insertCourse = db.prepare(`INSERT OR IGNORE INTO courses
    (slug, title, category, level, description, price_cents) VALUES (?, ?, ?, ?, ?, ?)`);
  const insertModule = db.prepare(`INSERT OR IGNORE INTO course_modules
    (id, course_slug, title, description, position) VALUES (?, ?, ?, ?, ?)`);
  const insertLesson = db.prepare(`INSERT OR IGNORE INTO lessons
    (id, module_id, title, position, is_preview) VALUES (?, ?, ?, ?, ?)`);

  db.transaction(() => {
    for (const course of learningPaths) {
      insertCourse.run(course.slug, course.title, course.category, course.difficulty, course.description, course.price_cents);
      course.modules.forEach((module, moduleIndex) => {
        const moduleId = `${course.slug}-module-${moduleIndex + 1}`;
        insertModule.run(moduleId, course.slug, module.title, module.description, moduleIndex + 1);
        module.lessons.forEach((title, lessonIndex) => {
          const lessonId = `${moduleId}-lesson-${lessonIndex + 1}`;
          insertLesson.run(lessonId, moduleId, title, lessonIndex + 1, moduleIndex === 0 && lessonIndex === 0 ? 1 : 0);
        });
      });
    }
  })();
  return db;
}

export function listCourseProgress(userId: string, courseSlug: string) {
  const db = ensureCourseCatalog();
  return db.prepare(`SELECT l.id, l.title, l.is_preview,
      CASE WHEN p.completed_at IS NULL THEN 0 ELSE 1 END AS completed
    FROM lessons l
    JOIN course_modules m ON m.id = l.module_id
    LEFT JOIN learning_progress p ON p.lesson_id = l.id AND p.user_id = ?
    WHERE m.course_slug = ?
    ORDER BY m.position, l.position`).all(userId, courseSlug) as CourseLessonProgress[];
}

export function getCourseLessonGroups(userId: string, courseSlug: string) {
  const db = ensureCourseCatalog();
  return db.prepare(`SELECT m.id AS module_id, m.title AS module_title, m.description,
      l.id AS lesson_id, l.title AS lesson_title, l.is_preview,
      CASE WHEN p.completed_at IS NULL THEN 0 ELSE 1 END AS completed
    FROM course_modules m
    JOIN lessons l ON l.module_id = m.id
    LEFT JOIN learning_progress p ON p.lesson_id = l.id AND p.user_id = ?
    WHERE m.course_slug = ?
    ORDER BY m.position, l.position`).all(userId, courseSlug) as Array<{
      module_id: string; module_title: string; description: string; lesson_id: string;
      lesson_title: string; is_preview: number; completed: number;
    }>;
}
