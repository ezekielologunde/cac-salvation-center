import Link from "next/link";
import styles from "./home.module.css";

/** The church's theme and Watchword for the year, from the New Year flyer. */
export function Watchword() {
  return (
    <section className={styles.theme} aria-labelledby="theme">
      <div className={`${styles.wrap} ${styles.themeGrid}`}>
        <div>
          <p>Our 2027 theme</p>
          <h2 id="theme">Your Year of Divine Favor and Supernatural Elevation</h2>
          <p>Psalm 75:6–7</p>
        </div>
        <div>
          <p>Our 2027 Watchword</p>
          <blockquote>“Deal bountifully with Your servant, that I may live and keep Your word.”</blockquote>
          <p lang="yo">“Fi ọpọlọpọ ba iranṣẹ rẹ ṣe, ki emi ki o le wa laaye, ki emi ki o le ma pa ọrọ rẹ mọ.”</p>
          <p>Psalm 119:17 · NKJV</p>
          <p className={styles.themeLinks}>
            <Link href="/devotional">Daily devotional</Link>
            <Link href="/bible-plan">Bible reading plan</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
