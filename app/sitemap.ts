import type { MetadataRoute } from "next";
import { SITE_URL, ROUTES } from "@/lib/site";
import { POSTS } from "@/lib/blog";
import { CACNA_ORG_CANONICAL_SLUGS } from "@/lib/blogSeo";
import { ILORIN_SERMONS, ILORIN_SERMONS_BY_DATE_DESC } from "@/lib/ilorinSermons";
import { specialEvents } from "@/lib/events";
import { createServiceClient } from "@/lib/supabase/server";

/** startLocal is "YYYYMMDDTHHMMSS" (America/New_York wall clock) — parse the
 *  date part only, which is precise enough for a sitemap lastModified hint. */
function eventDate(startLocal: string): Date {
  return new Date(`${startLocal.slice(0, 4)}-${startLocal.slice(4, 6)}-${startLocal.slice(6, 8)}`);
}

/** Dedicated event landing pages have no separate "last edited" timestamp,
 *  but their content is tied to the event itself — so anchor lastModified to
 *  the event's own date instead of a blanket "now" on every build. */
const EVENT_LAST_MODIFIED = new Map(
  specialEvents.filter((e) => e.href).map((e) => [e.href!, eventDate(e.startLocal)])
);

/** Never advertise a lastModified in the future: for an upcoming event,
 *  EVENT_LAST_MODIFIED holds the event's own date (in the future relative
 *  to "now"), not a real edit timestamp. Google treats an implausible
 *  lastmod as untrustworthy and may distrust the rest of the sitemap, so
 *  clamp every date to build time. */
function clampToNow(d: Date, now: Date): Date {
  return d.getTime() > now.getTime() ? now : d;
}

/** Pages whose content turns over often enough to hint "weekly"; the rest are "monthly". */
const WEEKLY = new Set([
  "/",
  "/online",
  "/events",
  "/events/good-women-anniversary",
  "/events/cacna-2026",
  "/events/cacna-2027",
  "/events/cacna-50th-anniversary",
  "/calendar",
  "/devotional",
  "/bible-plan",
  "/blog",
  "/blog/all",
  "/testimonies",
]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const staticRoutes: MetadataRoute.Sitemap = ROUTES.map(({ path, priority, url }) => ({
    // Micro-sites are canonical on their subdomain; list that URL, not the
    // www path. Cross-host entries are valid here because every subdomain
    // serves this same robots.txt, which points at this sitemap.
    url: url ?? `${SITE_URL}${path === "/" ? "" : path}`,
    lastModified: EVENT_LAST_MODIFIED.has(path)
      ? clampToNow(EVENT_LAST_MODIFIED.get(path)!, lastModified)
      : lastModified,
    changeFrequency: WEEKLY.has(path) ? "weekly" : "monthly",
    priority,
  }));

  // Static blog posts (source of truth for the current blog)
  const staticBlogSlugs = new Set(POSTS.map((p) => p.slug));
  // Posts whose canonical is cacna.org are not listed here (see lib/blogSeo.ts).
  const staticBlogRoutes: MetadataRoute.Sitemap = POSTS.filter((post) => !CACNA_ORG_CANONICAL_SLUGS.has(post.slug)).map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.dateIso),
    changeFrequency: "monthly" as const,
    priority: 0.55,
  }));

  // Dynamic blog posts from Supabase (deduped against static set)
  let dynamicBlogRoutes: MetadataRoute.Sitemap = [];
  try {
    const supabase = createServiceClient();
    const { data: posts } = await supabase
      .from("blog_posts")
      .select("slug, updated_at")
      .eq("published", true);

    dynamicBlogRoutes = (posts ?? [])
      .filter((p) => !staticBlogSlugs.has(p.slug))
      .map((p) => ({
        url: `${SITE_URL}/blog/${p.slug}`,
        lastModified: new Date(p.updated_at ?? Date.now()),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      }));
  } catch {
    // Non-fatal: Supabase unavailable at build time is acceptable
  }

  // Ilorin Sunday messages: the index plus one page per message. These live on
  // www (non-root Ilorin-subdomain paths redirect there), so list the www URLs.
  const newestSermon = ILORIN_SERMONS_BY_DATE_DESC[0]?.dateIso;
  const ilorinRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/ilorin/blog`,
      lastModified: newestSermon ? clampToNow(new Date(newestSermon), lastModified) : lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    },
    ...ILORIN_SERMONS.map((s) => ({
      url: `${SITE_URL}/ilorin/blog/${s.slug}`,
      lastModified: clampToNow(new Date(s.dateIso), lastModified),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];

  return [...staticRoutes, ...staticBlogRoutes, ...dynamicBlogRoutes, ...ilorinRoutes];
}
