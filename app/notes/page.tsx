import type { Metadata } from "next";
import { NotesLibrary } from "@/components/notes-library";
import { listPublishedNotes } from "@/lib/notes";

export const metadata: Metadata = { title: "Notes Library" };
export const dynamic = "force-dynamic";

export default function NotesPage() {
  return <div className="page-shell"><div className="container"><div className="page-intro"><div className="eyebrow">THE NOTES LIBRARY</div><h1>Good ideas, <span className="gradient-text">within reach.</span></h1><p>Well-organized study notes to help make the complex feel a little clearer.</p></div><NotesLibrary notes={listPublishedNotes()} /></div></div>;
}
