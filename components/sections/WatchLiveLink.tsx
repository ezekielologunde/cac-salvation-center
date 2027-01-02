"use client";
import Link from "next/link";
import { ZOOM_URL } from "@/lib/serviceTimes";
import { useServiceOn } from "@/lib/useServiceOn";

/** Opens the Zoom room while a service is on, and the Watch page the rest of the week. */
export function WatchLiveLink({ className }: { className: string }) {
  const service = useServiceOn();
  return service
    ? <a href={ZOOM_URL} target="_blank" rel="noopener noreferrer" className={className}>Join {service} live</a>
    : <Link href="/online" className={className}>Watch online</Link>;
}
