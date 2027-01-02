import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import styles from "./PlanVisit.module.css";

const PLACE = encodeURIComponent("10710 Marriottsville Rd, Randallstown, MD 21133");

export function PlanVisit() {
  return (
    <section aria-labelledby="come-visit" className={styles.section}>
      <div className={styles.wrap}>
        <Reveal><h2 id="come-visit">There&rsquo;s a seat with your name on it</h2></Reveal>
        <div className={styles.map}>
          <iframe
            title="Map to CAC Salvation Center, 10710 Marriottsville Rd, Randallstown, MD"
            src={`https://maps.google.com/maps?q=${PLACE}&z=14&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <div className={styles.ways}>
          <div>
            <h3>Visit</h3>
            <p>10710 Marriottsville Rd,<br />Randallstown, MD 21133<br /><strong>Sundays, 10:30 AM</strong></p>
          </div>
          <div>
            <h3>Call</h3>
            <a href="tel:+14432726794">443-272-6794</a>
            <a href="tel:+14107018315">410-701-8315</a>
          </div>
          <div>
            <h3>Email</h3>
            <a href="mailto:info@cacsalvationcenter.org">info@cacsalvationcenter.org</a>
          </div>
        </div>
        <div className={styles.buttons}>
          <Link href="/visit" className={`${styles.main} press`}>Plan your visit</Link>
          <a href={`https://maps.google.com/?q=${PLACE}`} target="_blank" rel="noopener noreferrer" className="press">Get directions</a>
        </div>
      </div>
    </section>
  );
}
