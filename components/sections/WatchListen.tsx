import Image from "next/image";
import Link from "next/link";
import { YouTubeFacade } from "@/components/ui/YouTubeFacade";
import { formatLength } from "@/lib/livestreams";
import { formatStreamDate, getLivestreams, STREAMS_PLAYLIST_ID } from "@/lib/sermons";
import styles from "./home.module.css";

const SPOTIFY_URL = "https://open.spotify.com/show/0wFUgSZq4CuVuM0M9gRFUw";

/** The newest livestream to play here, the three services before it, and the podcast. */
export async function WatchListen() {
  const { live, services } = await getLivestreams(4);
  const main = live ?? services[0];
  const earlier = (live ? services : services.slice(1)).slice(0, 3);
  const facts = (s: (typeof services)[number]) => [formatStreamDate(s), formatLength(s.seconds)].filter(Boolean).join(" · ");

  return (
    <section className={styles.watch} aria-labelledby="watch-listen">
      <div className={styles.wrap}>
        <div className={styles.head}>
          <h2 id="watch-listen">Watch and listen</h2>
          <Link href="/online" className={styles.more}>All recent livestreams</Link>
        </div>
        <div className={earlier.length ? styles.watchGrid : undefined}>
          <div>
            <div className={styles.player}>
              {main
                ? <YouTubeFacade id={main.id} title={main.title} live={!!live} />
                : <YouTubeFacade playlist={STREAMS_PLAYLIST_ID} poster="/images/congregation.jpg" title="Recent livestreams from CAC Salvation Center" />}
            </div>
            {main && (
              <>
                <h3 className={styles.playerTitle}>{main.title}</h3>
                <p className={styles.facts}>{live ? "Live now" : facts(services[0])}</p>
              </>
            )}
          </div>
          {earlier.length > 0 && (
            <ul className={styles.earlier}>
              {earlier.map((s) => (
                <li key={s.id}>
                  <a href={`https://www.youtube.com/watch?v=${s.id}`} target="_blank" rel="noopener noreferrer">
                    <span className={styles.thumb}>
                      <Image src={`https://img.youtube.com/vi/${s.id}/mqdefault.jpg`} alt="" fill sizes="160px" style={{ objectFit: "cover" }} />
                    </span>
                    <span>
                      <strong>{s.title}</strong>
                      <span className={styles.facts}>{facts(s)}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <a href={SPOTIFY_URL} target="_blank" rel="noopener noreferrer" className={styles.podcast}>
          <span><strong>Hope for Today</strong> Our messages as a podcast, free on Spotify.</span>
          <span className={styles.podcastGo}>Listen on Spotify</span>
        </a>
      </div>
    </section>
  );
}
