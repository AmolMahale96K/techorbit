"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { NoteCard } from "@/components/note-card";
import type { PublicNote } from "@/lib/notes";

export function NotesLibrary({ notes }: { notes: PublicNote[] }) {
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All subjects");
  const [topic, setTopic] = useState("All topics");
  const [access, setAccess] = useState("All notes");
  const subjects = useMemo(() => ["All subjects", ...new Set(notes.map((note) => note.subject).filter(Boolean))], [notes]);
  const topics = useMemo(() => ["All topics", ...new Set(notes.map((note) => note.topic).filter(Boolean))], [notes]);
  const filtered = notes.filter((note) => {
    const query = search.trim().toLowerCase();
    const matchesText = !query || `${note.title} ${note.description} ${note.subject} ${note.topic}`.toLowerCase().includes(query);
    return matchesText && (subject === "All subjects" || note.subject === subject) && (topic === "All topics" || note.topic === topic) && (access === "All notes" || note.access_type === access.toLowerCase());
  });
  return <>
    <div className="library-toolbar"><label className="search-field"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search notes, topics, subjects…" aria-label="Search notes" />{search && <button aria-label="Clear search" onClick={() => setSearch("")}><X size={15} /></button>}</label><div className="filter-field"><SlidersHorizontal size={16} /><select aria-label="Filter by subject" value={subject} onChange={(event) => setSubject(event.target.value)}>{subjects.map((value) => <option key={value}>{value}</option>)}</select></div><div className="filter-field"><select aria-label="Filter by topic" value={topic} onChange={(event) => setTopic(event.target.value)}>{topics.map((value) => <option key={value}>{value}</option>)}</select></div><div className="filter-field"><select aria-label="Filter by access" value={access} onChange={(event) => setAccess(event.target.value)}><option>All notes</option><option>Free</option><option>Paid</option></select></div></div>
    {filtered.length ? <><div className="library-result-count">{filtered.length} {filtered.length === 1 ? "note" : "notes"} to explore</div><div className="note-grid">{filtered.map((note) => <NoteCard key={note.id} note={note} />)}</div></> : <div className="library-empty"><span className="empty-icon"><Search size={22} /></span><h2>{notes.length ? "No notes match just yet." : "A fresh page is coming."}</h2><p>{notes.length ? "Try a different search or clear some filters." : "Our team is getting the first TechOrbit study guides ready. Check back soon."}</p>{(search || subject !== "All subjects" || topic !== "All topics" || access !== "All notes") && <button className="button button-outline" onClick={() => { setSearch(""); setSubject("All subjects"); setTopic("All topics"); setAccess("All notes"); }}>Clear filters</button>}</div>}
  </>;
}
