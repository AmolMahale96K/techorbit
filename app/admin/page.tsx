"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Eye, FileText, LockKeyhole, Plus, ShieldCheck, UploadCloud, Users } from "lucide-react";
import type { PublicNote } from "@/lib/notes";

type Overview = { summary: { learners: number; published_notes: number; pdf_opens: number; page_views: number }; events: { event_type: string; count: number }[]; recent: { title: string; event_type: string; created_at: string; learner: string | null }[]; audit: { action: string; detail: string; created_at: string; admin: string }[] };

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ role: string; email: string } | null>(null);
  const [notes, setNotes] = useState<PublicNote[]>([]);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [editNote, setEditNote] = useState<PublicNote | null>(null);
  const [grantNote, setGrantNote] = useState<PublicNote | null>(null);

  const load = useCallback(async () => {
    const [accountResponse, notesResponse, overviewResponse] = await Promise.all([
      fetch("/api/auth/me", { cache: "no-store" }), fetch("/api/notes", { cache: "no-store" }), fetch("/api/admin/overview", { cache: "no-store" }),
    ]);
    const account = await accountResponse.json();
    if (!account.user || !["admin", "super_admin", "content_manager", "support_staff"].includes(account.user.role)) { router.replace("/login?next=%2Fadmin"); return; }
    setUser(account.user);
    setNotes((await notesResponse.json()).notes || []);
    setOverview(overviewResponse.ok ? await overviewResponse.json() : null);
  }, [router]);

  useEffect(() => { load().catch(() => setError("We couldn’t load the admin dashboard. Refresh and try again.")); }, [load]);

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/notes", { method: "POST", body: new FormData(formElement) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Upload failed.");
      setMessage(`“${data.note.title}” is now in your notes library.`);
      setFileName("");
      formElement.reset();
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "We couldn’t upload this PDF."); }
    finally { setBusy(false); }
  }

  async function updateNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editNote) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const form = new FormData(event.currentTarget);
      const body = Object.fromEntries(form.entries());
      const response = await fetch(`/api/notes/${editNote.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, page_count: Number(body.page_count) || 0, price: Number(body.price) || 0 }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The note could not be updated.");
      setEditNote(null); setMessage("Note details updated."); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "The note could not be updated."); }
    finally { setBusy(false); }
  }

  async function grantAccess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!grantNote) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const body = Object.fromEntries(new FormData(event.currentTarget).entries());
      const response = await fetch(`/api/admin/notes/${grantNote.id}/entitlement`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not grant access.");
      setMessage("Access grant recorded in the audit log."); setGrantNote(null); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not grant access."); }
    finally { setBusy(false); }
  }

  async function replacePdf(note: PublicNote, file: File) {
    if (!window.confirm(`Replace the PDF for “${note.title}”? Existing access grants will stay in place.`)) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const form = new FormData();
      form.set("file", file);
      const response = await fetch(`/api/notes/${note.id}/file`, { method: "PUT", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The PDF could not be replaced.");
      setMessage(`PDF updated to version ${data.version}. Existing learner access was preserved.`);
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "The PDF could not be replaced."); }
    finally { setBusy(false); }
  }

  const statCards = overview ? [
    { label: "Learners", value: overview.summary.learners, icon: Users, tone: "violet" },
    { label: "Published notes", value: overview.summary.published_notes, icon: FileText, tone: "cyan" },
    { label: "PDF opens · 30 days", value: overview.summary.pdf_opens, icon: Eye, tone: "blue" },
    { label: "Page events · 30 days", value: overview.summary.page_views, icon: BookOpen, tone: "amber" },
  ] : [];

  return <div className="page-shell admin-shell"><div className="container"><div className="admin-top"><div><div className="eyebrow">TECHORBIT / ADMIN</div><h1>Good morning, <span className="gradient-text">admin.</span></h1><p>{user?.email || "Your content, learners and insights in one place."}</p></div><Link className="button button-outline" href="/dashboard">My learning <ArrowRight size={15} /></Link></div>
    {error && <div className="form-error admin-alert" role="alert">{error}</div>}{message && <div className="form-success admin-alert" role="status">{message}</div>}
    {overview && <div className="admin-stat-grid">{statCards.map(({ label, value, icon: Icon, tone }) => <div className="admin-stat" key={label}><span className={`admin-stat-icon stat-${tone}`}><Icon size={18} /></span><div><b>{Number(value).toLocaleString("en-IN")}</b><span>{label}</span></div></div>)}</div>}
    <div className={`admin-workspace${user?.role === "support_staff" ? " support-readonly" : ""}`}><section className="admin-panel upload-panel"><div className="panel-title"><span className="panel-icon"><UploadCloud size={18} /></span><div><h2>Upload a study note</h2><p>Add a PDF to your private TechOrbit library.</p></div></div><form className="admin-form" onSubmit={upload}><label className="form-label">PDF file<span className="file-drop"><input type="file" name="file" accept="application/pdf,.pdf" required onChange={(event: ChangeEvent<HTMLInputElement>) => setFileName(event.target.files?.[0]?.name || "")} /><UploadCloud size={19} /><b>{fileName || "Choose a PDF to upload"}</b><small>PDF only · Up to 20 MB · Private storage</small></span></label><div className="form-grid-two"><label className="form-label">Note title<input name="title" placeholder="e.g. SQL Fundamentals" required maxLength={160} /></label><label className="form-label">Subject<input name="subject" placeholder="e.g. Databases" required maxLength={100} /></label></div><div className="form-grid-two"><label className="form-label">Topic<input name="topic" placeholder="e.g. Joins and relationships" maxLength={100} /></label><label className="form-label">Short description<input name="description" placeholder="What will learners find in this guide?" maxLength={1200} /></label></div><div className="form-grid-two"><label className="form-label">Language<input name="language" defaultValue="English" maxLength={40} /></label><label className="form-label">Prepared by<input name="author" defaultValue="TechOrbit" maxLength={80} /></label></div><div className="form-grid-three"><label className="form-label">Pages<input name="page_count" type="number" min="0" max="10000" placeholder="Optional" /></label><label className="form-label">Price in ₹<input name="price" type="number" min="0" step="1" defaultValue="0" /></label><label className="form-label">Cover color<select name="cover_color"><option value="violet">Violet</option><option value="cyan">Cyan</option><option value="blue">Blue</option><option value="amber">Amber</option></select></label></div><div className="form-grid-two"><label className="form-label">Access<select name="access_type"><option value="free">Free · Public</option><option value="paid">Premium · Access required</option></select></label><label className="form-label">Publication<select name="status"><option value="draft">Save as draft</option><option value="published">Publish now</option></select></label></div><button className="button button-primary admin-submit" disabled={busy}>{busy ? "Saving…" : <><Plus size={16} /> Add PDF note</>}</button></form></section>
    <section className="admin-panel notes-management"><div className="panel-title"><span className="panel-icon panel-icon-cyan"><FileText size={18} /></span><div><h2>Your notes</h2><p>{notes.length} {notes.length === 1 ? "note" : "notes"} · Draft, published and archived</p></div></div>{notes.length ? <div className="admin-note-list">{notes.map((note) => <div className="admin-note-row" key={note.id}><span className={`admin-note-thumb cover-${note.cover_color}`}><FileText size={17} /></span><span className="admin-note-info"><b>{note.title}</b><small>{note.subject} · {note.access_type} · {note.file_size ? `${(note.file_size / 1024 / 1024).toFixed(1)} MB` : "PDF"} · v{note.version || 1}</small></span><span className={`status-pill status-${note.status}`}>{note.status}</span><div className="admin-note-actions">{note.status !== "archived" && <button onClick={() => setEditNote(note)}>Edit</button>}<Link href={`/notes/${note.slug}`} target="_blank">Preview</Link><label className="admin-file-replace">Replace PDF<input type="file" accept="application/pdf,.pdf" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; if (file) void replacePdf(note, file); event.target.value = ""; }} /></label>{note.access_type === "paid" && <button onClick={() => setGrantNote(note)}>Grant access</button>}</div></div>)}</div> : <div className="admin-empty"><span className="empty-icon"><FileText size={22} /></span><p>Your PDF collection starts with the first upload.</p></div>}<div className="admin-security-note"><LockKeyhole size={15} /> PDF files stay outside the public web folder. Every read is checked against the note’s access rules.</div></section></div>
    <div className="admin-bottom-grid"><section className="admin-panel insight-panel"><div className="panel-title"><span className="panel-icon panel-icon-blue"><Eye size={18} /></span><div><h2>Reader activity</h2><p>PDF events recorded in the last 30 days.</p></div></div>{overview?.events.length ? <div className="event-list">{overview.events.map((event) => <div key={event.event_type}><span>{event.event_type.replaceAll("_", " ")}</span><b>{event.count.toLocaleString("en-IN")}</b></div>)}</div> : <div className="admin-empty small-empty"><p>Reader events will show up here once learners start opening PDFs.</p></div>}</section><section className="admin-panel insight-panel"><div className="panel-title"><span className="panel-icon panel-icon-amber"><ShieldCheck size={18} /></span><div><h2>Recent admin activity</h2><p>Important changes are kept in an audit trail.</p></div></div>{overview?.audit.length ? <div className="audit-list">{overview.audit.map((entry, index) => <div key={`${entry.action}-${index}`}><span className="audit-dot" /><span><b>{entry.action.replaceAll(".", " ")}</b><small>{entry.detail}</small><small>{entry.admin} · {new Date(entry.created_at + "Z").toLocaleString()}</small></span></div>)}</div> : <div className="admin-empty small-empty"><p>Uploads, access grants and changes will be recorded here.</p></div>}</section></div>
  </div>
  {editNote && <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setEditNote(null); }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="edit-title"><button className="modal-close" onClick={() => setEditNote(null)} aria-label="Close">×</button><div className="eyebrow">UPDATE YOUR LIBRARY</div><h2 id="edit-title">Edit note details</h2><p>Changes apply to this note right away.</p><form className="admin-form" onSubmit={updateNote}><label className="form-label">Note title<input name="title" defaultValue={editNote.title} required maxLength={160} /></label><div className="form-grid-two"><label className="form-label">Subject<input name="subject" defaultValue={editNote.subject} required /></label><label className="form-label">Topic<input name="topic" defaultValue={editNote.topic} /></label></div><label className="form-label">Description<textarea name="description" rows={3} defaultValue={editNote.description} /></label><div className="form-grid-three"><label className="form-label">Pages<input name="page_count" type="number" defaultValue={editNote.page_count || ""} /></label><label className="form-label">Price ₹<input name="price" type="number" defaultValue={(editNote.price_cents / 100).toFixed(0)} /></label><label className="form-label">Language<input name="language" defaultValue={editNote.language} /></label></div><div className="form-grid-two"><label className="form-label">Access<select name="access_type" defaultValue={editNote.access_type}><option value="free">Free</option><option value="paid">Premium</option></select></label><label className="form-label">Status<select name="status" defaultValue={editNote.status}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label></div><label className="form-label">Cover color<select name="cover_color" defaultValue={editNote.cover_color}><option value="violet">Violet</option><option value="cyan">Cyan</option><option value="blue">Blue</option><option value="amber">Amber</option></select></label><button className="button button-primary admin-submit" disabled={busy}>Save changes <ArrowRight size={15} /></button></form></section></div>}
  {grantNote && <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setGrantNote(null); }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="grant-title"><button className="modal-close" onClick={() => setGrantNote(null)} aria-label="Close">×</button><div className="eyebrow">MANUAL ACCESS · AUDITED</div><h2 id="grant-title">Grant note access</h2><p>Access changes are recorded with your reason in the admin audit log.</p><form className="admin-form" onSubmit={grantAccess}><label className="form-label">Learner email<input name="email" type="email" placeholder="learner@example.com" required /></label><label className="form-label">Reason for access<textarea name="reason" rows={3} placeholder="e.g. Verified purchase reference…" minLength={5} maxLength={300} required /></label><button className="button button-primary admin-submit" disabled={busy}>Grant access <ArrowRight size={15} /></button></form></section></div>}
  </div>;
}
