import Link from "next/link";
import { ArrowUpRight, Clock3 } from "lucide-react";
import type { CourseItem } from "@/lib/courses";

export function CourseCard({ course }: { course: CourseItem }) {
  const Icon = course.icon;
  return <article className={`course-card course-${course.tone}`}><div className="course-card-top"><span className="course-category">{course.category}</span><span className="course-card-icon"><Icon size={22} /></span></div><div className="course-card-badge">{course.price_cents === 0 ? "FREE" : `₹${(course.price_cents / 100).toLocaleString("en-IN")} · PREMIUM`}</div><h3>{course.title}</h3><p>{course.description}</p><div className="course-meta"><span>{course.level}</span><span><Clock3 size={14} /> {course.lessonCount} lessons</span></div><Link className="course-card-link" href={`/courses/${course.slug}`}>View learning path <ArrowUpRight size={16} /></Link></article>;
}
