"use client";
import { useState } from "react";

export function CopyNumber({ number, className }: { number: string; className: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(number.replace(/\D/g, "")); setDone(true); setTimeout(() => setDone(false), 2500); } catch { /* the number is on screen to type */ }
  };
  return <button type="button" onClick={copy} className={className} aria-live="polite">{done ? "Copied" : "Copy number"}</button>;
}
