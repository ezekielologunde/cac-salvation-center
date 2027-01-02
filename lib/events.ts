import { SITE } from "@/lib/site";

const LOCATION = `${SITE.address.street}, ${SITE.address.city}, ${SITE.address.region} ${SITE.address.postalCode}`;
const TZ = "America/New_York";

export interface ChurchEvent {
  /** Our own main event: shown large on the home page, even when another one starts first. */
  lead?: boolean;
  id: string;
  title: string;
  desc: string;
  /** Brief homepage copy; full details remain in desc. */
  summary?: string;
  locationLabel?: string;
  dateLabel: string;
  timeLabel: string;
  month?: string;
  day?: string;
  /** Local wall-clock start/end in YYYYMMDDTHHMMSS (interpreted in America/New_York). */
  startLocal: string;
  endLocal: string;
  recurDay?: "SU" | "WE" | "FR";
  /** Monthly recurrence — "3SA" for 3rd Saturday, "3FR" for 3rd Friday, "-1" for last day of month. */
  recurMonthly?: string;
  /** Optional dedicated detail page for a featured event. */
  href?: string;
  /** Short label for the nav dropdown (falls back to title). */
  navLabel?: string;
  /** Exact dates not confirmed. startLocal/endLocal are then only a placeholder
   *  window used for sorting; add-to-calendar buttons and JSON-LD are skipped. */
  datesTbc?: boolean;
}

/**
 * Returns true when a non-recurring event's end time (ET) has passed.
 * Weekly/monthly recurring events always return false — they're never "over".
 * Approximate DST: EDT (UTC-4) March–October, EST (UTC-5) November–February.
 */
export function isEventPast(ev: ChurchEvent): boolean {
  if (ev.recurDay || ev.recurMonthly) return false;
  const s = ev.endLocal || ev.startLocal;
  const y = +s.slice(0, 4), mo = +s.slice(4, 6) - 1, d = +s.slice(6, 8);
  const h = +s.slice(9, 11), mi = +s.slice(11, 13);
  const offset = mo >= 2 && mo <= 9 ? 4 : 5;
  return Date.now() > Date.UTC(y, mo, d, h + offset, mi);
}

/**
 * Single source of truth for ordering one-off events. Splits a list into
 * upcoming (soonest first) and past (most recently concluded first).
 * `startLocal` is a zero-padded YYYYMMDDTHHMMSS string, so a plain string
 * comparison sorts chronologically. Recurring services are never "past" —
 * pass only one-off `specialEvents` (and DB events) here.
 */
export function splitByDate(events: ChurchEvent[]): { upcoming: ChurchEvent[]; past: ChurchEvent[] } {
  const upcoming = events
    .filter((e) => !isEventPast(e))
    .sort((a, b) => a.startLocal.localeCompare(b.startLocal));
  const past = events
    .filter((e) => isEventPast(e))
    .sort((a, b) => b.startLocal.localeCompare(a.startLocal));
  return { upcoming, past };
}

/** The soonest event that is not over and has a page to link to, if any. */
export function nextLinkedEvent(events: ChurchEvent[]): ChurchEvent | undefined {
  return splitByDate(events).upcoming.find((e) => e.href);
}

