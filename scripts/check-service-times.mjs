// Checks when "Watch Live" opens Zoom, and which Sunday the homepage names:
//
//   node scripts/check-service-times.mjs
//
// Node 24 strips TypeScript types natively. Exits 1 if any check fails.
import { comingSunday, serviceOn } from "../lib/serviceTimes.ts";

let failures = 0;
function check(name, got, want) {
  const ok = got === want;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : ` (got ${got})`}`);
  if (!ok) failures++;
}
const at = (iso) => new Date(iso);

// Winter: Eastern is UTC-5.
check("Sunday 10:14 AM is too early", serviceOn(at("2027-01-03T15:14:00Z")), null);
check("Sunday 10:15 AM opens the room", serviceOn(at("2027-01-03T15:15:00Z")), "Sunday Worship");
check("Sunday 1:00 PM is over", serviceOn(at("2027-01-03T18:00:00Z")), null);
check("Wednesday 7 PM is Bible Study, though already Thursday in UTC", serviceOn(at("2027-01-07T00:00:00Z")), "Bible Study");
check("Friday 7 PM is Wakati Itusile", serviceOn(at("2027-01-09T00:00:00Z")), "Wakati Itusile");
check("Saturday has no service", serviceOn(at("2027-01-02T15:30:00Z")), null);
// Summer: Eastern is UTC-4.
check("Sunday 10:30 AM in July", serviceOn(at("2027-07-18T14:30:00Z")), "Sunday Worship");
check("Sunday 9:30 AM in July is too early", serviceOn(at("2027-07-18T13:30:00Z")), null);

check("on Saturday the coming Sunday is tomorrow", comingSunday(at("2027-01-02T15:00:00Z")), "January 3");
check("during the service it is today", comingSunday(at("2027-01-03T16:00:00Z")), "January 3");
check("after the service it is next week", comingSunday(at("2027-01-03T18:00:00Z")), "January 10");
check("Sunday night, already Monday in UTC, is next week", comingSunday(at("2027-01-04T03:00:00Z")), "January 10");
check("across a month end", comingSunday(at("2027-01-26T15:00:00Z")), "January 31");

process.exit(failures ? 1 : 0);
