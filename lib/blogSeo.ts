// Small SEO helpers shared by the main blog and the Ilorin sermon pages.

const BOOKS =
  "(?:[1-3] ?)?(?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation)";
const SCRIPTURE_RE = new RegExp(`\\b${BOOKS}\\s+\\d{1,3}(?::\\d{1,3}(?:[–-]\\d{1,3})?)?`, "g");

/** Bible references found in free text ("Luke 18:1", "1 Thessalonians 5:16-17"), de-duplicated. */
export function scriptureRefs(...texts: string[]): string[] {
  const found = new Set<string>();
  for (const t of texts) for (const m of t.match(SCRIPTURE_RE) ?? []) found.add(m.replace(/\s+/g, " ").trim());
  return [...found];
}

export function xmlEscape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export interface FeedItem {
  title: string;
  url: string;
  description: string;
  dateIso: string;
  category?: string;
}

/** RSS 2.0 document. Items are emitted in the order given. */
export function buildRss(opts: { title: string; link: string; description: string; selfUrl: string; items: FeedItem[] }): string {
  const items = opts.items
    .map((i) => {
      const d = new Date(i.dateIso);
      const pub = Number.isNaN(d.getTime()) ? "" : `<pubDate>${d.toUTCString()}</pubDate>`;
      return `<item><title>${xmlEscape(i.title)}</title><link>${xmlEscape(i.url)}</link><guid isPermaLink="true">${xmlEscape(i.url)}</guid>${pub}${
        i.category ? `<category>${xmlEscape(i.category)}</category>` : ""
      }<description>${xmlEscape(i.description)}</description></item>`;
    })
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xmlEscape(
    opts.title
  )}</title><link>${xmlEscape(opts.link)}</link><description>${xmlEscape(opts.description)}</description><language>en</language><atom:link href="${xmlEscape(
    opts.selfUrl
  )}" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;
}

export const RSS_HEADERS = {
  "Content-Type": "application/rss+xml; charset=utf-8",
  "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
} as const;

/** Posts that are word-for-word the same on cacna.org, the main home for the
 *  shared Bible studies (Christ Apostolic Church North America). Google is told
 *  that copy is the original, so this site does not compete with it; the posts
 *  stay here for our own readers. Only posts long enough to be indexed on
 *  cacna.org are listed, because a canonical must point at an indexable page. */
export const CACNA_ORG_CANONICAL_SLUGS: ReadonlySet<string> = new Set([
  "aarons-staff-blossoms",
  "balaams-blessings",
  "consequences-of-complaints",
  "endure-till-the-end",
  "israels-fear-and-rebellion",
  "leadership-transition-and-inheritance",
  "miriams-rebellion",
  "offerings-for-the-festivals",
  "offerings-from-the-tribal-leaders",
  "offerings-ordinance-and-korahs-rebellion",
  "purity-and-restitution",
  "the-red-heifer-and-purification-laws",
  "the-twelve-spies",
  "trusting-gods-provision-and-responding-to-his-discipline",
]);

/** The canonical URL for a blog post: cacna.org for the shared studies, otherwise this site's own path. */
export function blogCanonical(slug: string): string {
  return CACNA_ORG_CANONICAL_SLUGS.has(slug) ? `https://cacna.org/blog/${slug}` : `/blog/${slug}`;
}
