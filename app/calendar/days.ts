import { monthlyServices, weeklyServices, type ChurchEvent } from "@/lib/events";

export type Kind = "special" | "weekly" | "monthly" | "daily";
export type Item = { kind: Kind; title: string; time: string; text: string; ev?: ChurchEvent };

const DOW = { SU: 0, WE: 3, FR: 5 } as const;
const pad = (n: number) => String(n).padStart(2, "0");
export const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

/** Everything on one day, from `specials` and the regular services. `m` is 0 for January. */
export function onDay(specials: ChurchEvent[], y: number, m: number, d: number): Item[] {
  const key = `${y}${pad(m + 1)}${pad(d)}`, dow = new Date(Date.UTC(y, m, d)).getUTCDay(), last = lastDay(y, m), third = d > 14 && d < 22;
  const item = (kind: Kind) => (ev: ChurchEvent): Item => ({ kind, title: ev.title, time: ev.timeLabel, text: ev.summary ?? ev.desc, ev });
  return [
    ...specials.filter((e) => !e.datesTbc && key >= e.startLocal.slice(0, 8) && key <= e.endLocal.slice(0, 8)).sort((a, b) => Number(!!b.lead) - Number(!!a.lead)).map(item("special")),
    ...weeklyServices.filter((e) => e.recurDay && DOW[e.recurDay] === dow).map(item("weekly")),
    ...monthlyServices.filter((e) =>
      e.recurMonthly === "3SA" ? dow === 6 && third
      : e.recurMonthly === "3FR" ? dow === 5 && third
      : e.recurMonthly === "-1" ? d === last
      : e.id === "monthly-fasting-prayer" && d > last - 3).map(item("monthly")),
    { kind: "daily", title: "Morning Prayer Line", time: "5:00 AM ET", text: "Call (857) 216-6700, code 531312." },
  ];
}
