import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { YouTubeFacade } from "@/components/ui/YouTubeFacade";
import { getLivestreams, STREAMS_PLAYLIST_ID } from "@/lib/sermons";
import { comingSunday } from "@/lib/serviceTimes";
import { JoinZoomLink } from "./JoinZoomLink";
import styles from "./HomeSections.module.css";

/** How to join a service from home. The player shows the broadcast while it is live, and the last one the rest of the week. */
export async function JoinOnline() {
  const { live, services } = await getLivestreams(1);
  const main = live ?? services[0];

  return (
    <section id="join-online" aria-labelledby="join-online-title" className={styles.section} style={{ background: "var(--cream)", scrollMarginTop: 60 }}>
      <div className="r2c" style={{ maxWidth: 1240, margin: "0 auto", gap: 56, alignItems: "center" }}>
        <Reveal>
          <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: "2.5px", textTransform: "uppercase", color: "var(--red)" }}>
            {live ? "We are live" : "Worship from anywhere"}
          </span>
          <h2 id="join-online-title" style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(36px,5vw,64px)", letterSpacing: "-1.5px", margin: "12px 0 22px", lineHeight: 1 }}>
            Join the service online
          </h2>
          <p style={{ fontSize: 16.5, lineHeight: 1.7, color: "var(--ink-soft)", maxWidth: 480, margin: 0 }}>
            This Sunday, {comingSunday(new Date())}, at 10:30 AM ET. Wednesday Bible Study and Friday Wakati Itusile, in Yoruba, are at 7:00 PM ET.
          </p>
          <div style={{ marginTop: 30, display: "flex", flexWrap: "wrap", gap: 12 }}>
            <JoinZoomLink className="press" style={{ display: "inline-flex", alignItems: "center", background: "var(--red)", color: "#fff", fontWeight: 700, fontSize: 16, padding: "16px 28px", borderRadius: 999, textDecoration: "none", boxShadow: "0 14px 30px rgba(214,40,40,.3)" }} />
            <Link href="/online" className="press" style={{ display: "inline-flex", alignItems: "center", color: "var(--ink)", fontWeight: 700, fontSize: 16, padding: "14.5px 26px", borderRadius: 999, border: "1.5px solid var(--ink)", textDecoration: "none" }}>
              Watch past services
            </Link>
          </div>
          <p style={{ margin: "18px 0 0", fontSize: 15, color: "var(--ink-soft)" }}>Zoom meeting ID: 846 3538 8414</p>
        </Reveal>

        <Reveal delay={120}>
          <div style={{ position: "relative", aspectRatio: "16 / 9", borderRadius: 26, overflow: "hidden", background: "#000", boxShadow: "0 28px 60px rgba(27,19,14,.18)" }}>
            {main
              ? <YouTubeFacade id={main.id} title={main.title} live={!!live} />
              : <YouTubeFacade playlist={STREAMS_PLAYLIST_ID} poster="/images/congregation.jpg" title="Recent livestreams from CAC Salvation Center" />}
          </div>
          {!live && main && <p style={{ margin: "14px 0 0", fontSize: 14, color: "var(--ink-soft)" }}>Most recent broadcast: {main.title}</p>}
        </Reveal>
      </div>
    </section>
  );
}
