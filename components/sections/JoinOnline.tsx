import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { YouTubeFacade } from "@/components/ui/YouTubeFacade";
import { getLivestreams, STREAMS_PLAYLIST_ID } from "@/lib/sermons";
import { comingSunday } from "@/lib/serviceTimes";
import { JoinZoomLink } from "./JoinZoomLink";
import styles from "./JoinOnline.module.css";

/** How to join a service from home. The player shows the broadcast while it is live, and the last one the rest of the week. */
export async function JoinOnline() {
  const { live, services } = await getLivestreams(1);
  const main = live ?? services[0];

  return (
    <section id="join-online" aria-labelledby="join-online-title" className={styles.section}>
      <div className={styles.wrap}>
        <Reveal>
          <span className={styles.label}>{live ? "We are live" : "Worship from anywhere"}</span>
          <h2 id="join-online-title">Join the service online</h2>
          <div className={styles.buttons}>
            <JoinZoomLink className={`${styles.solid} press`} />
            <Link href="/online" className={`${styles.outline} press`}>Watch past services</Link>
          </div>
          <p className={styles.small}>Zoom meeting ID: 846 3538 8414</p>
        </Reveal>
        <Reveal delay={120}>
          <div className={styles.video}>
            {main
              ? <YouTubeFacade id={main.id} title={main.title} live={!!live} />
              : <YouTubeFacade playlist={STREAMS_PLAYLIST_ID} poster="/images/congregation.jpg" title="Recent livestreams from CAC Salvation Center" />}
          </div>
          {!live && main && <p className={styles.small}>Most recent broadcast: {main.title}</p>}
        </Reveal>
        <ul className={styles.times}>
          <li><strong>Sunday Worship</strong><span>Next: {comingSunday(new Date())}, 10:30 AM ET</span></li>
          <li><strong>Bible Study</strong><span>Wednesdays, 7:00 PM ET</span></li>
          <li><strong>Wakati Itusile (Yoruba)</strong><span>Fridays, 7:00 PM ET</span></li>
        </ul>
      </div>
    </section>
  );
}
