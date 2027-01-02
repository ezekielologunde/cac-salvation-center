import Link from "next/link";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { annualMoments, specialEvents, splitByDate } from "@/lib/events";
import { getDbEvents } from "@/lib/db-events";
import { MonthCalendar } from "./MonthCalendar";
import s from "./calendar.module.css";

export const revalidate = 3600;

export const metadata = {
  title: "Calendar — CAC Salvation Center",
  description:
    "All gatherings of the Salvation Center family — weekly services, prayer lines, and special events. Save any of them to Google, Apple, or Outlook.",
  alternates: { canonical: "/calendar" },
};

export default async function CalendarPage() {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const { upcoming } = splitByDate([...specialEvents, ...(await getDbEvents())]);
  return (
    <main className={s.page}>
      <Nav />
      <section className={s.cal}><div className={s.wrap}><MonthCalendar key={today} today={today} events={upcoming} /></div></section>
      <section className={`${s.band} ${s.year}`}>
        <div className={s.wrap}>
          <h2>Every year</h2>
          <ul>{annualMoments.map((a) => <li key={a.id}><h3>{a.title}</h3><p>{a.when}</p></li>)}</ul>
          <div className={s.buttons}><Link href="/events" className={`${s.red} press`}>See all events</Link></div>
        </div>
      </section>
      <FooterExperience />
    </main>
  );
}
