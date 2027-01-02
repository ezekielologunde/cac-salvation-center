"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, RotateCw } from "lucide-react";
import type { createScene, View } from "./scene";
import s from "./building.module.css";

const VIEWS: [View, string][] = [["outside", "Outside"], ["above", "Lift the roof"], ["sanctuary", "Sanctuary"], ["hall", "Banquet hall"]];

/** The 3D church. three.js is fetched only once someone opens it. */
export function Explore3D() {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof createScene> | null>(null);
  const [state, setState] = useState<"closed" | "loading" | "open" | "failed">("closed");
  const [view, setView] = useState<View>("outside");
  const wanted = state === "loading" || state === "open";

  // The homepage links straight to the opened view.
  useEffect(() => {
    if (window.location.hash !== "#explore-3d") return;
    const t = setTimeout(() => setState("loading"), 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!wanted) return;
    let gone = false;
    import("./scene").then(({ createScene }) => {
      if (gone || !host.current) return;
      scene.current = createScene(host.current, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      setState("open");
    }).catch((e) => { console.error("[building] 3D view failed:", e); if (!gone) setState("failed"); });
    return () => { gone = true; scene.current?.dispose(); scene.current = null; };
  }, [wanted]);

  return (
    <div id="explore-3d" className={s.explore}>
      <div className={s.stage}>
        {state !== "open" && <Image src="/images/building-3d.webp" alt="3D model of the new church" fill sizes="(max-width: 1180px) 100vw, 1180px" />}
        <div ref={host} className={s.canvas} role="img" aria-label="3D model of the new church. Use the buttons below to change the view." />
        {state !== "open" && (
          <div className={s.start}>
            {state === "failed"
              ? <p role="alert">The 3D view can&rsquo;t open on this device. The video and floor plan are below.</p>
              : <button type="button" className="press" onClick={() => setState("loading")} disabled={state === "loading"}>{state === "loading" ? "Opening…" : "Explore it in 3D"}</button>}
          </div>
        )}
        {state === "open" && (
          <div className={s.nudge}>
            <button type="button" aria-label="Turn left" onClick={() => scene.current?.nudge(-0.5, 1)}><RotateCw size={22} aria-hidden /></button>
            <button type="button" aria-label="Turn right" onClick={() => scene.current?.nudge(0.5, 1)}><RotateCcw size={22} aria-hidden /></button>
            <button type="button" aria-label="Closer" onClick={() => scene.current?.nudge(0, 0.75)}><Plus size={22} aria-hidden /></button>
            <button type="button" aria-label="Further away" onClick={() => scene.current?.nudge(0, 1.33)}><Minus size={22} aria-hidden /></button>
          </div>
        )}
      </div>
      {state === "open" && (
        <div className={s.views}>{VIEWS.map(([v, label]) => <button key={v} type="button" aria-pressed={v === view} onClick={() => { setView(v); scene.current?.show(v); }}>{label}</button>)}</div>
      )}
      <p>{state === "open" ? "Drag to turn it. " : ""}Made from the architect&rsquo;s drawing and floor plan. Heights and colors are approximate.</p>
    </div>
  );
}
