import Link from "next/link";
import { Photo } from "@/components/blog/Photo";
import styles from "./home.module.css";

const CLOUD = "https://res.cloudinary.com/dkmn2rtbc/image/upload/";

/** Baltimore only, chosen by hand: the gallery also holds photos of other churches (see SCENES in lib/blogMagazine.ts). */
const photos = [
  { src: `${CLOUD}iqtoiezuea5vcjwzubdz`, focus: "70% 40%", alt: "Members singing and dancing during worship" },
  { src: "/images/choir.jpg", focus: "60% 40%", alt: "The choir singing in red and white robes" },
  { src: `${CLOUD}aedmslsnhgogpep7t2vc`, focus: "65% 40%", alt: "A woman with her arms raised in worship" },
  { src: `${CLOUD}arcre6clcs9zmqg2rnaa`, focus: "60% 50%", alt: "A full church standing together during the service" },
  { src: `${CLOUD}ca29jtpyjyizzko2euk8`, focus: "35% 30%", alt: "Women in white lace and gold headwraps smiling" },
];

export function LifeHere() {
  return (
    <section className={styles.section} aria-labelledby="life">
      <div className={styles.wrap}>
        <div className={styles.head}>
          <h2 id="life">Life at Salvation Center</h2>
          <Link href="/gallery" className={styles.more}>More photos</Link>
        </div>
        <div className={styles.mosaic}>
          {photos.map((p) => (
            <div key={p.src} role="img" aria-label={p.alt}>
              <Photo photo={p} sizes="(max-width: 800px) 50vw, 600px" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
