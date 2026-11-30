import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FileText } from "lucide-react";
import { NoteCard } from "@/components/note-card";
import { ContentPage } from "@/components/content-page";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/security";
import type { PublicNote } from "@/lib/notes";

export const metadata: Metadata = { title: "My Library" };
export const dynamic = "force-dynamic";

export default async function MyLibraryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Fmy-library");
  const notes = getDb().prepare(`SELECT n.id, n.slug, n.title, n.description, n.subject, n.topic,
      n.language, n.author, n.page_count, n.price_cents, n.access_type, n.status,
      n.cover_color, n.created_at
    FROM notes n
    LEFT JOIN entitlements e ON e.note_id = n.id AND e.user_id = ?
    WHERE n.status = 'published' AND (n.access_type = 'free' OR e.id IS NOT NULL)
    ORDER BY n.created_at DESC`).all(user.id) as PublicNote[];

  return <ContentPage eyebrow="YOUR LIBRARY" title="Notes you can access." intro="Free notes and notes with access granted to your account.">
    {notes.length ? <div className="note-grid">{notes.map((note) => <NoteCard key={note.id} note={note} />)}</div> : <div className="library-empty"><span className="empty-icon"><FileText size={22} /></span><h2>Your library is ready.</h2><p>Browse free notes, or open a premium note after access has been granted.</p></div>}
  </ContentPage>;
}
