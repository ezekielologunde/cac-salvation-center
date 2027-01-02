import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { specialEvents, splitByDate, type ChurchEvent } from "@/lib/events";
import styles from "./Events.module.css";

/** "January 3–23, 2027" without the year. */
const shortDate = (ev: ChurchEvent) => ev.dateLabel.replace(/, \d{4}$/, "");

function Title({ ev }: { ev: ChurchEvent }) {
  return <h3>{ev.href ? <Link href={ev.href}>{ev.title}</Link> : ev.title}</h3>;
}

export function Events() {
  // Computed per render so ISR (revalidate=60 on the homepage) drops past
  // events and surfaces new ones automatically: single source of truth.
  const soon = splitByDate(specialEvents).upcoming.slice(0, 4);
  const next = soon.find((ev) => ev.lead) ?? soon[0];
  const rest = soon.filter((ev) => ev !== next);

  return (
    <section aria-labelledby="upcoming-events" className={styles.section}>
      <div className={styles.wrap}>
        <Reveal><h2 id="upcoming-events">Upcoming events</h2></Reveal>
        {next ? (
          <div className={styles.split}>
            <Reveal delay={80}>
              <div className={styles.next}>
                {/* Month on one line, days on the next. */}
                <span className={styles.big}>{shortDate(next).split(/ (.+)/, 2).map((part) => <span key={part}>{part} </span>)}</span>
                <Title ev={next} />
                <p>{next.summary ?? next.desc}</p>
              </div>
            </Reveal>
            <Reveal delay={140}>
              <ul className={styles.list}>
                {rest.map((ev) => (
                  <li key={ev.id}>
                    <strong>{shortDate(ev)}</strong>
                    <Title ev={ev} />
                    {ev.locationLabel && <p>{ev.locationLabel}</p>}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        ) : (
          <p className={styles.empty}>New events are being planned. Check back soon.</p>
        )}
        <Link href="/events" className={`${styles.button} press`}>See all events</Link>
      </div>
    </section>
  );
}
