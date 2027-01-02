// Turns the channel's public "Live" tab into a list of services. YouTube
// embeds the tab's data as JSON (`ytInitialData`), so no API key is needed.

export interface Stream {
  id: string;
  title: string;
  /** ISO date, when the source gives one. */
  published: string;
  /** YouTube's own wording, e.g. "Streamed 5 days ago". */
  when: string;
  /** Length in seconds; 0 when unknown. */
  seconds: number;
  live: boolean;
}

/** One service. A stream that dropped and restarted leaves several parts. */
export interface Service extends Stream {
  otherParts: { id: string; seconds: number }[];
}

type Json = { [key: string]: Json } | Json[] | string | number | boolean | null | undefined;

function at(node: Json, ...path: (string | number)[]): Json {
  let cur: Json = node;
  for (const key of path) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as { [k: string]: Json })[key];
  }
  return cur;
}

/** Every value stored under `key`, anywhere in the tree, in page order. */
function collect(node: Json, key: string, out: Json[] = []): Json[] {
  if (Array.isArray(node)) {
    for (const item of node) collect(item, key, out);
  } else if (node !== null && typeof node === "object") {
    for (const [k, value] of Object.entries(node)) {
      if (k === key) out.push(value);
      else collect(value, key, out);
    }
  }
  return out;
}

/** "1:16:15" → 4575. Anything that is not a clock time → null. */
export function parseClock(text: string): number | null {
  if (!/^\d+(:\d{2}){1,2}$/.test(text)) return null;
  return text.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

/** Finished and current streams on the Live tab, newest first. */
export function parseStreamsPage(html: string): Stream[] {
  const raw = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/)?.[1];
  if (!raw) return [];
  let data: Json;
  try {
    data = JSON.parse(raw) as Json;
  } catch {
    return [];
  }

  const streams: Stream[] = [];
  for (const card of collect(data, "lockupViewModel")) {
    const id = at(card, "contentId");
    const title = at(card, "metadata", "lockupMetadataViewModel", "title", "content");
    if (typeof id !== "string" || !/^[\w-]{11}$/.test(id) || typeof title !== "string") continue;

    const badges = collect(at(card, "contentImage"), "thumbnailBadgeViewModel").map((b) => String(at(b, "text") ?? ""));
    const seconds = badges.map(parseClock).find((s) => s !== null) ?? 0;
    const live = badges.some((b) => b.trim().toUpperCase() === "LIVE");
    // No length and not live: a stream that is only scheduled.
    if (!seconds && !live) continue;

    const when = collect(at(card, "metadata"), "metadataParts")
      .flat()
      .map((p) => String(at(p as Json, "accessibilityLabel") ?? ""))
      .find((label) => /^Streamed /.test(label)) ?? "";
    streams.push({ id, title: title.trim(), published: "", when, seconds, live });
  }
  return streams;
}

const DAY = 86_400_000;
const sameTitle = (a: Stream, b: Stream) => a.title.trim().toLowerCase() === b.title.trim().toLowerCase();

/** Whole days since the stream, from "Streamed 5 days ago"; null when vaguer. */
function daysAgo(when: string): number | null {
  if (/ (second|minute|hour)s? ago$/.test(when)) return 0;
  const days = when.match(/ (\d+) days? ago$/)?.[1];
  return days ? Number(days) : null;
}

/** Two streams with one title are one service only if they are also close in
 *  time; "Happy Sunday!" two weeks running stays two services. */
function sameDate(a: Stream, b: Stream): boolean {
  if (a.published && b.published) return Math.abs(Date.parse(a.published) - Date.parse(b.published)) <= 2 * DAY;
  const [x, y] = [daysAgo(a.when), daysAgo(b.when)];
  if (x !== null && y !== null) return Math.abs(x - y) <= 1;
  return a.when === b.when;
}

/** Joins the parts of each service and leads with the longest one. Live
 *  streams are left out; the page features those separately. */
export function groupServices(streams: Stream[]): Service[] {
  const groups: Stream[][] = [];
  for (const stream of streams) {
    if (stream.live) continue;
    const group = groups[groups.length - 1];
    if (group && sameTitle(group[0], stream) && sameDate(group[0], stream)) group.push(stream);
    else groups.push([stream]);
  }
  return groups.map((parts) => {
    const [main, ...rest] = [...parts].sort((a, b) => b.seconds - a.seconds);
    return { ...main, otherParts: rest.map(({ id, seconds }) => ({ id, seconds })) };
  });
}

/** 4575 → "1 h 16 min". Empty when the length is unknown. */
export function formatLength(seconds: number): string {
  if (!seconds) return "";
  const minutes = Math.max(1, Math.round(seconds / 60));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h ? `${h} h` : "", m ? `${m} min` : ""].filter(Boolean).join(" ");
}
