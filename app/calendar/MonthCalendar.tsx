"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { lastDay, onDay } from "./days";
import { AddTo } from "./AddTo";
import type { ChurchEvent } from "@/lib/events";
import s from "./calendar.module.css";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const name = (y: number, m: number, d: number, o: Intl.DateTimeFormatOptions) => new Date(Date.UTC(y, m, d)).toLocaleDateString("en-US", { ...o, timeZone: "UTC" });

/** A month the visitor can page through; choosing a day lists what is on. `today` is the date at the church, "2027-01-02". */
export function MonthCalendar({ today, events }: { today: string; events: ChurchEvent[] }) {
  const [ty, tm, td] = today.split("-").map(Number);
  const [step, setStep] = useState(0);
  const [day, setDay] = useState(td);
  const first = new Date(Date.UTC(ty, tm - 1 + step, 1)), y = first.getUTCFullYear(), m = first.getUTCMonth();
  const go = (by: number) => { setStep(step + by); setDay(step + by === 0 ? td : 1); };

  return (
    <>
      <div className={s.top}>
        <h1 aria-live="polite">{name(y, m, 1, { month: "long" })} <small>{y}</small></h1>
        <div className={s.nav}>
          <button type="button" onClick={() => go(-1)} disabled={step === 0} aria-label="Previous month"><ChevronLeft size={28} aria-hidden /></button>
          <button type="button" onClick={() => go(1)} disabled={step === 11} aria-label="Next month"><ChevronRight size={28} aria-hidden /></button>
        </div>
      </div>
      <div className={s.split}>
        <div>
          <div className={s.grid}>
            {WEEKDAYS.map((w) => <span key={w}>{w}</span>)}
            {Array.from({ length: lastDay(y, m) }, (_, i) => i + 1).map((d) => {
              const kinds = new Set(onDay(events, y, m, d).map((x) => x.kind));
              const now = step === 0 && d === td;
              return (
                <button key={d} type="button" onClick={() => setDay(d)} aria-pressed={d === day} aria-current={now ? "date" : undefined}
                  aria-label={`${name(y, m, d, { weekday: "long", month: "long", day: "numeric" })}${kinds.has("special") ? ", special event" : ""}`}
                  style={d === 1 ? { gridColumnStart: first.getUTCDay() + 1 } : undefined}
                  className={[kinds.has("special") && s.busy, now && s.now, d === day && s.on].filter(Boolean).join(" ")}>
                  <b>{d}</b>
                  <span className={s.dots}>{kinds.has("weekly") && <i className={s.weekly} />}{kinds.has("monthly") && <i className={s.monthly} />}</span>
                </button>
              );
            })}
          </div>
          <p className={s.key}><span><i className={s.special} />Special event</span><span><i className={s.weekly} />Weekly service</span><span><i className={s.monthly} />Monthly service</span></p>
        </div>
        <div className={s.panel} aria-live="polite">
          <h2>{name(y, m, day, { weekday: "long" })}, {name(y, m, day, { month: "long", day: "numeric" })}</h2>
          <ul>{onDay(events, y, m, day).map((x) => (
            <li key={x.ev?.id ?? x.title}>
              <h3>{x.ev?.href ? <Link href={x.ev.href} style={{ color: "inherit" }}>{x.title}</Link> : x.title}</h3>
              <p><strong>{x.time}</strong></p>
              <p>{x.text}</p>
              {x.ev && <AddTo ev={x.ev} className={s.add} />}
            </li>
          ))}</ul>
        </div>
      </div>
    </>
  );
}
