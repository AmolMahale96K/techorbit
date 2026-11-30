"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Expand, FileText, LockKeyhole, RotateCw, ShieldCheck } from "lucide-react";

type Access = { entitled: boolean; viewerName: string; isSignedIn: boolean };

export function PdfReader({ noteId, noteTitle, noteAccess }: { noteId: string; noteTitle: string; noteAccess: string }) {
  const [access, setAccess] = useState<Access | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const readerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/notes/${noteId}/access`, { cache: "no-store" }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Couldn't check note access.");
      return data as Access;
    }).then((data) => { if (active) setAccess(data); }).catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Couldn't load the reader."); });
    return () => { active = false; };
  }, [noteId, retry]);

  async function toggleFullscreen() {
    if (!readerRef.current) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await readerRef.current.requestFullscreen();
    } catch { setError("Full-screen reading isn't available in this browser."); }
  }

  if (error) return <div className="reader-state"><span className="empty-icon"><FileText size={22} /></span><h3>We couldn’t open this PDF.</h3><p>{error}</p><button className="button button-outline" onClick={() => { setError(""); setAccess(null); setRetry((count) => count + 1); }}><RotateCw size={15} /> Try again</button></div>;
  if (!access) return <div className="reader-loading"><span className="spinner" /><span>Preparing your reading space…</span></div>;
  if (!access.entitled) return <div className="reader-locked"><span className="lock-emblem"><LockKeyhole size={21} /></span><div><h3>{noteAccess === "paid" ? "This note is part of the premium library." : "Sign in to continue reading."}</h3><p>{noteAccess === "paid" ? "An active entitlement is required to open this private PDF. Contact TechOrbit if you’ve already purchased it." : "Your free study guide is ready. Sign in to read and keep your learning together."}</p><Link className="button button-primary" href={access.isSignedIn ? "mailto:hello@techorbit.in?subject=TechOrbit%20note%20access" : `/login?next=${encodeURIComponent(`/notes`)}`}>{access.isSignedIn ? "Ask about access" : "Sign in to read"} <ArrowUpRight size={16} /></Link></div></div>;

  return <div className="pdf-reader" ref={readerRef}><div className="pdf-reader-toolbar"><span className="reader-file"><FileText size={16} /><span>{noteTitle}</span></span><span className="reader-watermark-hint"><ShieldCheck size={15} /> Private reading session</span><button className="reader-expand" onClick={toggleFullscreen}><Expand size={15} /> Full screen</button></div><div className="pdf-frame-wrap"><iframe className="pdf-frame" title={`PDF reader: ${noteTitle}`} src={`/api/notes/${noteId}/file#navpanes=0&view=FitH`} /><span className="reader-watermark" aria-hidden="true">{access.viewerName} · TechOrbit</span></div><div className="pdf-reader-foot"><span><LockKeyhole size={13} /> Access verified for this session</span><span>Browser PDF controls depend on your device</span></div></div>;
}
