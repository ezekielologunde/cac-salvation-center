import Link from "next/link";
import { Photo } from "@/components/blog/Photo";
import { Reveal } from "@/components/ui/Reveal";
import type { BlogPost } from "@/lib/blog";
import { pickStories, type Story } from "@/lib/blogMagazine";
import { PASTOR } from "@/lib/sermonArticles";
import styles from "./LatestNews.module.css";

const SPOTIFY_URL = "https://open.spotify.com/show/0wFUgSZq4CuVuM0M9gRFUw";

function Words({ story, kind, by }: { story: Story; kind: string; by?: string }) {
  return (
    <>
      <span className={styles.kind}>{kind}</span>
      <h3><Link href={story.href}>{story.title}</Link></h3>
      {by && <span className={styles.by}>{by}</span>}
    </>
  );
}

/** The Pastor's newest sermon, the newest devotional and the newest news, chosen the same way as the blog page. */
export function LatestNews({ posts }: { posts: BlogPost[] }) {
  const { portrait, verse, take } = pickStories(posts);
  const sermon = portrait("sermon", PASTOR);
  const devotional = verse();
  const news = take("news");
  if (!sermon?.photo) return null;

  return (
    <section aria-labelledby="news-and-devotionals" className={styles.section}>
      <div className={styles.photo}>
        <Photo photo={{ ...sermon.photo, focus: "50% 24%" }} sizes="100vw" />
      </div>
      <div className={styles.over}>
        <div className={styles.wrap}>
          <div className={styles.grid}>
            <Reveal>
              <div className={styles.card}>
                <h2 id="news-and-devotionals">News and devotionals</h2>
                <Words story={sermon} kind="Sermon" by={sermon.by} />
              </div>
            </Reveal>
            {devotional && <div className={styles.story}><Words story={devotional} kind="Devotional" by={devotional.verse?.ref} /></div>}
            {news && <div className={styles.story}><Words story={news} kind="News" by={news.date} /></div>}
          </div>
          <div className={styles.links}>
            <Link href="/blog" className={`${styles.button} press`}>Read more stories</Link>
            <a href={SPOTIFY_URL} target="_blank" rel="noopener noreferrer" className={styles.spotify}>Listen on Spotify</a>
            <Link href="/bible-plan">Bible Reading Calendar</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
