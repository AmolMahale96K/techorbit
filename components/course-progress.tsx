"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, LockKeyhole, PlayCircle } from "lucide-react";

export type CourseModuleProgress = {
  id: string;
  title: string;
  description: string;
  lessons: Array<{ id: string; title: string; preview: boolean; completed: boolean }>;
};

export function CourseProgress({
  courseSlug,
  priceCents,
  signedIn,
  modules,
}: {
  courseSlug: string;
  priceCents: number;
  signedIn: boolean;
  modules: CourseModuleProgress[];
}) {
  const [lessons, setLessons] = useState(modules.flatMap((module) => module.lessons));
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const completedCount = lessons.filter((lesson) => lesson.completed).length;

  async function toggleLesson(lessonId: string, completed: boolean) {
    if (!signedIn) return;
    setBusyId(lessonId);
    setError("");
    try {
      const response = await fetch(`/api/courses/${encodeURIComponent(courseSlug)}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, completed }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Progress could not be saved.");
      setLessons((current) => current.map((lesson) => lesson.id === lessonId ? { ...lesson, completed } : lesson));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Progress could not be saved.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="course-progress-list">
      {signedIn && <p className="course-progress-summary" aria-live="polite">{completedCount} of {lessons.length} lessons complete</p>}
      {!signedIn && <p className="course-progress-signin"><Link href={`/login?next=%2Fcourses%2F${encodeURIComponent(courseSlug)}`}>Sign in</Link> to save your lesson progress.</p>}
      {modules.map((module) => (
        <div className="course-progress-module" key={module.id}>
          <div className="course-progress-module-heading"><b>{module.title}</b><small>{module.description}</small></div>
          <ol>
            {module.lessons.map((lesson) => {
              const locked = !lesson.preview && priceCents > 0;
              const isCompleted = lessons.find((item) => item.id === lesson.id)?.completed ?? false;
              return (
                <li key={lesson.id}>
                  {locked ? (
                    <span className="lesson-progress-locked"><LockKeyhole size={15} />{lesson.title}<span>Enrol to unlock</span></span>
                  ) : signedIn ? (
                    <button className="lesson-progress-button" type="button" disabled={busyId === lesson.id} aria-pressed={isCompleted} onClick={() => void toggleLesson(lesson.id, !isCompleted)}>
                      <span className={isCompleted ? "lesson-status-done" : "lesson-status-preview"}>{isCompleted ? <Check size={13} /> : <PlayCircle size={14} />}</span>
                      {lesson.title}
                      {lesson.preview && <small>Preview</small>}
                    </button>
                  ) : (
                    <span className="lesson-progress-label"><PlayCircle size={14} />{lesson.title}{lesson.preview && <small>Preview</small>}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      ))}
      {error && <p className="course-progress-error" role="alert">{error}</p>}
    </div>
  );
}
