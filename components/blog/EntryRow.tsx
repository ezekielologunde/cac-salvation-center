import Link from "next/link";
import type { BlogEntry, EntryKind } from "@/lib/blogIndex";
import styles from "@/app/blog/blog.module.css";

export const KIND_LABEL: Record<EntryKind, string> = {
  sermon: "Sermon",
  devotional: "Devotional",
  study: "Bible study",
  news: "Church news",
  ilorin: "From Ilorin",
};

export const entryMeta = (e: BlogEntry) => `${e.by ?? KIND_LABEL[e.kind]} · ${e.date}`;

export function EntryRow({ entry, excerpt }: { entry: BlogEntry; excerpt?: string }) {
  return (
    // No prefetch: with this many links on screen it would download every article.
    <Link className={styles.row} href={entry.href} prefetch={false}>
      <h3>{entry.title}</h3>
      {excerpt && <p>{excerpt}</p>}
      <span className={styles.meta}>{entryMeta(entry)}</span>
    </Link>
  );
}
