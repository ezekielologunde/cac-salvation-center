import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { YouTubeFacade } from "@/components/ui/YouTubeFacade";
import { formatStreamDate, getLivestreams, STREAMS_PLAYLIST_ID, STREAMS_URL } from "@/lib/sermons";
import { formatLength, type Service, type Stream } from "@/lib/livestreams";
import { ZOOM_URL } from "@/lib/serviceTimes";
import { SITE, SITE_URL } from "@/lib/site";
import s from "./online.module.css";

export const metadata = {
  title: "Watch Online — CAC Salvation Center",
  description: "Join CAC Salvation Center live or on demand — every Sunday 10:30 AM ET. Stream on YouTube, Facebook, and podcast.",
  alternates: { canonical: "/online" },
};

const WEEK = [
  ["Sunday", "10:30", "AM", "Sunday Worship", "In person and online"],
  ["Wednesday", "7:00", "PM", "Bible Study", "On Zoom"],
  ["Friday", "7:00", "PM", "Wakati Itusile", "On Zoom"],
  ["Every day", "5:00", "AM", "Morning Prayer", "By phone"],
];

const ELSEWHERE = [
  ["YouTube", "https://www.youtube.com/channel/UCoogH4HuVXSn4okSpRlsDQA"],
  ["Facebook", "https://www.facebook.com/CacSalvationCenterBaltimore"],
  ["Apple Podcasts", "https://podcasts.apple.com/search?term=CAC+Salvation+Center"],
];

const out = { target: "_blank", rel: "noopener noreferrer" } as const;

const when = (v: Stream) => [formatStreamDate(v), formatLength(v.seconds)].filter(Boolean).join(" · ");

/** Links to the rest of a service whose stream dropped and restarted. */
function OtherParts({ v, className }: { v: Service; className: string }) {
  if (!v.otherParts?.length) return null;
  return (
    <p className={className}>
      More of this service:{" "}
      {v.otherParts.map((p, i) => {
        const label = formatLength(p.seconds) || `Part ${i + 2}`;
        return <a key={p.id} href={`https://www.youtube.com/watch?v=${p.id}`} {...out} aria-label={`More of ${v.title}, ${label}`}>{label}</a>;
      })}
    </p>
  );
}

/** Each show's newest episodes play on the page; the button always works, even where Spotify's player is blocked. */
const SHOWS = [
  { id: "0wFUgSZq4CuVuM0M9gRFUw", name: "CAC Salvation Center", text: "Messages from our church family in Maryland." },
  { id: "2jMZzw2XYrXIxMgWqnc6S0", name: "Pastor Dr. Hezekiah Ilufoye", text: "Sermons and teaching from our pastor." },
  { id: "2VBBGHUo6nMITGmGGrEUoM", name: "CAC Salvation Centre, Ilorin", text: "Pastor R.T. Owoseni, from our parent church in Nigeria.", anchor: "ilorin-messages" },
];

function Shows({ s }: { s: Record<string, string> }) {
  return (
    <section className={`${s.band} ${s.listen}`}>
      <div className={s.wrap}>
        <h2>Listen on Spotify</h2>
        <ul className={s.shows}>
          {SHOWS.map((x) => (
            <li key={x.id} id={x.anchor}>
              <h3>{x.name}</h3>
              <p>{x.text}</p>
              <iframe src={`https://open.spotify.com/embed/show/${x.id}`} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title={`${x.name} on Spotify`} />
              <a href={`https://open.spotify.com/show/${x.id}`} {...out} aria-label={`Open ${x.name} in Spotify`} className={`${s.spotify} press`}>Open in Spotify</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default async function OnlinePage() {
  const { live, services } = await getLivestreams(10);
  // YouTube could not be read. Once the page has been built, failing here
  // makes Next keep serving the last good copy and try again later.
  if (!live && !services.length && process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") {
    throw new Error("No livestreams could be read from YouTube");
  }
  const latest = services[0];
  const main = live ?? latest;
  const past = (live ? services : services.slice(1)).slice(0, 6);

  // Google needs a real upload date; leave the markup out rather than invent one.
  const videoJsonLd = main?.published ? {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: main.title,
    description: `${main.title} — CAC Salvation Center. Watch live or on demand; we stream every Sunday at 10:30 AM ET.`,
    thumbnailUrl: [`https://img.youtube.com/vi/${main.id}/hqdefault.jpg`],
    uploadDate: main.published,
    embedUrl: `https://www.youtube.com/embed/${main.id}`,
    contentUrl: `https://www.youtube.com/watch?v=${main.id}`,
    isFamilyFriendly: true,
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logo.png` },
    },
  } : null;

  return (
    <main className={s.page}>
      {videoJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <div className={s.navBack} />
      <Nav />
      <section className={s.hero}>
        <div className={s.join} id="schedule">
          <h1>Join us online</h1>
          <div className={s.buttons}><a href={ZOOM_URL} {...out} className={`${s.zoom} press`}>Join on Zoom</a></div>
          <p>Meeting ID: 846 3538 8414</p>
          <ul className={s.week}>{WEEK.map(([day, t, m, name, how]) => <li key={day}><strong>{day}</strong><b>{t} {m}</b><span>{name}. {how === "By phone" ? <><a href="tel:+18572166700" style={{ color: "inherit" }}>(857) 216-6700</a>, code 531312</> : how}</span></li>)}</ul>
        </div>
        <div className={s.screen}>
          <div className={s.video}>
            {main
              ? <YouTubeFacade id={main.id} title={main.title} live={!!live} />
              : <YouTubeFacade playlist={STREAMS_PLAYLIST_ID} poster="/images/congregation.jpg" title="Recent livestreams from CAC Salvation Center" />}
          </div>
          {main && (
            <div className={s.cap}>
              <h2>{live ? "We are live: " : ""}{main.title}</h2>
              {!live && <p>{when(main)}</p>}
              {!live && latest && <OtherParts v={latest} className={s.parts} />}
            </div>
          )}
        </div>
      </section>
      {past.length > 0 && (
        <section className={`${s.band} ${s.past}`}>
          <div className={s.wrap}>
            <h2>Watch again</h2>
            <ul className={s.list}>{past.map((v) => {
              const href = `https://www.youtube.com/watch?v=${v.id}`;
              return (
                <li key={v.id}>
                  <a href={href} {...out} className={s.thumb} tabIndex={-1} aria-hidden><Image src={`https://img.youtube.com/vi/${v.id}/hqdefault.jpg`} alt="" fill sizes="260px" /></a>
                  <a href={href} {...out} className={s.name}><h3>{v.title}</h3><p>{when(v)}</p></a>
                  <OtherParts v={v} className={s.parts} />
                </li>
              );
            })}</ul>
            <div className={s.buttons}><a href={STREAMS_URL} {...out} className={`${s.red} press`}>See every service</a></div>
          </div>
        </section>
      )}
      <Shows s={s} />
      <section className={s.else}>
        <div className={s.wrap}><h2>Find us on</h2>{ELSEWHERE.map(([n, h]) => <a key={n} href={h} {...out}>{n}</a>)}</div>
      </section>
      <section className={`${s.band} ${s.end}`}>
        <div className={s.wrap}>
          <h2>Ready to give your life to Christ?</h2>
          <p>We would love to walk that journey with you.</p>
          <div className={s.buttons}><Link href="/salvation" className={`${s.white} press`}>Learn about salvation</Link></div>
        </div>
      </section>
      <FooterExperience />
    </main>
  );
}
