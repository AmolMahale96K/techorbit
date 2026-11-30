import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Clock3, Compass, Target } from "lucide-react";
import { learningPaths } from "@/lib/courses";
import { getCourseLessonGroups } from "@/lib/course-progress";
import { getCurrentUser } from "@/lib/security";
import { CourseProgress } from "@/components/course-progress";
import { AddToCartButton } from "@/components/add-to-cart-button";

type PageProps = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return learningPaths.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const path = learningPaths.find((item) => item.slug === slug);
  return path
    ? { title: `${path.title} learning path`, description: path.description }
    : { title: "Learning path" };
}

export default async function LearningPathPage({ params }: PageProps) {
  const { slug } = await params;
  const path = learningPaths.find((item) => item.slug === slug);
  if (!path) notFound();

  const user = await getCurrentUser();
  const rows = getCourseLessonGroups(user?.id || "", slug);
  const progressModules = path.modules.map((module, moduleIndex) => {
    const moduleId = `${slug}-module-${moduleIndex + 1}`;
    return {
      id: moduleId,
      title: module.title,
      description: module.description,
      lessons: rows.filter((row) => row.module_id === moduleId).map((row) => ({
        id: row.lesson_id,
        title: row.lesson_title,
        preview: Boolean(row.is_preview),
        completed: Boolean(row.completed),
      })),
    };
  });
  const Icon = path.icon;

  return (
    <div className="page-shell learning-path-shell">
      <div className="container">
        <Link className="path-back" href="/courses"><ArrowLeft size={16} /> All learning paths</Link>
        <div className="learning-path-grid">
          <aside className="path-rail">
            <div className="path-rail-card">
              <span className="path-rail-label">YOUR ROADMAP</span>
              <div className={`path-rail-icon tone-${path.tone}`}><Icon size={20} /></div>
              <h2>{path.title}</h2>
              <p>{path.category}</p>
              <div className="path-rail-facts">
                <span><b>{path.lessonCount}</b><small>lessons</small></span>
                <span><b>{path.modules.length}</b><small>modules</small></span>
              </div>
              <nav className="path-anchor-nav" aria-label="Learning path sections">
                <a href="#path-overview">Overview</a>
                <a href="#path-outcomes">What you’ll learn</a>
                <a href="#path-curriculum">Curriculum</a>
                <a href="#path-start">Keep learning</a>
              </nav>
              <Link className="path-rail-link" href="/notes">Browse study notes <ArrowUpRight size={15} /></Link>
            </div>
          </aside>

          <div className="path-main">
            <header className={`path-hero course-${path.tone}`} id="path-overview">
              <div className="path-hero-glow" aria-hidden="true" />
              <div className="path-hero-copy">
                <span className="path-eyebrow"><span className="path-live-dot" /> {path.category} / LEARNING PATH</span>
                <h1>{path.title}</h1>
                <p className="path-summary">{path.overview}</p>
                <div className="path-facts">
                  <span><span className={`path-fact-icon tone-${path.tone}`}><Icon size={15} /></span>{path.level}</span>
                  <span><Clock3 size={15} /> {path.lessonCount} lessons</span>
                  <span><Compass size={15} /> Self-paced roadmap</span>
                  <span>{path.price_cents ? `₹${(path.price_cents / 100).toLocaleString("en-IN")} one-time` : "Free path"}</span>
                </div>
                <div className="path-actions">
                  {path.price_cents > 0
                    ? <AddToCartButton course={{ slug: path.slug, title: path.title, price_cents: path.price_cents }} />
                    : <Link className="button button-primary" href="/register">Start this free path <ArrowRight size={16} /></Link>}
                  <Link className="button button-quiet" href="/notes">Study notes <ArrowRight size={16} /></Link>
                  <a className="button button-quiet" href="#path-curriculum">View curriculum <ArrowRight size={16} /></a>
                </div>
              </div>
              <div className="path-hero-mark" aria-hidden="true">
                <span className={`path-mark-orbit tone-${path.tone}`}><Icon size={48} /></span>
                <span className="path-mark-caption">LEARN · BUILD · GROW</span>
              </div>
            </header>

            <section className="path-section" id="path-outcomes">
              <div className="path-section-heading">
                <span className="path-section-icon"><Target size={17} /></span>
                <div><span className="eyebrow">YOUR TAKEAWAYS</span><h2>What you’ll learn</h2></div>
              </div>
              <p className="path-section-lead">By the end of this roadmap, you’ll be able to:</p>
              <div className="path-outcomes">
                {path.outcomes.map((outcome, index) => (
                  <article className="path-outcome" key={outcome}>
                    <span className="path-outcome-number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="path-outcome-check"><Check size={15} /></span>
                    <p>{outcome}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="path-section path-curriculum" id="path-curriculum">
              <div className="path-section-heading">
                <span className="path-section-icon"><Clock3 size={17} /></span>
                <div><span className="eyebrow">FOLLOW THE THREAD</span><h2>Curriculum preview</h2></div>
              </div>
              <p className="path-section-lead">{path.modules.length} modules · {path.lessonCount} lessons · Preview the first lesson and track your progress.</p>
              <div className="path-modules">
                <CourseProgress courseSlug={slug} priceCents={path.price_cents} signedIn={Boolean(user)} modules={progressModules} />
              </div>
            </section>

            <section className="path-section path-start" id="path-start">
              <div className="path-section-heading">
                <span className="path-section-icon"><Check size={17} /></span>
                <div><span className="eyebrow">START WHERE YOU ARE</span><h2>Make the next idea click.</h2></div>
              </div>
              <p className="path-section-lead">{path.prerequisites}</p>
              <div className="path-start-actions">
                <Link className="button button-primary" href="/notes">Find a study note <ArrowRight size={16} /></Link>
                <Link className="text-link" href="/courses">Explore another learning path <ArrowUpRight size={16} /></Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
