import Link from "next/link";
import { comingSunday } from "@/lib/serviceTimes";
import { WatchLiveLink } from "./WatchLiveLink";
import styles from "./home.module.css";

const DIRECTIONS = "https://www.google.com/maps/dir/?api=1&destination=10710%20Marriottsville%20Rd%2C%20Randallstown%2C%20MD%2021133";

/** When and where, straight under the hero. */
export function ThisSunday() {
  return (
    <section className={styles.sunday} aria-labelledby="this-sunday">
      <div className={styles.wrap}>
        <div className={styles.sundayMain}>
          <div>
            <h2 id="this-sunday">This Sunday, {comingSunday(new Date())}</h2>
            <p>Worship at 10:30 AM ET<br />10710 Marriottsville Rd, Randallstown, MD 21133<br /><Link href="/online#schedule">All weekly services</Link></p>
          </div>
          <div className={styles.buttons}>
            <WatchLiveLink className={styles.solid} />
            <a href={DIRECTIONS} target="_blank" rel="noopener noreferrer" className={styles.outline}>Get directions</a>
          </div>
        </div>
      </div>
    </section>
  );
}
