"use client";
import type { CSSProperties } from "react";
import { ZOOM_URL } from "@/lib/serviceTimes";
import { useServiceOn } from "@/lib/useServiceOn";

/** Opens the church's Zoom room, and names the service while one is on. */
export function JoinZoomLink({ className, style }: { className?: string; style?: CSSProperties }) {
  const service = useServiceOn();
  return (
    <a href={ZOOM_URL} target="_blank" rel="noopener noreferrer" className={className} style={style}>
      {service ? `Join ${service} now` : "Join on Zoom"}
    </a>
  );
}
