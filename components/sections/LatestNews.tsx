import Link from "next/link";
import { PhotoStory, Spread, TextStory, VerseStory } from "@/components/blog/Magazine";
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

/** A small front page of the Salvation Herald: the same cards as /blog, filled the same way. */
export async function LatestNews() {
  const now = new Date();
  const { take, portrait, verse } = pickStories(await allPosts(), now);
  const study = take("study");
  const scene = SCENES[Math.floor(now.getTime() / 86_400_000) % SCENES.length];
  return (
    <section className={styles.section} aria-labelledby="herald">
      <div className={styles.wrap}>
        <div className={styles.head}>
          <h2 id="herald">From the Salvation Herald</h2>
          <Link href="/blog" className={styles.more}>Read the Herald</Link>
        </div>
        <div className={styles.herald}>
          <Spread>
            <PhotoStory size={12} tall s={portrait("sermon", PASTOR)} />
          </Spread>
          <Spread>
            <PhotoStory size={6} s={portrait()} />
            <PhotoStory size={6} s={study && { ...study, photo: { src: scene, focus: "50% 40%" } }} />
            <TextStory size={6} brief s={take("news")} />
            <VerseStory size={6} s={verse()} />
          </Spread>
        </div>
      </div>
    </section>
  );
}