export const specialEvents: ChurchEvent[] = [
  {
    id: "good-women-anniversary-2026",
    title: "2026 Good Women Anniversary",
    desc: "The Baltimore DCC Good Women mark their annual anniversary — theme: “Who Are You: Mother or Murderer?” (1 Kings 3:16–27). Guest ministers Evang. Mrs Bisi Benson and Evang. Mrs Buky Awosanya, with the BDCC Good Women leadership.",
    dateLabel: "June 28, 2026", timeLabel: "11:00 AM ET", month: "JUN", day: "28",
    startLocal: "20260628T110000", endLocal: "20260628T133000",
    href: "/events/good-women-anniversary", navLabel: "Good Women Anniversary",
  },
  {
    id: "cacna-convention-2026",
    title: "CACNA 2026 Annual Convention",
    desc: "Christ Apostolic Church North America Annual Convention — theme “The Bible: God’s Message to Man.” Six days of worship, teaching, and family at CAC Village, 14051 Stahley Rd, Blue Ridge Summit, PA.",
    dateLabel: "July 13–18, 2026", timeLabel: "All week", month: "JUL", day: "13",
    startLocal: "20260713T180000", endLocal: "20260718T220000",
    href: "/events/cacna-2026", navLabel: "CACNA 2026",
  },
  {
    // Facts from CACNA's own 2027 entry only. Fees and the daily programme are
    // unconfirmed, so they live on cacna.org, not here. The times below are a
    // whole-day window for the calendar, not a published schedule.
    id: "cacna-convention-2027",
    summary: "The 2027 CACNA National Convention at CAC Village. Full programme and fees are on cacna.org.",
    locationLabel: "CAC Village, Blue Ridge Summit, PA",
    title: "CACNA 2027 Annual Convention",
    desc: "Christ Apostolic Church North America Annual Convention — theme “Lessons from Israel’s History.” Six days of worship, teaching, and family at CAC Village, 14051 Stahley Rd, Blue Ridge Summit, PA 17214. Full programme and fees on cacna.org.",
    dateLabel: "July 12–17, 2027", timeLabel: "All week", month: "JUL", day: "12",
    startLocal: "20270712T000000", endLocal: "20270717T235900",
    href: "/events/cacna-2027", navLabel: "CACNA 2027",
  },
  {
    id: "church-anniversary-2026",
    title: "24th Church Anniversary — Make a Joyful Noise",
    desc: "Three days celebrating 24 years of God’s faithfulness to CAC Salvation Center — theme “Make a Joyful Noise to the Lord” (Psalm 95:1). Friday revival on Zoom (7:00 PM), a Saturday Star Event (movie time, exciting games, and lunch with the Center), and the Sunday Thanksgiving Service with special choir, youth playlet, and the anointed Word.",
    dateLabel: "July 24–26, 2026", timeLabel: "Thanksgiving Sun · 10:30 AM ET", month: "JUL", day: "24",
    startLocal: "20260724T190000", endLocal: "20260726T140000",
    href: "/events/24th-anniversary", navLabel: "24th Anniversary",
  },
  {
    id: "youth-cookout-2026",
    title: "Youth Cookout",
    desc: "A day of food, fellowship, and fun for the Baltimore DCC youth — games, grilling, and community all afternoon.",
    dateLabel: "August 15, 2026", timeLabel: "All Day", month: "AUG", day: "15",
    startLocal: "20260815T120000", endLocal: "20260815T180000",
  },
  {
    id: "youth-anniversary-2026",
    title: "Youth Anniversary",
    desc: "The youth mark their annual anniversary with a special Sunday service — worship, testimony, and the Word from and for the next generation.",
    dateLabel: "August 16, 2026", timeLabel: "10:30 AM ET", month: "AUG", day: "16",
    startLocal: "20260816T103000", endLocal: "20260816T123000",
  },
  {
    id: "youth-graduation-2026",
    title: "Youth Graduation Sunday",
    desc: "Celebrating our graduates — from high school to college and beyond — with special recognition during Sunday service.",
    dateLabel: "August 23, 2026", timeLabel: "10:30 AM ET", month: "AUG", day: "23",
    startLocal: "20260823T103000", endLocal: "20260823T123000",
  },
  {
    id: "salvation-city-anniversary-2026",
    title: "Salvation City First Anniversary",
    desc: "Celebrating one year of CAC Salvation City in Rosedale, MD — with Evang. Dr. Mike T. Fapohunda (Host/Minister in Charge), Pastor Dr. H.O. Ilufoye (Speaker, BDCC Superintendent & Chief Host), and Pastor S.O. Oladele (President, CAC Nigeria & Overseas). Please be our guest.",
    dateLabel: "August 30, 2026", timeLabel: "10:00 AM ET", month: "AUG", day: "30",
    startLocal: "20260830T100000", endLocal: "20260830T123000",
    href: "/salvationcity", navLabel: "Salvation City Anniversary",
  },
  {
    id: "september-2026-fasting-prayer",
    title: "September 2026 Prayer & Fasting",
    desc: "CACNA Men Association, Latunde Region's biannual fasting and prayer program — theme “Breaking Every Limitations” (Isaiah 45:2–3). Featuring Pastor S.O. Oladele (President, CAC Nigeria & Overseas), Pastor Dr. Tunde Asokeji, Pastor Dr. T.A.O. Agbeja, Pastor Dr. A. Dada, Evang. Mrs. Bolanle Mustapha, and Pastor Z.O. Oloba. Join by Zoom, ID 843 0862 4690, passcode 866356.",
    dateLabel: "September 4–5, 2026", timeLabel: "Fri 7–10 PM · Sat 7–10 AM & 7–10 PM ET", month: "SEP", day: "04",
    startLocal: "20260904T190000", endLocal: "20260905T220000",
    href: "/events/september-2026-fasting-prayer", navLabel: "September Prayer & Fasting",
  },
  {
    id: "choir-anniversary-2026",
    title: "Choir Anniversary",
    desc: "A special Sunday of praise and thanksgiving celebrating our worship ministry.",
    dateLabel: "September 6, 2026", timeLabel: "10:30 AM ET", month: "SEP", day: "06",
    startLocal: "20260906T103000", endLocal: "20260906T123000",
  },
  {
    id: "dcc-anniversary-2026",
    title: "Baltimore DCC Anniversary",
    desc: "Celebrating our District Coordinating Council with the wider CAC family.",
    dateLabel: "October 1, 2026", timeLabel: "10:30 AM ET", month: "OCT", day: "01",
    startLocal: "20261001T103000", endLocal: "20261001T123000",
  },
  {
    id: "cacna-50th-anniversary-2026",
    summary: "Celebrate 50 years of CAC North America with the church family. RSVP on the event page.",
    locationLabel: "CAC Village, Blue Ridge Summit, PA",
    title: "CACNA 50th Anniversary Celebration",
    desc: "Celebrating 50 years of Christ Apostolic Church in North America — a golden jubilee gathering of the whole CACNA family at CAC Village. RSVP so organizers can plan for you.",
    dateLabel: "October 10, 2026", timeLabel: "11:00 AM ET", month: "OCT", day: "10",
    startLocal: "20261010T110000", endLocal: "20261010T140000",
    href: "/events/cacna-50th-anniversary", navLabel: "CACNA 50th Anniversary",
  },
  {
    id: "cacna-21-days-2027",
    title: "CACNA Youth 21 Days of Prayer & Fasting",
    desc: "CACNA Youth & Young Adult Ministry. “Greater Glory. Greater Impact.” (Haggai 2:9). Encountering Christ, transforming a generation. Daily prayer at 9:00 PM ET on Zoom, ID 890 073 1751, passcode CAC. Grand finale: Here in His Presence, an overnight prayer gathering at CAC Village, January 22–23.",
    summary: "Daily prayer at 9:00 PM ET on Zoom with CACNA Youth & Young Adults.",
    locationLabel: "Zoom, with the finale at CAC Village",
    dateLabel: "January 3–23, 2027", timeLabel: "9:00 PM ET daily", month: "JAN", day: "3",
    startLocal: "20270103T210000", endLocal: "20270123T235900",
    navLabel: "CACNA Youth 21 Days",
  },
  {
    // Dates from the pastor's office; times and lines are the monthly fast's.
    // No theme or flyer given yet. Separate from the CACNA youth 21 days.
    id: "church-21-days-2027",
    title: "Church 21 Days of Prayer & Fasting",
    desc: "CAC Salvation Center’s 21 days of prayer and fasting. Daily 5:00–5:30 AM and 3:00–4:00 PM on the conference line, and a 7:00 PM Zoom service. Conference Line: 857-216-6700, code 531312 · Zoom ID: 846 3538 8414, passcode 351844.",
    lead: true,
    summary: "Daily at 5:00 AM and 3:00 PM ET on the conference line, and 7:00 PM ET on Zoom.",
    locationLabel: "Conference line and Zoom",
    dateLabel: "January 4–24, 2027", timeLabel: "5:00 AM, 3:00 PM & 7:00 PM ET", month: "JAN", day: "4",
    startLocal: "20270104T050000", endLocal: "20270124T200000",
    navLabel: "Church 21 Days",
  },
  {
    // Facts from cacna.org/events/ministers-retreat-2027. Times and fees are not
    // published yet; the times below are a whole-day window for the calendar.
    id: "ministers-retreat-2027",
    summary: "CACNA's ministers' retreat on Zoom. Registration details are coming from CACNA.",
    locationLabel: "On Zoom",
    title: "2027 Ministers Retreat",
    desc: "A time of refreshing, renewal and equipping for CACNA's ministers, held on Zoom. Zoom access and registration details will be shared by CACNA closer to the date.",
    dateLabel: "March 22–26, 2027", timeLabel: "Times to be announced", month: "MAR", day: "22",
    startLocal: "20270322T000000", endLocal: "20270326T235900",
    href: "https://cacna.org/events/ministers-retreat-2027", navLabel: "Ministers Retreat",
  },
  {
    id: "holy-land-pilgrimage-2026",
    summary: "May 24–31, 2027, to Israel from New York (JFK). $3,859 per person; $500 deposit holds a seat.",
    locationLabel: "Israel",
    title: "Holy Land Pilgrimage 2027",
    desc: "CACNA Latunde Region Pilgrimage to Israel, May 24–31, 2027, departing New York (JFK). $3,859 per person; a $500 deposit holds your seat. Register on cacna.org. Contact: cacnapilgrimage@gmail.com | @cacnapilgrimage",
    dateLabel: "May 24–31, 2027", timeLabel: "8 days", month: "MAY", day: "24",
    startLocal: "20270524T000000", endLocal: "20270531T235900",
    href: "/events/pilgrimage-2026", navLabel: "Holy Land Pilgrimage",
  },
  {
    // Date confirmed by the anniversary committee; theme from the save-the-date
    // flyer. Time and activities are not decided yet; the times below are a
    // whole-day window for the calendar.
    id: "church-25th-anniversary-2027",
    summary: "Silver Year celebration. Theme: God’s Faithfulness. All are welcome.",
    locationLabel: "10710 Marriottsville Rd, Randallstown, MD",
    title: "25th Church Anniversary — God’s Faithfulness",
    desc: "CAC Salvation Center celebrates its Silver Year — 25 years of God’s faithfulness. Theme: “God’s Faithfulness” (Lamentations 3:22–23). 10710 Marriottsville Rd, Randallstown, MD 21133. All are welcome.",
    dateLabel: "July 17, 2027", timeLabel: "Time to be announced", month: "JUL", day: "17",
    startLocal: "20270717T000000", endLocal: "20270717T235900",
    navLabel: "25th Anniversary",
  },
];

