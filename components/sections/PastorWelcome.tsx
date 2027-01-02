import Image from "next/image";
import Link from "next/link";
import styles from "./home.module.css";

/** Pastor's welcome, what a visitor can do next, and how to reach the church. */
export function PastorWelcome() {
  return (
    <section className={`${styles.section} ${styles.gold}`} aria-labelledby="pastor-welcome">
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
      <dl className={`${styles.wrap} ${styles.contact}`}>
        <div><dt>Address</dt><dd><a href="https://maps.google.com/?q=10710+Marriottsville+Rd+Randallstown+MD" target="_blank" rel="noopener noreferrer">10710 Marriottsville Rd, Randallstown, MD 21133</a></dd></div>
        <div><dt>Call or WhatsApp</dt><dd><a href="tel:+14432726794">(443) 272-6794</a><a href="https://wa.me/14432726794" target="_blank" rel="noopener noreferrer">Open WhatsApp</a></dd></div>
        <div><dt>Email</dt><dd><a href="mailto:info@cacsalvationcenter.org">info@cacsalvationcenter.org</a></dd></div>
        <div><dt>Prayer line, daily at 5:00 AM ET</dt><dd><a href="tel:+18572166700">(857) 216-6700</a><span>Access code 531312</span></dd></div>
      </dl>
    </section>
  );
}
