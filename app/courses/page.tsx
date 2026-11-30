import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CourseCatalog } from "@/components/course-catalog";
import { learningPaths } from "@/lib/courses";

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CoursesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const value = (key: string) => typeof params[key] === "string" ? params[key] as string : "";
  const filters = {
    q: value("q").slice(0, 100),
    category: value("category"),
    level: value("level"),
    access: value("access"),
    sort: value("sort") || "popular",
  };
  const query = filters.q.trim().toLowerCase();
  const filtered = learningPaths.filter((course) => {
    const matchesText = !query || `${course.title} ${course.description} ${course.category}`.toLowerCase().includes(query);
    const matchesCategory = !filters.category || course.category === filters.category;
    const matchesLevel = !filters.level || course.difficulty === filters.level;
    const matchesAccess = !filters.access || (filters.access === "free" ? course.price_cents === 0 : course.price_cents > 0);
    return matchesText && matchesCategory && matchesLevel && matchesAccess;
  }).sort((a, b) => filters.sort === "title" ? a.title.localeCompare(b.title) : b.popularity - a.popularity);

  return <div className="page-shell"><div className="container"><div className="page-intro"><div className="eyebrow">A PATH FOR EVERY KIND OF CURIOUS</div><h1>Learn at your <span className="gradient-text">own orbit.</span></h1><p>Explore the ideas shaping technology, one practical step at a time.</p></div><CourseCatalog courses={filtered} categories={[...new Set(learningPaths.map((course) => course.category))]} filters={filters} /><div className="catalog-cta"><p>Looking for printable guides and quick references?</p><Link className="text-link" href="/notes">Explore the notes library <ArrowRight size={16} /></Link></div></div></div>;
}
