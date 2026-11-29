import { createClient } from "@supabase/supabase-js";
import { POSTS, type BlogPost } from "@/lib/blog";

export type DbBlogRow = {
  id: string; title: string; slug: string; excerpt: string | null;
  body: string; published_at: string | null; created_at: string;
};

export function dbPostToBlogPost(p: DbBlogRow): BlogPost {
  const date = new Date(p.published_at ?? p.created_at);
  const words = p.body.split(/\s+/).length;
  return {
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt ?? p.body.slice(0, 160) + "…",
    date: date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    dateIso: p.published_at ?? p.created_at,
    category: "Ministry Update",
    categoryColor: "#D62828",
    accent: "#D62828",
    readTime: `${Math.max(1, Math.round(words / 200))} min read`,
    body: p.body.split(/\n\n+/),
  };
}

/** Published posts from Supabase. Non-fatal: returns [] if the DB is unreachable
 *  (e.g. Preview deployments without production credentials). */
export async function fetchDbPosts(): Promise<BlogPost[]> {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data } = await supabase
      .from("blog_posts")
      .select("id, title, slug, excerpt, body, published_at, created_at")
      .eq("published", true)
      .order("published_at", { ascending: false });
    return (data ?? []).map(dbPostToBlogPost);
  } catch {
    return [];
  }
}

/** One post by slug: the static list first, then Supabase. Used by the post page
 *  and its social-image routes so both resolve a slug the same way. */
export async function resolvePost(slug: string): Promise<BlogPost | null> {
  const staticPost = POSTS.find((p) => p.slug === slug);
  if (staticPost) return staticPost;
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data } = await supabase
      .from("blog_posts")
      .select("id, title, slug, excerpt, body, published_at, created_at")
      .eq("slug", slug)
      .eq("published", true)
      .single();
    return data ? dbPostToBlogPost(data) : null;
  } catch {
    return null;
  }
}

const byDateDesc = (a: BlogPost, b: BlogPost) =>
  a.dateIso < b.dateIso ? 1 : a.dateIso > b.dateIso ? -1 : 0;

/** Three posts for the home page: the two newest news/event posts, plus the
 *  newest devotional. Falls back to the newest of anything if one kind runs out. */
export async function getHomeFeaturedPosts(): Promise<BlogPost[]> {
  const all = [...POSTS, ...(await fetchDbPosts())];
  const news = all.filter((p) => p.category !== "Devotional").sort(byDateDesc);
  const devotionals = all.filter((p) => p.category === "Devotional").sort(byDateDesc);
  const picked = [...news.slice(0, 2), ...devotionals.slice(0, 1)];
  if (picked.length < 3) {
    const rest = all.filter((p) => !picked.includes(p)).sort(byDateDesc);
    picked.push(...rest.slice(0, 3 - picked.length));
  }
  return picked.sort(byDateDesc);
}