export const CACNA_LOCATION = "CAC Village, Blue Ridge Summit, PA";

export const weeklyServices: ChurchEvent[] = [
  {
    id: "sunday-service",
    title: "Sunday Worship",
    desc: "Our main gathering — Spirit-led worship and biblical teaching, onsite and online.",
    dateLabel: "Every Sunday", timeLabel: "10:30 AM ET",
    startLocal: "20260628T103000", endLocal: "20260628T123000", recurDay: "SU",
  },
  {
    id: "bible-study",
    title: "Wednesday Bible Study",
    desc: "Mid-week scriptural teaching to ground the week in the Word. Join online from anywhere.",
    dateLabel: "Every Wednesday", timeLabel: "7:00 PM ET",
    startLocal: "20260624T190000", endLocal: "20260624T203000", recurDay: "WE",
  },
  {
    id: "wakati-itusile",
    title: "Wakati Itusile",
    desc: "High-energy Yoruba worship in our mother tongue. Online.",
    dateLabel: "Every Friday", timeLabel: "7:00 PM ET",
    startLocal: "20260626T190000", endLocal: "20260626T203000", recurDay: "FR",
  },
];

export const monthlyServices: ChurchEvent[] = [
  {
    id: "bdcc-youth-fellowship",
    title: "BDCC Youth Fellowship",
    desc: "A monthly gathering of the next generation — worship, the Word, and real conversation. On Zoom from anywhere.",
    dateLabel: "Every 3rd Saturday", timeLabel: "7:00 PM ET",
    startLocal: "20260620T190000", endLocal: "20260620T203000",
    recurMonthly: "3SA",
  },
  {
    id: "bdcc-monthly-prayer",
    title: "BDCC Monthly Prayer Meeting",
    desc: "The whole house in agreement — intercession, worship, and waiting on the Lord together. Onsite and online.",
    dateLabel: "Every 3rd Friday", timeLabel: "7:00 PM ET",
    startLocal: "20260619T190000", endLocal: "20260619T210000",
    recurMonthly: "3FR",
  },
  {
    id: "monthly-fasting-prayer",
    title: "3 Days Monthly Fasting & Prayer",
    desc: "A monthly reset for the whole house — three days of fasting and prayer. Daily 5:00–5:30 AM and 3:00–4:00 PM on the conference line, and a 7:00 PM Zoom service. December 29–31, 2026 closes into the Crossover Night, 9:00 PM in the church sanctuary. This month's theme: “Oh! Lord, act for the sake of your name.” Conference Line: 857-216-6700, code 531312 · Zoom ID: 846 3538 8414, passcode 351844.",
    dateLabel: "Last 3 days of every month", timeLabel: "5:00–5:30 AM & 3:00–4:00 PM ET",
    startLocal: "20261229T050000", endLocal: "20261231T220000",
  },
  {
    id: "crossover-service",
    title: "Cross Over Service",
    desc: "Crossing into the new month with the family — a late-night service of thanksgiving, prayer, and prophecy.",
    dateLabel: "Last day of every month", timeLabel: "9:00 PM ET",
    startLocal: "20260630T210000", endLocal: "20260701T000000",
    recurMonthly: "-1",
  },
];

