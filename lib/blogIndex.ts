import { POSTS, type BlogPost } from "@/lib/blog";
import { fetchDbPosts } from "@/lib/blogFeed";
import { ILORIN_SERMONS_BY_DATE_DESC } from "@/lib/ilorinSermons";
import { SITE } from "@/lib/site";

export type EntryKind = "sermon" | "devotional" | "study" | "news" | "ilorin";

/** One line in the blog library. Kept small: the whole list is sent to the browser for search. */
export interface BlogEntry {
  href: string;
  title: string;
  date: string;
  kind: EntryKind;
  /** The preacher, when known. */
  by?: string;
  /** Bible passages, so a search for "Psalm 23" finds the message. */
  texts?: string;
  /** The summary, so a search by topic works. */
  about: string;
}

const KIND: Record<BlogPost["category"], EntryKind> = {
  Sermon: "sermon",
  Devotional: "devotional",
  "Ministry Update": "news",
  "Event Spotlight": "news",
  Reflection: "study",
};

const byDateDesc = (a: { dateIso: string }, b: { dateIso: string }) =>
  a.dateIso < b.dateIso ? 1 : a.dateIso > b.dateIso ? -1 : 0;

/** Every post once, newest first. Some slugs are saved twice; the first copy, with code before
 *  Supabase, is the one the article page shows. */
export async function allPosts(): Promise<BlogPost[]> {
  const bySlug = new Map<string, BlogPost>();
  for (const p of [...POSTS, ...(await fetchDbPosts())]) if (!bySlug.has(p.slug)) bySlug.set(p.slug, p);
  return [...bySlug.values()].sort(byDateDesc);
}

export function postEntry(p: BlogPost): BlogEntry {
  return {
    href: `/blog/${p.slug}`,
    title: p.title,
    date: p.date,
    kind: KIND[p.category],
    by: p.sermon && p.sermon.preacher !== SITE.name ? p.sermon.preacher : undefined,
    texts: p.sermon?.texts || undefined,
    about: p.excerpt,
  };
}

/** Posts and Ilorin messages together, newest first. */
export function libraryEntries(posts: BlogPost[]): BlogEntry[] {
  const ilorin = ILORIN_SERMONS_BY_DATE_DESC.map((s) => ({
    dateIso: s.dateIso,
    entry: { href: `/ilorin/blog/${s.slug}`, title: s.topic, date: s.date, kind: "ilorin", by: s.minister, texts: s.texts, about: s.excerpt } satisfies BlogEntry,
  }));
  return [...posts.map((p) => ({ dateIso: p.dateIso, entry: postEntry(p) })), ...ilorin].sort(byDateDesc).map((x) => x.entry);
}
