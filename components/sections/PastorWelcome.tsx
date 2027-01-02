import Image from "next/image";
import Link from "next/link";
import styles from "./home.module.css";

export function PastorWelcome() {
  return (
    <section className={`${styles.section} ${styles.sand}`} aria-labelledby="pastor-welcome">
      <div className={`${styles.wrap} ${styles.pastor}`}>
        <div className={styles.pastorPhoto}>
          <Image src="/images/pastor-couple.jpg" alt="Pastor Dr. H.O. Ilufoye and Evang. Mrs Victoria Ilufoye" fill sizes="(max-width: 800px) 100vw, 520px" style={{ objectFit: "cover", objectPosition: "center 28%" }} />
        </div>
        <div>
          <h2 id="pastor-welcome">Welcome home</h2>
          <blockquote>“We are given the mandate to preach the whole Gospel in a clear and undiluted manner.”</blockquote>
          <p><strong>Pastor Dr. H.O. Ilufoye</strong><br />Baltimore DCC Superintendent, with Evang. Mrs Victoria Ilufoye, First Lady</p>
          <Link href="/about" className={styles.dark}>Read our story</Link>
        </div>
      </div>
    </section>
  );
}