export interface AnnualMoment {
  id: string;
  title: string;
  when: string;
  desc: string;
  /** Brief homepage copy; full details remain in desc. */
  summary?: string;
  locationLabel?: string;
}

export const annualMoments: AnnualMoment[] = [
  { id: "macedonia-outreach", title: "Macedonia Outreach", when: "Annually", desc: "An annual mission to forgotten rural ministers in hard-to-reach and unreachable places — carrying the gospel where most cannot go. Follow the journey: @macedonia.outreach on Instagram." },
  { id: "church-anniversary", title: "Church Anniversary", when: "July — 25 years on July 17, 2027", desc: "Celebrating God’s faithfulness to the Baltimore-Maryland DCC since 2002. Our 25th is on July 17, 2027; in other years the date is announced from the pulpit." },
  { id: "graduation-sunday", title: "Graduation Ceremony", when: "August — annually", desc: "Honoring the graduates of our family — high school, college, and beyond. Date set fresh each year." },
  { id: "mothers-day", title: "Mother’s Day Sunday", when: "2nd Sunday of May", desc: "A Sunday set apart to celebrate and pray over every mother in the house." },
  { id: "fathers-day", title: "Father’s Day Sunday", when: "3rd Sunday of June", desc: "A Sunday set apart to honor the fathers of the Salvation Center family." },
  { id: "womens-day", title: "Women’s Day", when: "Annually — date to be announced", desc: "A special service celebrating the women of the Salvation Center." },
  { id: "pastor-appreciation", title: "Pastor Appreciation", when: "Annually — date to be announced", desc: "A moment as a family to thank God for the shepherds He has given us." },
];

