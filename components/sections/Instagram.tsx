import Image from "next/image";
import { getInstagramPosts } from "@/lib/instagram";
import { FACEBOOK_URL, INSTAGRAM_URL, TIKTOK_URL, YOUTUBE_URL } from "@/lib/socials";
import styles from "./home.module.css";

const OTHERS = [["Facebook", FACEBOOK_URL], ["YouTube", YOUTUBE_URL], ["TikTok", TIKTOK_URL]];

const postDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });

/** The church's newest Instagram posts, each with its date so an old invitation is not taken for a new one. */
export async function Instagram() {
  const posts = (await getInstagramPosts()).slice(0, 6);
  return (
    <section className={`${styles.section} ${styles.white}`} aria-labelledby="instagram">
      <div className={styles.wrap}>
        <div className={styles.head}>
          <div>
            <h2 id="instagram">Follow us on Instagram</h2>
            <p>@salvationcenterbaltimore</p>
          </div>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={styles.solid}>Open Instagram</a>
        </div>
        {posts.length > 0 && (
          <ul className={styles.posts}>
            {posts.map((p) => (
              <li key={p.id}>
                <a href={p.permalink} target="_blank" rel="noopener noreferrer">
                  <span className={styles.post}>
                    <Image src={p.image} alt={p.caption.split("\n")[0].slice(0, 120) || "Instagram post"} fill sizes="(max-width: 720px) 33vw, 200px" unoptimized style={{ objectFit: "cover" }} />
                  </span>
                  <time dateTime={p.timestamp}>{postDate(p.timestamp)}</time>
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className={styles.others}>
          We are also on{" "}
          {OTHERS.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={styles.more}>{name}</a>)}
        </p>
      </div>
    </section>
  );
}
