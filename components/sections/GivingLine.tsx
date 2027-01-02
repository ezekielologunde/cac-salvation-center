import Link from "next/link";
import styles from "./home.module.css";

export function GivingLine() {
  return (
    <section className={styles.giving} aria-labelledby="giving">
      <div className={`${styles.wrap} ${styles.givingRow}`}>
        <div>
          <h2 id="giving">Support the work</h2>
          <p>Tithes, missions and the building project, by Zelle or Tithe.ly.</p>
        </div>
        <Link href="/giving" className={styles.light}>Ways to give</Link>
      </div>
    </section>
  );
}
