"use client";

import type { PointerEvent } from "react";
import { useRef } from "react";
import { Braces, Cloud, Database, Sparkles } from "lucide-react";

export function OrbitScene() {
  const sceneRef = useRef<HTMLDivElement>(null);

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
