"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, FileText, LogOut, ShieldCheck, UserRound } from "lucide-react";

type UserInfo = { name: string; email: string; role: string };
type NoteRow = { id: string; slug: string; title: string; subject: string; access_type: string; page_count: number | null };
type ProgressRow = { slug: string; title: string; total_lessons: number; completed_lessons: number };

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [notes, setNotes] = useState<NoteRow[]>([]);
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    Promise.all([fetch("/api/auth/me", { cache: "no-store" }).then((response) => response.json()), fetch("/api/notes", { cache: "no-store" }).then((response) => response.json()), fetch("/api/learning/progress", { cache: "no-store" }).then((response) => response.json())])
      .then(([account, library, learning]) => { if (!account.user) { router.replace("/login?next=%2Fdashboard"); return; } setUser(account.user); setNotes(library.notes || []); setProgress(learning.courses || []); })
      .catch(() => setLoadError("Your learning space could not be loaded. Refresh and try again."))
      .finally(() => setLoading(false));
  }, [router]);

  async function signOut() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/"); router.refresh(); }

  if (loading) return <div className="page-shell"><div className="container"><div className="reader-loading"><span className="spinner" /> Opening your learning space…</div></div></div>;
  if (!user) return <div className="page-shell"><div className="container"><div className="library-empty">{loadError ? <p role="alert">{loadError}</p> : <p>Taking you to sign in…</p>}</div></div></div>;

  return <div className="page-shell dashboard-shell"><div className="container">
    <div className="dashboard-welcome"><div><div className="eyebrow">YOUR TECHORBIT SPACE</div><h1>Good to have you here, <span className="gradient-text">{user.name.split(" ")[0]}.</span></h1><p>A little progress, whenever you’re ready.</p></div><div className="dashboard-account-actions"><Link className="button button-outline" href="/my-account"><UserRound size={15} /> Account</Link><button className="button button-outline" onClick={signOut}><LogOut size={15} /> Sign out</button></div></div>
    <div className="dashboard-cards">
      <Link className="dashboard-card" href="/courses"><span className="dashboard-card-icon icon-courses"><BookOpen size={20} /></span><div><b>Learning paths</b><p>Pick a topic and start with the essentials.</p><span>Explore courses <ArrowRight size={14} /></span></div></Link>
      <Link className="dashboard-card" href="/my-library"><span className="dashboard-card-icon icon-notes"><FileText size={20} /></span><div><b>My notes library</b><p>Open the notes available to your account.</p><span>View library <ArrowRight size={14} /></span></div></Link>
      {["admin", "super_admin", "content_manager", "support_staff"].includes(user.role) && <Link className="dashboard-card" href="/admin"><span className="dashboard-card-icon icon-admin"><ShieldCheck size={20} /></span><div><b>Admin workspace</b><p>Manage content or review learner activity.</p><span>Open dashboard <ArrowRight size={14} /></span></div></Link>}
    </div>
    <section className="dashboard-library">
      <div className="section-heading heading-inline"><div><div className="eyebrow">KEEP YOUR MOMENTUM</div><h2>Continue learning</h2></div><Link className="text-link" href="/courses">Browse courses <ArrowRight size={15} /></Link></div>
      {progress.length ? <div className="dashboard-progress-list">{progress.map((course) => <Link className="dashboard-progress-card" href={`/courses/${course.slug}`} key={course.slug}><span><b>{course.title}</b><small>{course.completed_lessons} of {course.total_lessons} lessons complete</small></span><span className="dashboard-progress-track"><i style={{ width: `${Math.min(100, Math.round(course.completed_lessons / course.total_lessons * 100))}%` }} /></span><ArrowRight size={16} /></Link>)}</div> : <div className="dashboard-empty"><p>Complete a preview lesson to see your progress here.</p><Link className="button button-primary" href="/courses">Find a learning path <ArrowRight size={15} /></Link></div>}
    </section>
    <section className="dashboard-library"><div className="section-heading heading-inline"><div><div className="eyebrow">YOUR STUDY COMPANION</div><h2>Recent notes</h2></div><Link className="text-link" href="/my-library">My library <ArrowRight size={15} /></Link></div>{notes.length ? <div className="dashboard-note-list">{notes.slice(0, 4).map((note) => <Link className="dashboard-note-row" key={note.id} href={`/notes/${note.slug}`}><span className="note-row-icon"><FileText size={18} /></span><span><b>{note.title}</b><small>{note.subject} · {note.page_count || "PDF"} pages</small></span><span className={`mini-access ${note.access_type}`}>{note.access_type}</span><ArrowRight size={16} /></Link>)}</div> : <div className="dashboard-empty"><p>Your library is ready when you are. Find something interesting to explore.</p><Link className="button button-primary" href="/notes">Find a study note <ArrowRight size={15} /></Link></div>}</section>
  </div></div>;
}
