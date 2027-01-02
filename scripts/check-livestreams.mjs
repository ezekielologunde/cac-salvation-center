// Checks how the Watch page reads and groups the channel's livestreams:
//
//   node scripts/check-livestreams.mjs
//
// Node 24 strips TypeScript types natively. Exits 1 if any check fails.
import { readFileSync } from "node:fs";

const { parseStreamsPage, groupServices, formatLength, parseClock } = await import("../lib/livestreams.ts");

let failures = 0;
function check(name, ok) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) failures++;
}

const card = (contentId, title, badge, when) => ({
  lockupViewModel: {
    contentId,
    contentImage: { thumbnailViewModel: { overlays: [{ badges: [{ thumbnailBadgeViewModel: { text: badge } }] }] } },
    metadata: {
      lockupMetadataViewModel: {
        title: { content: title },
        metadata: { rows: [{ metadataParts: [{ accessibilityLabel: "74 views" }, { accessibilityLabel: when }] }] },
      },
    },
  },
});
const page = (...cards) => `<script>var ytInitialData = ${JSON.stringify({ tabs: [{ items: cards }] })};</script>`;

const streams = parseStreamsPage(page(
  card("upcoming001", "Next Sunday", "Upcoming", "Scheduled for 1/10/27"),
  card("livenow0001", "Happy Sunday!", "LIVE", "12 watching"),
  card("crossover01", "Crossover Service!", "6:32", "Streamed 1 day ago"),
  card("crossover02", "Crossover Service!", "1:16:15", "Streamed 2 days ago"),
  card("sunday00001", "Happy Sunday!", "49:37", "Streamed 6 days ago"),
  card("sunday00002", "Happy Sunday!", "55:00", "Streamed 13 days ago"),
));
check("scheduled streams are left out", !streams.some((s) => s.id === "upcoming001"));
check("a stream on air is marked live", streams[0]?.id === "livenow0001" && streams[0].live);
check("length and date are read", streams[1]?.seconds === 392 && streams[1].when === "Streamed 1 day ago");

const services = groupServices(streams);
check("a live stream is not listed as a past service", !services.some((s) => s.live));
check("a restarted service is one entry, led by its longest part",
  services[0]?.id === "crossover02" && services[0].otherParts.length === 1 && services[0].otherParts[0].id === "crossover01");
check("the same title a week apart stays two services",
  services.length === 3 && services[1].id === "sunday00001" && services[2].id === "sunday00002");

check("a page without the data gives an empty list", parseStreamsPage("<html>Before you continue</html>").length === 0);
check("broken data gives an empty list", parseStreamsPage("<script>var ytInitialData = {oops};</script>").length === 0);
check("clock times", parseClock("1:16:15") === 4575 && parseClock("LIVE") === null);
check("lengths read naturally", formatLength(4575) === "1 h 16 min" && formatLength(3600) === "1 h" && formatLength(20) === "1 min" && formatLength(0) === "");

const source = readFileSync(new URL("../lib/sermons.ts", import.meta.url), "utf8") + readFileSync(new URL("../app/online/page.tsx", import.meta.url), "utf8");
check("no fixed video is ever offered as the latest service", !/RTfTTF8zoz0|-Sr681xHLW0|xIZBd9UYIDw/.test(source));

console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
