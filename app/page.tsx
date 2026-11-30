import Link from "next/link";
import { ArrowDownRight, ArrowRight, BookOpen, Braces, Cloud, Database, Network, Sparkles } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { NoteCard } from "@/components/note-card";
import { OrbitScene } from "@/components/orbit-scene";
import { learningPaths } from "@/lib/courses";
import { listPublishedNotes } from "@/lib/notes";

export const dynamic = "force-dynamic";

const topics = [
  { label: "Programming", icon: Braces },
  { label: "Databases", icon: Database },
  { label: "Cloud & DevOps", icon: Cloud },
  { label: "Networking", icon: Network },
];

export default function HomePage() {
  const notes = listPublishedNotes().slice(0, 3);
  const courses = learningPaths.slice(0, 3);

  return (
    <>
      <section className="hero-section">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXT BIG IDEA STARTS HERE</div>
            <h1>Where technology<br />meets <span className="gradient-text">understanding.</span></h1>
            <p className="hero-description">Clear, practical learning for the curious. Go from “I’ve heard of it” to “I can build with it.”</p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/courses">Explore courses <ArrowRight size={17} /></Link>
              <Link className="button button-quiet" href="/notes">Browse free notes <ArrowDownRight size={17} /></Link>
            </div>
            <div className="hero-proof"><span className="proof-avatars"><i>T</i><i>O</i><i>+</i></span><span>Made for learners, by TechOrbit</span><span className="proof-divider" /><span>Clear explanations</span></div>
          </div>
          <OrbitScene />
        </div>
        <div className="container hero-bottom"><span>FROM CODE TO CLOUD</span><span className="hero-bottom-line" /><span>OS TO DATABASE</span><span className="hero-bottom-line" /><span>WE EXPLORE IT ALL</span></div>
      </section>

      <section className="journey-section container" aria-label="How TechOrbit learning works">
        <Link className="journey-step" href="/courses">
          <span className="journey-number">01</span>
          <span><small>START WITH A QUESTION</small><b>Explore a topic</b></span>
          <ArrowRight size={17} />
        </Link>
        <span className="journey-connector" aria-hidden="true" />
        <Link className="journey-step" href="/courses">
          <span className="journey-number">02</span>
          <span><small>BUILD YOUR FOUNDATION</small><b>Follow a learning path</b></span>
          <ArrowRight size={17} />
        </Link>
        <span className="journey-connector" aria-hidden="true" />
        <Link className="journey-step" href="/notes">
          <span className="journey-number">03</span>
          <span><small>KEEP THE IDEAS CLOSE</small><b>Study with clear notes</b></span>
          <ArrowRight size={17} />
        </Link>
      </section>

      <section className="section section-topics">
        <div className="container">
          <div className="section-heading heading-inline"><div><div className="eyebrow">FIND YOUR ORBIT</div><h2>Explore by topic</h2></div><Link className="text-link" href="/courses">All learning paths <ArrowRight size={16} /></Link></div>
          <div className="topic-grid">{topics.map(({ label, icon: Icon }, index) => <Link className="topic-card" href={`/courses?category=${encodeURIComponent(label)}`} key={label}><span className={`topic-icon topic-${index}`}><Icon size={20} /></span><span><b>{label}</b><small>{index === 0 ? "Start building today" : "Explore the essentials"}</small></span><ArrowRight className="topic-arrow" size={16} /></Link>)}</div>
        </div>
      </section>

      <section className="section section-courses">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow">LEARN SOMETHING REAL</div><h2>Start with a good question.</h2><p>Structured learning, without the unnecessary jargon.</p></div><Link className="text-link" href="/courses">View all courses <ArrowRight size={16} /></Link></div>
          <div className="course-grid">{courses.map((course) => <CourseCard key={course.title} course={course} />)}</div>
        </div>
      </section>

      <section className="section section-notes">
        <div className="container">
          <div className="section-heading heading-inline"><div><div className="eyebrow">YOUR STUDY COMPANION</div><h2>Notes worth keeping.</h2></div><Link className="text-link" href="/notes">Explore the library <ArrowRight size={16} /></Link></div>
          {notes.length ? <div className="note-grid">{notes.map((note) => <NoteCard key={note.id} note={note} />)}</div> : <div className="notes-empty"><span className="empty-icon"><BookOpen size={23} /></span><div><b>Your next study session starts here.</b><p>Our first TechOrbit notes are on the way. Check back soon or follow along on Instagram.</p></div><Link className="button button-outline" href="/notes">Visit notes library <ArrowRight size={16} /></Link></div>}
        </div>
      </section>

      <section className="closing-section"><div className="container closing-card"><div className="closing-glow" /><div className="closing-content"><div className="eyebrow">SMALL STEPS. BIG IDEAS.</div><h2>Curiosity looks good<br />on you.</h2><p>Pick a topic, get comfortable with the basics, and build something you’re proud of.</p><Link className="button button-primary" href="/courses">Find your first course <ArrowRight size={17} /></Link></div><div className="closing-orbit"><div className="closing-ring ring-a" /><div className="closing-ring ring-b" /><div className="closing-orb"><Sparkles size={30} /></div><span className="orbit-label label-a">learn</span><span className="orbit-label label-b">create</span><span className="orbit-label label-c">repeat</span></div></div></section>
      <footer className="site-footer"><div className="container footer-main"><Link className="brand footer-brand" href="/"><span className="brand-mark">T<span>O</span></span><span>TechOrbit<small>WHERE TECHNOLOGY MEETS UNDERSTANDING</small></span></Link><p>Thoughtful learning for a technology-first world.</p><div className="footer-links"><Link href="/courses">Courses</Link><Link href="/notes">Notes</Link><Link href="/membership">Membership</Link><a href="https://www.instagram.com/tech.0rbit/" target="_blank" rel="noreferrer">Instagram</a><a href="mailto:hello@techorbit.in">Contact</a></div></div><div className="container footer-legal"><span>© {new Date().getFullYear()} TechOrbit. Made for curious minds.</span><span>Privacy · Terms · Refund policy</span></div></footer>
    </>
  );
}
