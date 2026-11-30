"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, FileText, LogOut, ShieldCheck } from "lucide-react";

type UserInfo = { name: string; email: string; role: string };
type NoteRow = { id: string; slug: string; title: string; subject: string; access_type: string; page_count: number | null };

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [notes, setNotes] = useState<NoteRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetch("/api/auth/me", { cache: "no-store" }).then((response) => response.json()), fetch("/api/notes", { cache: "no-store" }).then((response) => response.json())])
      .then(([account, library]) => { if (!account.user) { router.replace("/login?next=%2Fdashboard"); return; } setUser(account.user); setNotes(library.notes || []); })
      .finally(() => setLoading(false));
  }, [router]);

  async function signOut() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/"); router.refresh(); }

  if (loading || !user) return <div className="page-shell"><div className="container"><div className="reader-loading"><span className="spinner" /> Opening your learning space…</div></div></div>;
  return <div className="page-shell dashboard-shell"><div className="container"><div className="dashboard-welcome"><div><div className="eyebrow">YOUR TECHORBIT SPACE</div><h1>Good to have you here, <span className="gradient-text">{user.name.split(" ")[0]}.</span></h1><p>A little progress, whenever you’re ready.</p></div><button className="button button-outline" onClick={signOut}><LogOut size={15} /> Sign out</button></div><div className="dashboard-cards"><Link className="dashboard-card" href="/courses"><span className="dashboard-card-icon icon-courses"><BookOpen size={20} /></span><div><b>Learning paths</b><p>Pick a topic and start with the essentials.</p><span>Explore courses <ArrowRight size={14} /></span></div></Link><Link className="dashboard-card" href="/notes"><span className="dashboard-card-icon icon-notes"><FileText size={20} /></span><div><b>Notes library</b><p>Browse your TechOrbit study companions.</p><span>Browse notes <ArrowRight size={14} /></span></div></Link>{user.role === "admin" && <Link className="dashboard-card" href="/admin"><span className="dashboard-card-icon icon-admin"><ShieldCheck size={20} /></span><div><b>Admin workspace</b><p>Manage PDFs, learner access and analytics.</p><span>Open dashboard <ArrowRight size={14} /></span></div></Link>}</div><section className="dashboard-library"><div className="section-heading heading-inline"><div><div className="eyebrow">KEEP YOUR MOMENTUM</div><h2>Your notes</h2></div><Link className="text-link" href="/notes">Browse notes <ArrowRight size={15} /></Link></div>{notes.length ? <div className="dashboard-note-list">{notes.map((note) => <Link className="dashboard-note-row" key={note.id} href={`/notes/${note.slug}`}><span className="note-row-icon"><FileText size={18} /></span><span><b>{note.title}</b><small>{note.subject} · {note.page_count || "PDF"} pages</small></span><span className={`mini-access ${note.access_type}`}>{note.access_type}</span><ArrowRight size={16} /></Link>)}</div> : <div className="dashboard-empty"><p>Your library is ready when you are. Find something interesting to explore.</p><Link className="button button-primary" href="/notes">Find a study note <ArrowRight size={15} /></Link></div>}</section></div></div>;
}
