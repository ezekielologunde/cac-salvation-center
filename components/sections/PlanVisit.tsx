import Link from "next/link";
import { GlobalChurches } from "./GlobalChurches";
import styles from "./home.module.css";

/** How to find us, with our sister churches under it. */
export function PlanVisit() {
  return (
    <section className={`${styles.section} ${styles.sand}`} aria-labelledby="visit">
      <div className={styles.wrap}>
        <div className={styles.visit}>
          <div>
            <h2 id="visit">There’s a seat with your name on it</h2>
            <p>Join us in person this Sunday, minutes from Baltimore. Come as you are.</p>
            <address>
              <span>10710 Marriottsville Rd, Randallstown, MD 21133</span>
              <span><a href="tel:+14432726794">+1 443-272-6794</a> or <a href="tel:+14107018315">+1 410-701-8315</a></span>
              <a href="mailto:info@cacsalvationcenter.org">info@cacsalvationcenter.org</a>
            </address>
            <Link href="/visit" className={styles.dark}>Plan your visit</Link>
          </div>
          <iframe
            title="Map to CAC Salvation Center, 10710 Marriottsville Rd, Randallstown MD"
            src="https://maps.google.com/maps?q=10710%20Marriottsville%20Rd%20Randallstown%20MD%2021133&z=13&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <GlobalChurches />
      </div>
    </section>
  );
}
