import { createClient } from "@supabase/supabase-js";
import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { specialEvents, weeklyServices, monthlyServices, googleCalUrl, icsDataUri, splitByDate, type ChurchEvent } from "@/lib/events";
import { SITE, SITE_URL } from "@/lib/site";
import s from "./events.module.css";

export const revalidate = 3600;

const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

function toIso(s: string): string {
  const mo = parseInt(s.slice(4, 6), 10);
  const off = mo >= 3 && mo <= 10 ? "-04:00" : "-05:00";
  return `${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,8)}T${s.slice(9,11)}:${s.slice(11,13)}:00${off}`;
}

function evPlace(id: string) {
  if (id === "cacna-convention-2026" || id === "cacna-convention-2027")
    return { "@type": "Place", name: "CAC Village", address: { "@type": "PostalAddress", streetAddress: "14051 Stahley Rd", addressLocality: "Blue Ridge Summit", addressRegion: "PA", postalCode: "17214", addressCountry: "US" } };
  if (id === "holy-land-pilgrimage-2026")
    return { "@type": "Place", name: "Israel", address: { "@type": "PostalAddress", addressCountry: "IL" } };
  if (id === "september-2026-fasting-prayer")
    return { "@type": "VirtualLocation", url: "https://zoom.us/j/84308624690" };
  if (id === "church-21-days-2027")
    return { "@type": "VirtualLocation", url: "https://zoom.us/j/84635388414" };
  if (id === "ministers-retreat-2027")
    return { "@type": "VirtualLocation", url: "https://cacna.org/events/ministers-retreat-2027" };
  return { "@type": "Place", name: SITE.name, address: { "@type": "PostalAddress", streetAddress: SITE.address.street, addressLocality: SITE.address.city, addressRegion: SITE.address.region, postalCode: SITE.address.postalCode, addressCountry: SITE.address.country } };
}

function evAttendanceMode(id: string) {
  if (id === "september-2026-fasting-prayer" || id === "ministers-retreat-2027" || id === "church-21-days-2027") return "https://schema.org/OnlineEventAttendanceMode";
  return "https://schema.org/OfflineEventAttendanceMode";
}

function evOffers(id: string) {
  // 2027 fees are unconfirmed: publish no offer rather than a made-up price.
  if (id === "cacna-convention-2027" || id === "ministers-retreat-2027") return undefined;
  if (id === "holy-land-pilgrimage-2026")
    return { "@type": "Offer", price: "3859", priceCurrency: "USD", availability: "https://schema.org/InStock", url: "https://cacna.org/pilgrimage", validFrom: "2026-01-01T00:00:00-05:00" };
  return { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock", url: `${SITE_URL}/events`, validFrom: "2026-01-01T00:00:00-05:00" };
}

function evPerformer(id: string) {
  if (id === "choir-anniversary-2026")
    return { "@type": "PerformingGroup", name: "CAC Salvation Center Choir" };
  if (id === "holy-land-pilgrimage-2026" || id === "cacna-convention-2027" || id === "ministers-retreat-2027")
    return { "@type": "Organization", name: "Christ Apostolic Church North America" };
  if (id === "september-2026-fasting-prayer")
    return { "@type": "Organization", name: "CACNA Men Association, Latunde Region" };
  return { "@type": "Organization", name: SITE.name };
}

type DbEventRow = {
  id: string; title: string; description: string | null;
  event_date: string; end_date: string | null;
  location: string | null; event_url: string | null;
};

function dbEventToChurchEvent(e: DbEventRow): ChurchEvent {
  const start = new Date(e.event_date);
  const end = e.end_date ? new Date(e.end_date) : start;
  const pad = (n: number) => n.toString().padStart(2, "0");
  const toLocal = (dt: Date) =>
    `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00`;
  return {
    id: e.id,
    title: e.title,
    desc: e.description ?? "",
    dateLabel: start.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }),
    timeLabel: start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }) + " ET",
    month: MONTHS[start.getUTCMonth()],
    day: pad(start.getUTCDate()),
    startLocal: toLocal(start),
    endLocal: toLocal(end),
    href: e.event_url ?? undefined,
  };
}

export const metadata = {
  title: "Events — CAC Salvation Center",
  description:
    "Upcoming events and weekly services at CAC Salvation Center, Randallstown MD. Add any service or event straight to your Google, Apple, or Outlook calendar.",
  alternates: { canonical: "/events" },
};

const ANNIVERSARY = "church-25th-anniversary-2027";
const shortDate = (ev: ChurchEvent) => ev.dateLabel.replace(/, \d{4}$/, "");
/** The days alone: "4–24" from "January 4–24, 2027". */
const days = (ev: ChurchEvent) => shortDate(ev).replace(/^\w+ /, "");

function AddTo({ ev }: { ev: ChurchEvent }) {
  if (ev.datesTbc) return null;
  return (
    <details className={s.add}>
      <summary aria-label={`Add ${ev.title} to my calendar`}>Add to my calendar</summary>
      <div>
        <a href={googleCalUrl(ev)} target="_blank" rel="noopener noreferrer">Google</a>
        <a href={icsDataUri(ev)} download={`${ev.id}.ics`}>Apple or Outlook</a>
      </div>
    </details>
  );
}

