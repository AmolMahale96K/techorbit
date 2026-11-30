"use client";

import type { PointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Braces, Cloud, Database, Sparkles } from "lucide-react";

const OrbitDepth = dynamic(() => import("@/components/orbit-depth"), {
  ssr: false,
  loading: () => null,
});

export function OrbitScene() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [loadDepth, setLoadDepth] = useState(false);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !("IntersectionObserver" in window)) {
      setLoadDepth(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setLoadDepth(true);
        observer.disconnect();
      }
    }, { rootMargin: "120px" });
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  function moveScene(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || !sceneRef.current) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    sceneRef.current.style.setProperty("--scene-rotate-x", `${(0.5 - y) * 9}deg`);
    sceneRef.current.style.setProperty("--scene-rotate-y", `${(x - 0.5) * 12}deg`);
    sceneRef.current.style.setProperty("--scene-pointer-x", `${x * 100}%`);
    sceneRef.current.style.setProperty("--scene-pointer-y", `${y * 100}%`);
  }

  function resetScene() {
    sceneRef.current?.style.setProperty("--scene-rotate-x", "0deg");
    sceneRef.current?.style.setProperty("--scene-rotate-y", "0deg");
    sceneRef.current?.style.setProperty("--scene-pointer-x", "50%");
    sceneRef.current?.style.setProperty("--scene-pointer-y", "50%");
  }

  return (
    <div
      className="hero-art"
      ref={sceneRef}
      onPointerMove={moveScene}
      onPointerLeave={resetScene}
      aria-label="Interactive TechOrbit learning universe"
    >
      <div className="scene-cursor-glow" />
      {loadDepth && <div className="hero-3d-accent"><OrbitDepth /></div>}
      <div className="orbit orbit-outer" />
      <div className="orbit orbit-inner" />
      <div className="hero-center">
        <div className="center-spark"><Sparkles size={25} /></div>
        <div className="center-mark">T<span>O</span></div>
        <div className="center-caption">LEARN · BUILD · GROW</div>
      </div>
      <div className="float-card float-card-code">
        <span className="float-icon violet"><Braces size={18} /></span>
        <span><b>Think in code</b><small>One concept at a time</small></span>
      </div>
      <div className="float-card float-card-data">
        <span className="float-icon cyan"><Database size={18} /></span>
        <span><b>Make it practical</b><small>Learn by doing</small></span>
      </div>
      <div className="float-chip chip-cloud"><Cloud size={16} /> cloud</div>
      <div className="float-chip chip-sql">SQL</div>
      <div className="art-dot art-dot-one" />
      <div className="art-dot art-dot-two" />
      <div className="art-dot art-dot-three" />
    </div>
  );
}
