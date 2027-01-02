import { comingSunday } from "@/lib/serviceTimes";
import { WatchLiveLink } from "./WatchLiveLink";
import styles from "./home.module.css";

const DIRECTIONS = "https://www.google.com/maps/dir/?api=1&destination=10710%20Marriottsville%20Rd%2C%20Randallstown%2C%20MD%2021133";

const week = [
  { when: "Wednesday, 7:00\u00a0PM\u00a0ET", name: "Bible Study", where: "On Zoom" },
  { when: "Friday, 7:00\u00a0PM\u00a0ET", name: "Wakati Itusile", where: "Yoruba service on Zoom" },
  { when: "Every day, 5:00\u00a0AM\u00a0ET", name: "Morning prayer line", where: "(857) 216-6700, code\u00a0531312", href: "tel:+18572166700" },
];

/** When and where, straight under the hero. */
export function ThisSunday() {
  return (
    <section className={styles.sunday} aria-labelledby="this-sunday">
      <div className={styles.wrap}>
        <div className={styles.sundayMain}>
          <div>
            <h2 id="this-sunday">This Sunday, {comingSunday(new Date())}</h2>
            <p>Sunday School at 9:25 AM, worship at 10:30 AM ET. Join us at 10710 Marriottsville Rd, Randallstown, MD, or online.</p>
          </div>
          <div className={styles.buttons}>
            <WatchLiveLink className={styles.light} />
            <a href={DIRECTIONS} target="_blank" rel="noopener noreferrer" className={styles.outline}>Get directions</a>
          </div>
        </div>
        <ul className={styles.week}>
          {week.map((s) => (
            <li key={s.name}>
              <span>{s.when}</span>
              <strong>{s.name}</strong>
              {s.href ? <a href={s.href}>{s.where}</a> : <span>{s.where}</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
