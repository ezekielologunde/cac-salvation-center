import Link from "next/link";
import { YouTubeFacade } from "@/components/ui/YouTubeFacade";
import { formatStreamDate, getLivestreams, STREAMS_PLAYLIST_ID } from "@/lib/sermons";
import { JoinZoomLink } from "./JoinZoomLink";
import styles from "./home.module.css";

/** How to join a service from home. The player shows the broadcast while it is live, and the last one the rest of the week. */
export async function JoinOnline() {
  const { live, services } = await getLivestreams(1);
  const last = services[0];
  const main = live ?? last;

  return (
    <section id="join-online" className={styles.section} aria-labelledby="join-online-title">
      <div className={styles.wrap}>
        <div className={styles.head}>
          <div>
            <h2 id="join-online-title">{live ? "We are live. Join us now" : "Join the service online"}</h2>
            <p>Sunday Worship, 10:30 AM ET<br />Wednesday Bible Study, 7:00 PM ET<br />Friday Wakati Itusile, in Yoruba, 7:00 PM ET</p>
          </div>
          <div className={styles.buttons}>
            <JoinZoomLink className={styles.solid} />
            <Link href="/online" className={styles.outline}>More livestreams</Link>
          </div>
        </div>
        <div className={styles.player}>
          {main
            ? <YouTubeFacade id={main.id} title={main.title} live={!!live} />
            : <YouTubeFacade playlist={STREAMS_PLAYLIST_ID} poster="/images/congregation.jpg" title="Recent livestreams from CAC Salvation Center" />}
        </div>
        <p className={styles.small}>
          Zoom meeting ID: 846 3538 8414
          {!live && last && <><br />Video above: {[last.title, formatStreamDate(last)].filter(Boolean).join(" · ")}</>}
        </p>
      </div>
    </section>
  );
}
