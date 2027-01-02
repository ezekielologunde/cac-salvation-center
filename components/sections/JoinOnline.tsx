import Image from "next/image";
import Link from "next/link";
import { YouTubeFacade } from "@/components/ui/YouTubeFacade";
import { getLivestreams } from "@/lib/sermons";
import { YOUTUBE_URL } from "@/lib/socials";
import { JoinZoomLink } from "./JoinZoomLink";
import styles from "./home.module.css";

const SERVICES = [
  { day: "Sunday", name: "Sunday Worship", time: "10:30 AM ET" },
  { day: "Wednesday", name: "Bible Study", time: "7:00 PM ET" },
  { day: "Friday", name: "Wakati Itusile, in Yoruba", time: "7:00 PM ET" },
];

/** How to join a service from home. While YouTube is live, the broadcast takes the photo's place. */
export async function JoinOnline() {
  const { live } = await getLivestreams(1);

  return (
    <section id="join-online" className={`${styles.section} ${styles.red}`} aria-labelledby="join-online-title">
      <div className={`${styles.wrap} ${styles.split}`}>
        <div>
          <h2 id="join-online-title">{live ? "We are live. Join us now" : "Join the service online"}</h2>
          <p className={styles.lead}>Worship with us from wherever you are.</p>
          <ul className={styles.times}>
            {SERVICES.map((s) => (
              <li key={s.day}><strong>{s.day}</strong><span>{s.name}</span><span>{s.time}</span></li>
            ))}
          </ul>
          <div className={styles.buttons}>
            <JoinZoomLink className={styles.solid} />
            <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className={styles.outline}>Watch on YouTube</a>
          </div>
          <p className={styles.small}>Zoom meeting ID: 846 3538 8414</p>
          <Link href="/online" className={styles.more}>Watch past services</Link>
        </div>
        <div className={live ? styles.player : styles.joinPhoto}>
          {live
            ? <YouTubeFacade id={live.id} title={live.title} live />
            : <Image src="/images/join-online.webp" alt="Worship leaders singing at a Sunday service" fill sizes="(max-width: 720px) 100vw, 600px" style={{ objectFit: "cover" }} />}
        </div>
      </div>
    </section>
  );
}
