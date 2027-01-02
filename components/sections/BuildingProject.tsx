import Image from "next/image";
import Link from "next/link";
import styles from "./BuildingProject.module.css";

/** The new church, with a way into the 3D view on its own page. */
export function BuildingProject() {
  return (
    <section className={styles.section} aria-labelledby="building-heading">
      <Image src="/images/building-render.jpg" alt="Architect's drawing of the new church: gold roofs, glass doors and a tall cross" width={2560} height={1099} sizes="100vw" />
      <div className={styles.low}>
        <h2 id="building-heading">Step inside our new home</h2>
        <div className={styles.buttons}>
          <Link href="/building#explore-3d" className="press">Explore it in 3D</Link>
          <Link href="/giving" className="press">Give to the building</Link>
        </div>
      </div>
    </section>
  );
}
