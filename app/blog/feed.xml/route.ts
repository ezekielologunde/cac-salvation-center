import { POSTS } from "@/lib/blog";
import { fetchDbPosts } from "@/lib/blogFeed";
import { buildRss, RSS_HEADERS } from "@/lib/blogSeo";
import { SITE, SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export async function GET() {
  const posts = [...POSTS, ...(await fetchDbPosts())]
    .sort((a, b) => (a.dateIso < b.dateIso ? 1 : a.dateIso > b.dateIso ? -1 : 0))
    .slice(0, 50);
  const xml = buildRss({
    title: `${SITE.name} Blog`,
    link: `${SITE_URL}/blog`,
    description: "Devotionals, ministry updates, and reflections from the Salvation Center.",
    selfUrl: `${SITE_URL}/blog/feed.xml`,
    items: posts.map((p) => ({
      title: p.title,
      url: `${SITE_URL}/blog/${p.slug}`,
      description: p.excerpt,
      dateIso: p.dateIso,
      category: p.category,
    })),
  });
  return new Response(xml, { headers: RSS_HEADERS });
}
