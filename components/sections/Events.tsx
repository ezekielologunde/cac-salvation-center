import Image from "next/image";
import Link from "next/link";
import { specialEvents, splitByDate } from "@/lib/events";
import styles from "./home.module.css";

const FEATURED = "church-25th-anniversary-2027";

/** The 25th anniversary large, with the next two events under it. Worked out on each refresh, so past events drop off. */
export function Events() {
  const { upcoming } = splitByDate(specialEvents);
  const featured = upcoming.find((e) => e.id === FEATURED);
  const next = upcoming.filter((e) => e !== featured).slice(0, 2);

  return (
    // The hero's "25 years" button jumps here.
    <section id="anniversary-25" className={`${styles.section} ${styles.white}`} aria-labelledby="events">
      <div className={`${styles.wrap} ${featured ? styles.split : ""}`}>
        {featured && (
          <div className={styles.poster}>
            <Image src="/images/25th-anniversary-poster-july-17.webp" alt="Poster for the 25th anniversary of CAC Salvation Center, July 17, 2027" fill sizes="(max-width: 720px) 100vw, 520px" style={{ objectFit: "cover" }} />
          </div>
        )}
        <div>
          <h2 id="events">{featured ? "25 years of God’s faithfulness" : "Upcoming events"}</h2>
          {featured && <p className={styles.lead}>{featured.dateLabel}. Join us as we give God thanks.</p>}
          {next.length > 0 && (
            <ul className={styles.next}>
              {next.map((ev) => (
                <li key={ev.id}>{ev.href ? <Link href={ev.href}>{ev.title}</Link> : <strong>{ev.title}</strong>}<span>{ev.dateLabel}</span></li>
              ))}
            </ul>
          )}
          <Link href="/events" className={styles.more}>All events</Link>
        </div>
      </div>
    </section>
  );
}
