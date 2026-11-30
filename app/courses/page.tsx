import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { learningPaths } from "@/lib/courses";

export default function CoursesPage() {
  return <div className="page-shell"><div className="container"><div className="page-intro"><div className="eyebrow">A PATH FOR EVERY KIND OF CURIOUS</div><h1>Learn at your <span className="gradient-text">own orbit.</span></h1><p>Explore the ideas shaping technology, one practical step at a time.</p></div><div className="catalog-toolbar"><span>{learningPaths.length} learning paths</span><span>Choose a roadmap and learn at your own pace</span></div><div className="course-grid catalog-grid">{learningPaths.map((course) => <CourseCard key={course.slug} course={course} />)}</div><div className="catalog-cta"><p>Looking for printable guides and quick references?</p><Link className="text-link" href="/notes">Explore the notes library <ArrowRight size={16} /></Link></div></div></div>;
}
