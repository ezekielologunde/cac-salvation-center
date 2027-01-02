import Link from "next/link";
import { YouTubeFacade } from "@/components/ui/YouTubeFacade";
import { formatLength } from "@/lib/livestreams";
import { formatStreamDate, getLivestreams, STREAMS_PLAYLIST_ID } from "@/lib/sermons";
import styles from "./home.module.css";

const SPOTIFY_URL = "https://open.spotify.com/show/0wFUgSZq4CuVuM0M9gRFUw";

/** The newest livestream, ready to play. Earlier services are on /online. */
export async function WatchListen() {
  const { live, services } = await getLivestreams(1);
  const latest = services[0];
  const main = live ?? latest;

  return (
    <section className={styles.watch} aria-labelledby="watch-listen">
      <div className={`${styles.wrap} ${styles.watchGrid}`}>
        <div className={styles.player}>
          {main
            ? <YouTubeFacade id={main.id} title={main.title} live={!!live} />
            : <YouTubeFacade playlist={STREAMS_PLAYLIST_ID} poster="/images/congregation.jpg" title="Recent livestreams from CAC Salvation Center" />}
        </div>
        <div>
          <h2 id="watch-listen">{live ? "We are live" : "Watch the latest service"}</h2>
          {main && <p>{live ? live.title : [latest.title, formatStreamDate(latest), formatLength(latest.seconds)].filter(Boolean).join(" · ")}</p>}
          <p className={styles.links}>
            <Link href="/online" className={styles.more}>More livestreams</Link>
            <a href={SPOTIFY_URL} target="_blank" rel="noopener noreferrer" className={styles.more}>Podcast on Spotify</a>
          </p>
        </div>
      </div>
    </section>
  );
}
