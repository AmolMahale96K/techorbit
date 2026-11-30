import Link from "next/link";
import { ArrowDownRight, ArrowRight, BookOpen, Braces, Cloud, Cpu, Database, Network, ShieldCheck, Sparkles } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { NoteCard } from "@/components/note-card";
import { OrbitScene } from "@/components/orbit-scene";
import { learningPaths } from "@/lib/courses";
import { listPublishedNotes } from "@/lib/notes";

export const dynamic = "force-dynamic";

const topics = [
  { label: "Programming", category: "Programming", icon: Braces },
  { label: "Databases", category: "Databases", icon: Database },
  { label: "Cloud & DevOps", category: "Cloud & DevOps", icon: Cloud },
  { label: "Networking", category: "Networking", icon: Network },
  { label: "Operating Systems", category: "Computer Science", icon: Cpu },
  { label: "AI", category: "Artificial Intelligence", icon: Sparkles },
  { label: "Cyber Security", category: "Cyber Security", icon: ShieldCheck },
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
            <p className="hero-description">From code to cloud, OS to database, network to AI — we explore it all, one clear idea at a time.</p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/courses">Explore courses <ArrowRight size={17} /></Link>
              <Link className="button button-quiet" href="/notes">Browse free notes <ArrowDownRight size={17} /></Link>
            </div>
            <div className="hero-proof"><span className="proof-avatars"><i>T</i><i>O</i><i>+</i></span><span>Made for learners, by TechOrbit</span><span className="proof-divider" /><span>Clear explanations</span></div>
          </div>
          <OrbitScene />
        </div>
        <div className="container hero-bottom"><span>FROM CODE TO CLOUD</span><span className="hero-bottom-line" /><span>OS TO DATABASE</span><span className="hero-bottom-line" /><span>NETWORK TO AI</span><span className="hero-bottom-line" /><span>WE EXPLORE IT ALL</span></div>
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
          <div className="topic-grid">{topics.map(({ label, category, icon: Icon }, index) => <Link className="topic-card" href={`/courses?category=${encodeURIComponent(category)}`} key={label}><span className={`topic-icon topic-${index}`}><Icon size={20} /></span><span><b>{label}</b><small>{index === 0 ? "Start building today" : "Explore the essentials"}</small></span><ArrowRight className="topic-arrow" size={16} /></Link>)}</div>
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

      <section className="section why-section">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow">WHY TECHORBIT</div><h2>Clarity before complexity.</h2><p>Practical learning, shaped around how people actually build confidence.</p></div></div>
          <div className="why-grid">
            <article><span>01</span><h3>Start with the why</h3><p>Understand the idea behind a tool before memorizing its commands.</p></article>
            <article><span>02</span><h3>Follow a clear path</h3><p>Move from foundations to useful examples in a thoughtful sequence.</p></article>
            <article><span>03</span><h3>Keep learning yours</h3><p>Save progress, revisit notes, and learn at a pace that fits your day.</p></article>
          </div>
        </div>
      </section>

      <section className="section faq-section">
        <div className="container faq-layout">
          <div><div className="eyebrow">GOOD QUESTIONS</div><h2>Before you get started.</h2><p>Quick answers to help you find your next step.</p><Link className="text-link" href="/help">Visit learner support <ArrowRight size={16} /></Link></div>
          <div className="faq-list">
            <details><summary>Can I learn without an account?</summary><p>Yes. Public course previews and free notes are available to browse. Create an account to save lesson progress and keep your library together.</p></details>
            <details><summary>Are the courses beginner-friendly?</summary><p>Many paths start from the fundamentals and list prerequisites up front. Use the level filter to find a comfortable place to begin.</p></details>
            <details><summary>How do paid notes and courses work?</summary><p>Paid content is clearly labelled and stays locked until access is confirmed on the server. Checkout is not enabled until a verified payment provider is configured.</p></details>
            <details><summary>Can I read notes on my phone?</summary><p>The notes library and reader are responsive. PDF display depends on the browser’s built-in PDF viewer.</p></details>
          </div>
        </div>
      </section>

      <section className="closing-section"><div className="container closing-card"><div className="closing-glow" /><div className="closing-content"><div className="eyebrow">SMALL STEPS. BIG IDEAS.</div><h2>Curiosity looks good<br />on you.</h2><p>Pick a topic, get comfortable with the basics, and build something you’re proud of.</p><Link className="button button-primary" href="/courses">Find your first course <ArrowRight size={17} /></Link></div><div className="closing-orbit"><div className="closing-ring ring-a" /><div className="closing-ring ring-b" /><div className="closing-orb"><Sparkles size={30} /></div><span className="orbit-label label-a">learn</span><span className="orbit-label label-b">create</span><span className="orbit-label label-c">repeat</span></div></div></section>
      <footer className="site-footer"><div className="container footer-main"><Link className="brand footer-brand" href="/"><span className="brand-mark">T<span>O</span></span><span>TechOrbit<small>WHERE TECHNOLOGY MEETS UNDERSTANDING</small></span></Link><p>Thoughtful learning for a technology-first world.</p><div className="footer-links"><Link href="/about">About</Link><Link href="/courses">Courses</Link><Link href="/notes">Notes</Link><Link href="/membership">Membership</Link><Link href="/help">FAQ & Contact</Link><a href="https://www.instagram.com/tech.0rbit/" target="_blank" rel="noreferrer">Instagram</a><a href="https://www.youtube.com/" target="_blank" rel="noreferrer">YouTube</a></div></div><div className="container footer-legal"><span>© {new Date().getFullYear()} TechOrbit. Made for curious minds.</span><span><Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href="/refund-policy">Refund policy</Link></span></div></footer>
    </>
  );
}
