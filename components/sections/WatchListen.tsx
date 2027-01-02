import Link from "next/link";
import { YouTubeFacade } from "@/components/ui/YouTubeFacade";
import { formatLength } from "@/lib/livestreams";
import { formatStreamDate, getLivestreams, STREAMS_PLAYLIST_ID } from "@/lib/sermons";
import styles from "./home.module.css";

/** The newest livestream, large. Earlier services and the podcast are on /online. */
export async function WatchListen() {
  const { live, services } = await getLivestreams(1);
  const latest = services[0];
  const main = live ?? latest;

  return (
    <section className={styles.section} aria-labelledby="watch-listen">
      <div className={styles.wrap}>
        <div className={styles.head}>
          <div>
            <h2 id="watch-listen">{live ? "We are live" : "Latest service"}</h2>
            {main && <p>{live ? live.title : [latest.title, formatStreamDate(latest), formatLength(latest.seconds)].filter(Boolean).join(" · ")}</p>}
          </div>
          <Link href="/online" className={styles.more}>More livestreams</Link>
        </div>
        <div className={styles.player}>
          {main
            ? <YouTubeFacade id={main.id} title={main.title} live={!!live} />
            : <YouTubeFacade playlist={STREAMS_PLAYLIST_ID} poster="/images/congregation.jpg" title="Recent livestreams from CAC Salvation Center" />}
        </div>
      </div>
    </section>
  );
}
