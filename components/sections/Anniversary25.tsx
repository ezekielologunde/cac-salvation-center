import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import styles from "./Anniversary25.module.css";

export function Anniversary25() {
  return (
    // The hero's "25 years" button jumps here.
    <section id="anniversary-25" aria-labelledby="anniversary-25-heading" className={styles.section}>
      <Image src="/images/choir.jpg" alt="" fill sizes="100vw" style={{ objectFit: "cover", objectPosition: "60% 40%" }} />
      <div className={styles.grid}>
        <Reveal>
          <h2 id="anniversary-25-heading">25 years of God’s faithfulness</h2>
          <p className={styles.date}>July 17, 2027</p>
          <p className={styles.place}>10710 Marriottsville Rd, Randallstown, MD 21133</p>
          <Link href="/events" className={`${styles.button} press`}>See upcoming events</Link>
        </Reveal>
        <Reveal delay={120}>
          <div className={styles.poster}>
            <Image
              src="/images/25th-anniversary-poster-july-17.webp"
              alt="Poster: Celebrating 25 years of God's faithfulness, Christ Apostolic Church Salvation Center anniversary celebration, July 17, 2027, 10710 Marriottsville Rd, Randallstown, MD 21133. Time to be announced."
              width={1122}
              height={1402}
              sizes="400px"
              style={{ width: "100%", height: "auto" }}
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
