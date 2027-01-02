import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import styles from "./WhatToExpect.module.css";

export function WhatToExpect() {
  return (
    <section aria-labelledby="weekly-services" className={styles.section}>
      <div className={styles.wrap}>
        <Reveal><h2 id="weekly-services">Weekly services</h2></Reveal>
        <Reveal delay={80}>
          <div className={styles.sunday}>
            <div className={styles.photo}>
              <Image src="/images/worship.jpg" alt="Worship leaders singing at a Sunday service, with the band behind them" fill sizes="(max-width: 800px) 100vw, 700px" style={{ objectFit: "cover", objectPosition: "50% 40%" }} />
            </div>
            <div className={styles.text}>
              <h3>Sunday Worship</h3>
              <p><strong>Sundays, 10:30 AM ET</strong>Worship and Bible teaching, at church and online</p>
              <Link href="/visit" className={`${styles.button} press`}>Plan a visit</Link>
            </div>
          </div>
        </Reveal>
        <Reveal delay={140}>
          <div className={styles.online}>
            <div>
              <h3>Bible Study</h3>
              <strong>Wednesdays, 7:00 PM ET</strong>
              <p>Learn the Word together, online</p>
            </div>
            <div>
              <h3>Wakati Itusile</h3>
              <strong>Fridays, 7:00 PM ET</strong>
              <p>A worship service in Yoruba, online</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
