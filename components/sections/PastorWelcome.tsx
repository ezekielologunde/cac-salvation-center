import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import styles from "./PastorWelcome.module.css";

export function PastorWelcome() {
  return (
    <section aria-labelledby="pastor-word" className={styles.section}>
      <div className={styles.grid}>
        <Reveal>
          <h2 id="pastor-word">A word from our Pastor</h2>
          <p className={styles.quote}>“We are given the mandate to preach the whole Gospel in a clear and undiluted manner.”</p>
          <p className={styles.names}>
            <strong>Pastor Dr. H.O. Ilufoye</strong>
            &amp; Evang. Mrs Victoria Ilufoye
            <span>Baltimore DCC Superintendent and First Lady</span>
          </p>
          <Link href="/about" className={`${styles.button} press`}>Read our story</Link>
        </Reveal>
        <Reveal delay={120} className={styles.photoCell}>
          <div className={styles.photo}>
            <Image src="/images/pastor-couple.jpg" alt="Pastor Dr. H.O. Ilufoye and Evang. Mrs Victoria Ilufoye" fill sizes="(max-width: 800px) 100vw, 560px" style={{ objectFit: "cover", objectPosition: "40% 40%" }} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
