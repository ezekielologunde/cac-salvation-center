import { groupServices, parseStreamsPage, type Service, type Stream } from "@/lib/livestreams";

const CHANNEL_ID = "UCoogH4HuVXSn4okSpRlsDQA";
/** The channel's Live tab, for people. */
export const STREAMS_URL = `https://www.youtube.com/channel/${CHANNEL_ID}/streams`;
/** YouTube's automatic playlist of the channel's livestreams, newest first. */
export const STREAMS_PLAYLIST_ID = CHANNEL_ID.replace(/^UC/, "UULV");

function decodeXml(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

async function fromStreamsPage(): Promise<Stream[]> {
  const res = await fetch(STREAMS_URL, {
    headers: { "Accept-Language": "en-US,en;q=0.9", "User-Agent": "Mozilla/5.0" },
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(10_000),
  });
  return res.ok ? parseStreamsPage(await res.text()) : [];
}

type SearchItem = { id: { videoId: string }; snippet: { title: string; publishedAt?: string } };

async function search(eventType: "live" | "completed", limit: number, revalidate: number): Promise<Stream[]> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return [];
  const url =
    `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${CHANNEL_ID}&type=video` +
    `&eventType=${eventType}&order=date&maxResults=${limit}&key=${encodeURIComponent(key)}`;
  const res = await fetch(url, { next: { revalidate }, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) return [];
  const data = await res.json() as { items?: SearchItem[] };
  return (data.items ?? []).map((item) => ({
    id: item.id.videoId,
    title: decodeXml(item.snippet.title),
    published: item.snippet.publishedAt ?? "",
    when: "",
    seconds: 0,
    live: eventType === "live",
  }));
}

async function fromFeed(): Promise<Stream[]> {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${STREAMS_PLAYLIST_ID}`, {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) return [];
  const streams: Stream[] = [];
  for (const entry of (await res.text()).split("<entry>").slice(1)) {
    const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
    const title = entry.match(/<title>([^<]*)<\/title>/)?.[1];
    const published = entry.match(/<published>([^<]+)<\/published>/)?.[1] ?? "";
    if (id && title) streams.push({ id, title: decodeXml(title), published, when: "", seconds: 0, live: false });
  }
  return streams;
}

const orNone = (source: Promise<Stream[]>) => source.catch((): Stream[] => []);

/** The stream on air now, if any, and the most recent services. Both are
 *  empty when YouTube cannot be read; there is no fixed list to fall back to,
 *  because an old video must never be shown as the latest service. */
export async function getLivestreams(limit: number): Promise<{ live: Stream | null; services: Service[] }> {
  let streams = await orNone(fromStreamsPage());
  if (!streams.length) {
    const [onAir, past] = await Promise.all([orNone(search("live", 1, 300)), orNone(search("completed", 25, 3600))]);
    streams = [...onAir, ...(past.length ? past : await orNone(fromFeed()))];
  }
  return { live: streams.find((s) => s.live) ?? null, services: groupServices(streams).slice(0, limit) };
}

/** "Streamed 5 days ago", or the date when that is what we have. */
export function formatStreamDate(stream: Pick<Stream, "when" | "published">): string {
  if (stream.when) return stream.when;
  const d = new Date(stream.published);
  if (Number.isNaN(d.getTime())) return "CAC Salvation Center";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" });
}
