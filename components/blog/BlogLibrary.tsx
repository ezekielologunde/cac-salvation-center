"use client";

import { useDeferredValue, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { EntryRow } from "@/components/blog/EntryRow";
import type { BlogEntry, EntryKind } from "@/lib/blogIndex";
import styles from "@/app/blog/blog.module.css";

const PAGE = 20;

const KINDS: { value: EntryKind | "all"; label: string }[] = [
  { value: "all", label: "Everything" },
  { value: "sermon", label: "Sermons" },
  { value: "devotional", label: "Devotionals" },
  { value: "study", label: "Bible studies" },
  { value: "news", label: "Church news" },
  { value: "ilorin", label: "From Ilorin" },
];

// Curly quotes, dashes and accents should not stop a search from matching.
const plain = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f’']/g, "").replace(/[–—]/g, "-").toLowerCase().replace(/\bpsalms\b/g, "psalm");

// "psalm 23" is one term, so it does not match Psalm 130 or John 4:23. Words match from their start.
const matchers = (q: string) =>
  (plain(q).match(/(?:[1-3] )?[a-z]+ \d+(?::\d+)?|[^\s,.;()]+/g) ?? []).map(
    (t) => new RegExp(`(?<![a-z0-9])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}${/\d$/.test(t) ? "(?!\\d)" : ""}`),
  );

// The filters live in the address, so Back returns to the same results and a search can be shared.
const CHANGED = "blog-filter";
const subscribe = (notify: () => void) => {
  window.addEventListener(CHANGED, notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener(CHANGED, notify);
    window.removeEventListener("popstate", notify);
  };
};
const setFilters = (next: Record<string, string>) => {
  const p = new URLSearchParams(window.location.search);
  p.delete("n");
  for (const [k, v] of Object.entries(next)) {
    if (v) p.set(k, v);
    else p.delete(k);
  }
  const qs = p.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  window.dispatchEvent(new Event(CHANGED));
};

export function BlogLibrary({ entries, above, children }: { entries: BlogEntry[]; above: string[]; children: ReactNode }) {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const params = new URLSearchParams(search);
  const query = params.get("q") ?? "";
  const kind = params.get("type") ?? "all";
  const by = params.get("by") ?? "";
  const shown = Math.max(PAGE, Number(params.get("n")) || 0);
  const words = useDeferredValue(query);

  const haystack = useMemo(() => entries.map((e) => plain(`${e.title} ${e.by ?? ""} ${e.texts ?? ""} ${e.about}`)), [entries]);
  const preachers = useMemo(() => {
    const n = new Map<string, number>();
    for (const e of entries) if (e.by) n.set(e.by, (n.get(e.by) ?? 0) + 1);
    return [...n].sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
  }, [entries]);

  const found = useMemo(() => {
    const terms = matchers(words);
    return entries.filter(
      (e, i) => (kind === "all" || e.kind === kind) && (!by || e.by === by) && terms.every((t) => t.test(haystack[i])),
    );
  }, [entries, haystack, words, kind, by]);

  // The magazine pages (children) show until someone searches or picks a section; the list then
  // leaves out the stories already on them.
  const browsing = !query && !by && kind === "all";
  const rows = browsing ? found.filter((e) => !above.includes(e.href)) : found;

  return (
    <>
      <div className={styles.toolbar}>
      <div className={styles.chips} role="group" aria-label="Show">
        {KINDS.map((k) => (
          <button key={k.value} type="button" className={styles.chip} aria-pressed={kind === k.value} onClick={() => setFilters({ type: k.value === "all" ? "" : k.value })}>
            {k.label}
          </button>
        ))}
      </div>
      <div className={styles.controls} role="search">
        <label>
          <span>Search</span>
          <input type="search" value={query} placeholder="Topic or Bible passage" onChange={(e) => setFilters({ q: e.target.value })} />
        </label>
        <label>
          <span>Preacher</span>
          <select value={by} onChange={(e) => setFilters({ by: e.target.value })}>
            <option value="">All preachers</option>
            {preachers.map(([name, n]) => (
              <option key={name} value={name}>{`${name} (${n})`}</option>
            ))}
          </select>
        </label>
      </div>
      </div>
      <div hidden={!browsing}>{children}</div>
      {browsing ? (
        <h2 className={styles.keep}>Keep reading</h2>
      ) : (
      <p className={styles.count} role="status">
        {found.length === 1 ? "1 article" : `${found.length} articles`}
      </p>
      )}
      {found.length === 0 && (
        <p className={styles.meta}>
          Nothing matches that.{" "}
          <button type="button" className={styles.chip} onClick={() => setFilters({ q: "", type: "", by: "" })}>Clear the search</button>
        </p>
      )}
      <ul className={`${styles.list} ${styles.results}`}>
        {rows.slice(0, shown).map((e) => (
          <li key={e.href}>
            <EntryRow entry={e} />
          </li>
        ))}
      </ul>
      {rows.length > shown && (
        <button type="button" className={styles.button} onClick={() => setFilters({ n: String(shown + PAGE) })}>
          Show more
        </button>
      )}
    </>
  );
}