function recurRule(ev: ChurchEvent): string | null {
  if (ev.recurDay) return `RRULE:FREQ=WEEKLY;BYDAY=${ev.recurDay}`;
  if (ev.recurMonthly === "-1") return "RRULE:FREQ=MONTHLY;BYMONTHDAY=-1";
  if (ev.recurMonthly) return `RRULE:FREQ=MONTHLY;BYDAY=${ev.recurMonthly}`;
  return null;
}

/** One-click Google Calendar template URL (timezone-correct via ctz). */
export function googleCalUrl(ev: ChurchEvent): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title,
    dates: `${ev.startLocal}/${ev.endLocal}`,
    details: ev.desc,
    location: LOCATION,
    ctz: TZ,
  });
  let url = `https://calendar.google.com/calendar/render?${params.toString()}`;
  const rule = recurRule(ev);
  if (rule) url += `&recur=${encodeURIComponent(rule)}`;
  return url;
}

/** Downloadable .ics (Apple Calendar / Outlook) as a data URI — no backend needed. */
export function icsDataUri(ev: ChurchEvent): string {
  const rule = recurRule(ev);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CAC Salvation Center//Events//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${ev.id}@cacsalvationcenter.org`,
    "DTSTAMP:20260101T000000Z",
    `DTSTART;TZID=${TZ}:${ev.startLocal}`,
    `DTEND;TZID=${TZ}:${ev.endLocal}`,
    ...(rule ? [rule] : []),
    `SUMMARY:${ev.title}`,
    `DESCRIPTION:${ev.desc}`,
    `LOCATION:${LOCATION}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`;
}
