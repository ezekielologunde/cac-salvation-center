import Image from "next/image";
import Link from "next/link";
import { specialEvents, splitByDate, type ChurchEvent } from "@/lib/events";
import styles from "./home.module.css";

const FEATURED = "church-25th-anniversary-2027";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const month = (ev: ChurchEvent) => MONTHS[+ev.startLocal.slice(4, 6) - 1];
const day = (ev: ChurchEvent) => +ev.startLocal.slice(6, 8);

/** The 25th anniversary large, then what comes next. Worked out on each refresh, so past events drop off. */
export function Events() {
  const { upcoming } = splitByDate(specialEvents);
  const featured = upcoming.find((e) => e.id === FEATURED);
  const next = upcoming.filter((e) => e !== featured).slice(0, 4);

  return (
    // The hero's "25 years" button jumps here.
    <section id="anniversary-25" className={styles.section} aria-labelledby="events">
      <div className={styles.wrap}>
        <div className={styles.head}>
          <h2 id="events">Upcoming events</h2>
          <Link href="/events" className={styles.more}>All events and calendar</Link>
        </div>
        <div className={featured && next.length ? styles.eventsGrid : undefined}>
          {featured && (
            <article className={styles.featured}>
              <div className={styles.poster}>
                <Image src="/images/25th-anniversary-poster.webp" alt="Poster for the 25th anniversary of CAC Salvation Center, July 2027" fill sizes="(max-width: 640px) 100vw, 320px" style={{ objectFit: "cover" }} />
              </div>
              <div>
                <h3>25 years of God’s faithfulness</h3>
                <p className={styles.featuredDate}>{featured.dateLabel}</p>
                <p>Join us as we give God thanks for 25 years of CAC Salvation Center. {featured.timeLabel}.</p>
                <p>{featured.locationLabel}</p>
              </div>
            </article>
          )}
          {next.length > 0 ? (
            <ul className={styles.eventList}>
              {next.map((ev) => (
                <li key={ev.id}>
                  <span className={styles.date}>{month(ev)}<strong>{day(ev)}</strong></span>
                  <div>
                    <h3>{ev.href ? <Link href={ev.href}>{ev.title}</Link> : ev.title}</h3>
                    <p>{[ev.dateLabel, ev.timeLabel].join(" · ")}</p>
                    {ev.locationLabel && <p>{ev.locationLabel}</p>}
                  </div>
                </li>
              ))}
            </ul>
          ) : !featured && <p>New events are being planned. Check back soon.</p>}
        </div>
      </div>
    </section>
  );
}
