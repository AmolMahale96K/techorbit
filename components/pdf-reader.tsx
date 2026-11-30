"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  FileText,
  LockKeyhole,
  Minus,
  Plus,
  RotateCw,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist";

type Access = { entitled: boolean; viewerName: string; isSignedIn: boolean };

export function PdfReader({ noteId, noteTitle, noteAccess }: { noteId: string; noteTitle: string; noteAccess: string }) {
  const [access, setAccess] = useState<Access | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [pdfDocument, setPdfDocument] = useState<PDFDocumentProxy | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pageRendering, setPageRendering] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [stageWidth, setStageWidth] = useState(0);
  const [fitWidth, setFitWidth] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const readerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/notes/${noteId}/access`, { cache: "no-store" }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Couldn't check note access.");
      return data as Access;
    }).then((data) => { if (active) setAccess(data); }).catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Couldn't load the reader."); });
    return () => { active = false; };
  }, [noteId, retry]);

  useEffect(() => {
    if (!access?.entitled) return;

    let active = true;
    let loadingTask: PDFDocumentLoadingTask | null = null;
    const controller = new AbortController();
    setPdfLoading(true);
    setPdfDocument(null);
    setPageNumber(1);
    setError("");

    async function loadPdf() {
      const response = await fetch(`/api/notes/${encodeURIComponent(noteId)}/file`, {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok) {
        const payload: unknown = await response.json();
        const message = typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
          ? payload.error
          : "The PDF could not be loaded.";
        throw new Error(message);
      }

      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
      loadingTask = pdfjs.getDocument({ data: new Uint8Array(await response.arrayBuffer()) });
      const document = await loadingTask.promise;
      if (active) {
        setPdfDocument(document);
        setTotalPages(document.numPages);
      }
    }

    void loadPdf()
      .catch((reason: unknown) => {
        if (active && !controller.signal.aborted) {
          setError(reason instanceof Error ? reason.message : "The PDF could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setPdfLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
      if (loadingTask) void loadingTask.destroy();
    };
  }, [access?.entitled, noteId, retry]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(() => setStageWidth(stage.clientWidth));
    observer.observe(stage);
    setStageWidth(stage.clientWidth);
    return () => observer.disconnect();
  }, [access?.entitled]);

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(document.fullscreenElement === readerRef.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!pdfDocument || !canvas || stageWidth < 1) return;
    const activeDocument = pdfDocument;
    const activeCanvas = canvas;

    let active = true;
    let renderTask: RenderTask | null = null;
    setPageRendering(true);

    async function renderPage() {
      try {
        const page = await activeDocument.getPage(pageNumber);
        if (!active) return;

        const pageSize = page.getViewport({ scale: 1 });
        const availableWidth = Math.max(240, stageWidth - 48);
        const scale = fitWidth
          ? Math.max(0.35, Math.min(1.8, availableWidth / pageSize.width))
          : zoom;
        const viewport = page.getViewport({ scale });
        const outputScale = Math.min(window.devicePixelRatio || 1, 2);

        activeCanvas.width = Math.ceil(viewport.width * outputScale);
        activeCanvas.height = Math.ceil(viewport.height * outputScale);
        activeCanvas.style.width = `${Math.ceil(viewport.width)}px`;
        activeCanvas.style.height = `${Math.ceil(viewport.height)}px`;
        renderTask = page.render({
          canvas: activeCanvas,
          viewport,
          transform: outputScale === 1 ? undefined : [outputScale, 0, 0, outputScale, 0, 0],
        });
        await renderTask.promise;
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "This PDF page could not be rendered.");
      } finally {
        if (active) setPageRendering(false);
      }
    }

    void renderPage();
    return () => {
      active = false;
      renderTask?.cancel();
    };
  }, [fitWidth, pageNumber, pdfDocument, stageWidth, zoom]);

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

  return (
    <div className="pdf-reader" ref={readerRef}>
      <div className="pdf-reader-toolbar">
        <span className="reader-file" title={noteTitle}>
          <FileText size={17} />
          <span>{noteTitle}</span>
        </span>
        <span className="reader-watermark-hint"><ShieldCheck size={15} /> Private reading session</span>
        <div className="reader-controls reader-page-controls" aria-label="PDF page navigation">
          <button className="reader-control" type="button" aria-label="Previous page" disabled={pageNumber <= 1 || !pdfDocument} onClick={() => setPageNumber((current) => Math.max(1, current - 1))}>
            <ChevronLeft size={17} />
          </button>
          <span className="reader-page-count" aria-live="polite">Page <b>{pageNumber}</b> of {totalPages || "—"}</span>
          <button className="reader-control" type="button" aria-label="Next page" disabled={pageNumber >= totalPages || !pdfDocument} onClick={() => setPageNumber((current) => Math.min(totalPages, current + 1))}>
            <ChevronRight size={17} />
          </button>
        </div>
        <div className="reader-controls reader-view-controls" aria-label="PDF viewing controls">
          <button className="reader-control" type="button" aria-label="Zoom out" disabled={fitWidth || zoom <= 0.6} onClick={() => { setFitWidth(false); setZoom((current) => Math.max(0.6, Math.round((current - 0.1) * 10) / 10)); }}>
            <Minus size={16} />
          </button>
          <span className="reader-zoom-level">{fitWidth ? "Fit" : `${Math.round(zoom * 100)}%`}</span>
          <button className="reader-control" type="button" aria-label="Zoom in" disabled={fitWidth || zoom >= 1.8} onClick={() => { setFitWidth(false); setZoom((current) => Math.min(1.8, Math.round((current + 0.1) * 10) / 10)); }}>
            <Plus size={16} />
          </button>
          <button className={`reader-control reader-fit-control${fitWidth ? " is-active" : ""}`} type="button" aria-label="Fit to width" aria-pressed={fitWidth} onClick={() => setFitWidth(true)}>
            <ScanLine size={16} /><span>Fit width</span>
          </button>
          <button className="reader-control reader-fullscreen-control" type="button" aria-label={isFullscreen ? "Exit full screen" : "Enter full screen"} onClick={toggleFullscreen}>
            <Expand size={16} /><span>{isFullscreen ? "Exit" : "Full screen"}</span>
          </button>
        </div>
      </div>
      <div className="pdf-page-stage" ref={stageRef} aria-busy={pdfLoading || pageRendering}>
        {pdfDocument ? (
          <div className="pdf-page-sheet">
            <canvas ref={canvasRef} className="pdf-canvas" role="img" aria-label={`${noteTitle}, page ${pageNumber} of ${totalPages}`} />
            <span className="reader-watermark" aria-hidden="true">{access.viewerName} · TechOrbit</span>
          </div>
        ) : (
          <div className="pdf-page-placeholder" role="status">
            <span className="pdf-page-placeholder-icon"><FileText size={22} /></span>
            <span className="spinner" />
            <span>{pdfLoading ? "Preparing your first page…" : "Preparing the reading canvas…"}</span>
          </div>
        )}
        {pageRendering && <span className="pdf-rendering-status" role="status">Rendering page {pageNumber}…</span>}
      </div>
      <div className="pdf-reader-foot">
        <span><LockKeyhole size={13} /> Access verified for this session</span>
        <span>{pdfDocument ? `Page ${pageNumber} of ${totalPages}` : "Private reading canvas"}</span>
      </div>
    </div>
  );
}
