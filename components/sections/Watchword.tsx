import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { Phone } from "lucide-react";
import styles from "./Watchword.module.css";

/** The church's theme for the year, its Watchword, and the morning prayer line, each in its own band. */
export function Watchword() {
  return (
    <>
      <section className={`${styles.band} ${styles.theme}`} aria-labelledby="year-theme">
        <Reveal>
          <span className={styles.label}>Our 2027 theme</span>
          <h2 id="year-theme">My Year of Divine Favor and Supernatural Elevation</h2>
          <p className={styles.ref}>Psalm 75:6–7</p>
        </Reveal>
      </section>

      <section className={`${styles.band} ${styles.watchword}`} aria-label="Our 2027 Watchword">
        <Reveal>
          <span className={styles.label}>Our 2027 Watchword</span>
          <p className={styles.verse}>“Deal bountifully with Your servant, that I may live and keep Your word.”</p>
          <p lang="yo" className={`${styles.verse} ${styles.yoruba}`}>“Fi ọpọlọpọ ba iranṣẹ rẹ ṣe, ki emi ki o le wa laaye, ki emi ki o le ma pa ọrọ rẹ mọ.”</p>
          <p className={styles.ref}>Psalm 119:17 · NKJV<br /><span lang="yo">Orin Dafidi, Orí 119, ẹsẹ 17</span></p>
          <Link href="/devotional" className={`${styles.pill} press`}>Read the daily devotional</Link>
        </Reveal>
      </section>

      <section className={`${styles.band} ${styles.prayer}`} aria-labelledby="prayer-line">
        <Reveal className={styles.row}>
          <div>
            <span className={styles.label}>Prayer line</span>
            <h2 id="prayer-line">Start every day in prayer</h2>
            <p>Daily at <strong>5:00 AM ET</strong>. Come as you are.</p>
          </div>
          <div>
            <a href="tel:+18572166700" className={styles.number}>(857) 216-6700</a>
            <p>Access code: <strong>531312</strong></p>
            <a href="tel:+18572166700" className={`${styles.pill} press`}><Phone size={17} aria-hidden /> Dial in now</a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
