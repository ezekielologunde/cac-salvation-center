/** The church's Zoom room, used for every service. */
export const ZOOM_URL = "https://us02web.zoom.us/j/84635388414?pwd=UlNHRUU4VWdXNjdEMmhsaHZDUXYzdz09";

/** Weekly services, in minutes after midnight Eastern Time. `opens` is when the Zoom room is worth joining. */
const SERVICES = [
  { day: 0, name: "Sunday Worship", opens: 10 * 60 + 15, ends: 13 * 60 },
  { day: 3, name: "Bible Study", opens: 18 * 60 + 45, ends: 20 * 60 + 30 },
  { day: 5, name: "Wakati Itusile", opens: 18 * 60 + 45, ends: 20 * 60 + 30 },
];

const ET = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York", hourCycle: "h23", weekday: "short",
  year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric",
});

function eastern(now: Date) {
  const p = Object.fromEntries(ET.formatToParts(now).map((x) => [x.type, x.value]));
  const date = new Date(Date.UTC(+p.year, +p.month - 1, +p.day));
  return { date, day: date.getUTCDay(), minutes: +p.hour * 60 + +p.minute };
}

/** The service on now (or about to start), wherever the visitor is. */
export function serviceOn(now: Date): string | null {
  const { day, minutes } = eastern(now);
  return SERVICES.find((s) => s.day === day && minutes >= s.opens && minutes < s.ends)?.name ?? null;
}

/** "January 3": the coming Sunday, which is today until the service ends. */
export function comingSunday(now: Date): string {
  const { date, day, minutes } = eastern(now);
  const ahead = day === 0 && minutes >= SERVICES[0].ends ? 7 : (7 - day) % 7;
  date.setUTCDate(date.getUTCDate() + ahead);
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
}
