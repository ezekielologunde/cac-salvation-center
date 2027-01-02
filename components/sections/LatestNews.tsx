import Link from "next/link";
import { PhotoStory, Spread } from "@/components/blog/Magazine";
import { allPosts } from "@/lib/blogIndex";
import { pickStories } from "@/lib/blogMagazine";
import { PASTOR } from "@/lib/sermonArticles";
import styles from "./home.module.css";

/** Baltimore photos that are not in "Life at Salvation Center" further down. A different one each day. */
const SCENES = [
  "https://res.cloudinary.com/dkmn2rtbc/image/upload/zyvvbexaatrxsuj06zhk",
  "/images/stage.jpg",
  "/images/worship.jpg",
  "/images/congregation.jpg",
];

/** Three stories from the Salvation Herald, on the same cards as /blog. */
export async function LatestNews() {
  const now = new Date();
  const { take, portrait } = pickStories(await allPosts(), now);
  const study = take("study");
  const scene = SCENES[Math.floor(now.getTime() / 86_400_000) % SCENES.length];
  return (
    <section className={styles.section} aria-labelledby="herald">
      <div className={`${styles.wrap} ${styles.herald}`}>
        <div className={styles.head}>
          <h2 id="herald">From the Salvation Herald</h2>
          <Link href="/blog" className={styles.more}>Read the Herald</Link>
        </div>
        <Spread>
          <PhotoStory size={4} s={portrait("sermon", PASTOR)} />
          <PhotoStory size={4} s={study && { ...study, photo: { src: scene, focus: "50% 40%" } }} />
          <PhotoStory size={4} s={portrait()} />
        </Spread>
      </div>
    </section>
  );
}
