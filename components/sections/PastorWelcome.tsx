import Image from "next/image";
import Link from "next/link";
import styles from "./home.module.css";

/** Pastor's welcome, with the two things a visitor can do next. */
export function PastorWelcome() {
  return (
    <section className={styles.section} aria-labelledby="pastor-welcome">
      <div className={`${styles.wrap} ${styles.split}`}>
        <div className={styles.pastorPhoto}>
          <Image src="/images/pastor-couple.jpg" alt="Pastor Dr. H.O. Ilufoye and Evang. Mrs Victoria Ilufoye" fill sizes="(max-width: 720px) 100vw, 600px" style={{ objectFit: "cover", objectPosition: "center 28%" }} />
        </div>
        <div>
          <h2 id="pastor-welcome">There’s a seat with your name on it</h2>
          <p className={styles.lead}>Come as you are. We would love to welcome you.</p>
          <p className={styles.signed}>Pastor Dr. H.O. Ilufoye and Evang. Mrs Victoria Ilufoye</p>
          <div className={styles.buttons}>
            <Link href="/visit" className={styles.solid}>Plan a visit</Link>
            <Link href="/giving" className={styles.outline}>Give</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