function More({ ev }: { ev: ChurchEvent }) {
  if (!ev.href) return null;
  return <Link href={ev.href} className={s.more} aria-label={`See details: ${ev.title}`} {...(ev.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>See details</Link>;
}

/** What to print under a title: the short copy when there is a page with the rest, else everything. */
const text = (ev: ChurchEvent) => (ev.href && ev.summary) || ev.desc;

function Regular() {
  return (
    <section className={`${s.band} ${s.regular}`}>
      <div className={s.wrap}>
        <h2>Every week</h2>
        <ul className={s.week}>{weeklyServices.map((ev) => <li key={ev.id}><strong>{ev.dateLabel.replace("Every ", "")}</strong><b>{ev.timeLabel.replace(/ [AP]M ET/, "")}<small>{ev.timeLabel.match(/[AP]M/)?.[0]}</small></b><h3>{ev.title}</h3><p>{ev.desc}</p><AddTo ev={ev} /></li>)}</ul>
        <h2 className={s.second}>Every month</h2>
        <ul className={s.month}>{monthlyServices.map((ev) => <li key={ev.id}><strong>{ev.dateLabel}</strong><h3>{ev.title}</h3><p>{ev.summary ?? ev.desc}</p><em>{ev.timeLabel}</em><AddTo ev={ev} /></li>)}</ul>
      </div>
    </section>
  );
}

function Past({ past }: { past: ChurchEvent[] }) {
  if (!past.length) return null;
  return (
    <section className={`${s.band} ${s.past}`}>
      <details className={s.wrap}>
        <summary><h2>Past events</h2></summary>
        <ul>{past.map((ev) => <li key={ev.id}><span>{ev.dateLabel}</span><strong>{ev.href ? <Link href={ev.href}>{ev.title}</Link> : ev.title}</strong></li>)}</ul>
      </details>
    </section>
  );
}

export default async function EventsPage() {
  // Non-fatal if Supabase is unavailable (e.g. Preview deployments without
  // production DB credentials) — falls back to the static events below,
  // same as app/sitemap.ts does.
  let dbRows: DbEventRow[] = [];
  try {
    const { data } = await createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
      .from("events")
      .select("id, title, description, event_date, end_date, location, event_url")
      .eq("published", true)
      .order("event_date");
    dbRows = data ?? [];
  } catch {
    // Fall through to the static-only events list
  }

  const dynamicEvents = dbRows.map(dbEventToChurchEvent);
  const allSpecialEvents = [...specialEvents, ...dynamicEvents];
  const { upcoming, past } = splitByDate(allSpecialEvents);

  // Events with unconfirmed dates stay out of the Event graph.
  const datedUpcoming = upcoming.filter((e) => !e.datesTbc);
  const eventsJsonLd = datedUpcoming.length > 0 ? {
    "@context": "https://schema.org",
    "@graph": datedUpcoming.map((ev) => ({
      "@type": "Event",
      name: ev.title,
      description: ev.desc,
      startDate: toIso(ev.startLocal),
      endDate: toIso(ev.endLocal),
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: evAttendanceMode(ev.id),
      image: ev.id === "september-2026-fasting-prayer" ? `${SITE_URL}/images/september-2026-fasting-prayer.jpg` : `${SITE_URL}/images/congregation.jpg`,
      url: ev.href ? new URL(ev.href, SITE_URL).href : `${SITE_URL}/events`,
      location: evPlace(ev.id),
      organizer: { "@type": "Church", name: SITE.name, url: SITE_URL },
      performer: evPerformer(ev.id),
      offers: evOffers(ev.id),
    })),
  } : null;

  // One block per month of each year ("202701"), in order.
  const months = [...new Set(upcoming.map((e) => e.startLocal.slice(0, 6)))];

  return (
    <main className={s.page}>
      {eventsJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(eventsJsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <Nav />
      <section className={s.hero}><div className={s.wrap}><h1>Mark your calendar</h1></div></section>
      <section className={s.cal}>
        <div className={s.wrap}>
          {!upcoming.length && <p className={s.none}>New events are being planned. Check back soon.</p>}
          {months.map((m) => (
            <div key={m} className={s.mon}>
              <h2>{shortDate(upcoming.find((e) => e.startLocal.startsWith(m))!).split(" ")[0]}</h2>
              <div className={s.cards}>
                {upcoming.filter((e) => e.startLocal.startsWith(m)).sort((a, b) => Number(!!b.lead) - Number(!!a.lead)).map((ev) => (
                  <article key={ev.id} className={`${s.card} ${ev.lead ? s.lead : ""} ${ev.id === ANNIVERSARY ? s.gold : ""}`}>
                    <b>{days(ev)}</b>
                    {ev.id === ANNIVERSARY && <Image src="/images/25th-anniversary-poster-july-17.webp" alt="Poster: celebrating 25 years of God's faithfulness, July 17, 2027" width={1122} height={1402} sizes="(max-width: 800px) 100vw, 300px" />}
                    <div>
                      <h3>{ev.title}</h3>
                      {ev.locationLabel && <p><strong>{ev.locationLabel}</strong></p>}
                      <p>{text(ev)}</p>
                      <div className={s.acts}><More ev={ev} /><AddTo ev={ev} /></div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <Regular />
      <Past past={past} />
      <section className={`${s.band} ${s.end}`}>
        <div className={s.wrap}><h2>Can&rsquo;t be there in person?</h2><div className={s.buttons}><Link href="/online" className={`${s.white} press`}>Watch online</Link></div></div>
      </section>
      <FooterExperience />
    </main>
  );
}
