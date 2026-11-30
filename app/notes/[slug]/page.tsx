import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen, CircleCheck, Download, FileText, LockKeyhole, ShieldCheck } from "lucide-react";
import { getAdminNote, getPublishedNote } from "@/lib/notes";
import { getCurrentUser, isStaffRole } from "@/lib/security";
import { PdfReader } from "@/components/pdf-reader";

type PageProps = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps) {
  const slug = (await params).slug;
  const user = await getCurrentUser();
  const note = getPublishedNote(slug) || (isStaffRole(user?.role) ? getAdminNote(slug) : undefined);
  return { title: note?.title || "Study notes", description: note?.description || "TechOrbit study notes and learning resources." };
}

export default async function NoteDetailPage({ params }: PageProps) {
  const slug = (await params).slug;
  const user = await getCurrentUser();
  const note = getPublishedNote(slug) || (isStaffRole(user?.role) ? getAdminNote(slug) : undefined);
  if (!note || (note.status !== "published" && !isStaffRole(user?.role))) notFound();
  return <div className="page-shell note-detail-shell"><div className="container">
    <Link className="back-link" href="/notes"><ArrowLeft size={16} /> Back to notes library</Link>
    <div className="note-detail-grid"><div className="note-detail-copy"><div className="eyebrow">{note.subject || "TECHORBIT NOTES"} <span className="crumb-dot">·</span> {note.language || "ENGLISH"}</div><h1>{note.title}</h1><p className="note-detail-description">{note.description || "A clear, practical guide from TechOrbit."}</p><div className="detail-byline"><span className="author-avatar">TO</span><span>Prepared by <b>{note.author}</b></span><span className="byline-separator" /><span>{note.page_count ? `${note.page_count} pages` : "PDF study guide"}</span></div><div className="detail-badges"><span><CircleCheck size={15} /> Clear, structured notes</span><span><BookOpen size={15} /> Read at your pace</span></div><div className="detail-access"><span className={`access-dot ${note.access_type === "free" ? "access-free" : "access-paid"}`} />{note.access_type === "free" ? "Free access" : "Premium access"}<span className="access-divider" />{note.access_type === "paid" && note.price_cents > 0 ? `₹${(note.price_cents / 100).toLocaleString("en-IN")} one-time` : "Available to every learner"}</div></div><div className="detail-cover-wrap"><div className={`detail-cover note-cover cover-${note.cover_color}`}><div className="cover-grid" /><span className="cover-pill">{note.access_type === "free" ? "FREE NOTE" : "PREMIUM"}</span><span className="cover-emblem"><FileText size={30} /></span><span className="cover-word">{note.subject || "STUDY NOTES"}</span><span className="cover-title">{note.title}</span><span className="cover-pages">{note.page_count ? `${note.page_count} PAGES` : "TECHORBIT NOTES"}</span></div><div className="cover-footnote"><ShieldCheck size={15} /> Authenticated, private PDF access</div></div></div>
    <div className="reader-section"><div className="reader-heading"><div><div className="eyebrow">READING ROOM</div><h2>Your study space</h2></div><span className="reader-privacy"><LockKeyhole size={15} /> Access checked securely</span></div><PdfReader noteId={note.id} noteTitle={note.title} noteAccess={note.access_type} /></div>
    <div className="note-detail-bottom"><div><h2>Thoughtfully made to help it click.</h2><p>TechOrbit notes are designed to be easy to revisit, with the key ideas organized in one place.</p></div><Link className="text-link" href="https://www.instagram.com/tech.0rbit/" target="_blank">Follow TechOrbit <ArrowUpRight size={16} /></Link></div>
    <p className="pdf-disclaimer"><Download size={15} /> Private viewing helps control access, but browser-based PDFs cannot prevent screenshots or screen recording.</p>
  </div></div>;
}
