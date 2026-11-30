import Link from "next/link";
import { ArrowUpRight, BookOpen, FileText } from "lucide-react";
import type { PublicNote } from "@/lib/notes";

export function NoteCard({ note }: { note: PublicNote }) {
  return <article className="note-card"><div className={`note-cover cover-${note.cover_color || "violet"}`}><div className="cover-grid" /><span className="cover-pill">{note.access_type === "free" ? "FREE NOTE" : "PREMIUM"}</span><span className="cover-emblem"><FileText size={23} /></span><span className="cover-word">{note.subject || "STUDY NOTES"}</span><span className="cover-title">{note.title}</span><span className="cover-pages">{note.page_count ? `${note.page_count} PAGES` : "TECHORBIT NOTES"}</span></div><div className="note-card-body"><div className="note-subject">{note.subject || "Study notes"} <span>·</span> {note.language || "English"}</div><h3><Link href={`/notes/${note.slug}`}>{note.title}</Link></h3><p>{note.description || "A clear, practical guide from TechOrbit."}</p><div className="note-card-bottom"><span><BookOpen size={14} /> {note.page_count ? `${note.page_count} pages` : "Digital PDF"}</span><Link href={`/notes/${note.slug}`} aria-label={`Read ${note.title}`}><ArrowUpRight size={17} /></Link></div></div></article>;
}
