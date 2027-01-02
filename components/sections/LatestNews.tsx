import Link from "next/link";
import { PhotoStory, Spread, Stack, TextStory } from "@/components/blog/Magazine";
import { allPosts } from "@/lib/blogIndex";
import { pickStories } from "@/lib/blogMagazine";
import { PASTOR } from "@/lib/sermonArticles";
import styles from "./home.module.css";

/** One big story from the Salvation Herald and two headlines, on the same cards as /blog. */
export async function LatestNews() {
  const { take, portrait } = pickStories(await allPosts());
  return (
    <section className={`${styles.section} ${styles.sand}`} aria-labelledby="herald">
      <div className={`${styles.wrap} ${styles.herald}`}>
        <div className={styles.head}>
          <h2 id="herald">From the Salvation Herald</h2>
          <Link href="/blog" className={styles.more}>Read the Herald</Link>
        </div>
        <Spread>
          <PhotoStory size={7} tall s={portrait("sermon", PASTOR)} />
          <Stack size={5}>
            <TextStory size={12} s={take("study")} />
            <TextStory size={12} s={take("news")} />
          </Stack>
        </Spread>
      </div>
    </section>
  );
}
