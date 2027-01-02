// Checks content that goes stale with the calendar: the year's Watchword and
// Daily Confession, footer years, the blog's event box, the 2026 convention page:
//
//   node scripts/check-yearly-content.mjs
//
// Node 24 strips TypeScript types natively. Exits 1 if any check fails.
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

// lib/events.ts imports through the "@/" alias, which Node does not know.
registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href : specifier, context),
});
const { nextLinkedEvent, specialEvents } = await import("../lib/events.ts");

let failures = 0;
function check(name, ok) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) failures++;
}

// Watchword and Daily Confession.
const devotional = read("app/devotional/page.tsx");
for (const [file, src] of [["Watchword.tsx", read("components/sections/Watchword.tsx")], ["/devotional", devotional]]) {
  check(`${file} shows Psalm 119:17 as our 2027 Watchword`,
    src.includes("Our 2027 Watchword") && src.includes("Psalm 119:17 · NKJV")
    && src.includes("“Deal bountifully with Your servant, that I may live and keep Your word.”")
    && src.includes("“Fi ọpọlọpọ ba iranṣẹ rẹ ṣe, ki emi ki o le wa laaye, ki emi ki o le ma pa ọrọ rẹ mọ.”"));
  check(`${file} has no 2026 Watchword or "announced" wording left`, !/119:18|2026 Watchword|Announced for/i.test(src));
}
check("/devotional has the 2027 confession",
  devotional.includes("2027 is my year of divine favor and supernatural elevation.")
  && devotional.includes("Exodus 33:14") && devotional.includes("In Jesus’ mighty name, Amen."));

check("/about shows the 2027 theme",
  read("app/about/page.tsx").includes("<Watchword />") &&
  /Our 2027 theme[\s\S]*Your Year of Divine Favor and Supernatural Elevation[\s\S]*Psalm 75:6–7/.test(read("components/sections/Watchword.tsx")));

// Footer years.
for (const f of ["components/sections/FooterExperience.tsx", "components/ilorin/IlorinChrome.tsx", "app/salvationcity/page.tsx"]) {
  check(`${f} copyright year is not hard-coded`, /© <CurrentYear \/>/.test(read(f)) && !/© \d{4}/.test(read(f)));
}

// The blog's "Upcoming Event" box.
const at = (iso, events = specialEvents) => {
  const realNow = Date.now;
  Date.now = () => Date.parse(iso);
  try { return nextLinkedEvent(events); } finally { Date.now = realNow; }
};
check("on Jan 1, 2027 the next linked event is the Ministers Retreat", at("2027-01-01T12:00:00Z")?.id === "ministers-retreat-2027");
check("once that is over it is the pilgrimage", at("2027-04-01T12:00:00Z")?.id === "holy-land-pilgrimage-2026");
check("no linked event once all are past", at("2030-01-01T12:00:00Z") === undefined);
check("an upcoming event without a link is skipped",
  at("2027-01-01T12:00:00Z", specialEvents.filter((e) => !e.href)) === undefined);
const blog = read("app/blog/page.tsx");
check("blog box uses nextLinkedEvent and hides when there is none",
  /const ev = nextLinkedEvent\(specialEvents\);\s+if \(!ev\) return null;/.test(blog));

// The 2026 convention page must not sell a past event.
const c26 = read("app/events/cacna-2026/page.tsx");
check("2026 convention: early-registration copy only while upcoming",
  /\{isPast\s+\? "Registration rates for the 2026 convention\. Children attended completely free\."\s+: "Rates rise/.test(c26)
  && /\{!isPast && <><strong[^\n]*Book your hotel early/.test(c26));
check("2026 convention: carpooling copy only while upcoming",
  /\{!isPast && \(\s+<p [^\n]*\s+Carpooling from Randallstown/.test(c26)
  && /\{l\.detail\}\{!isPast && l\.upcomingNote/.test(c26));

if (failures) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log("\nAll checks passed");
