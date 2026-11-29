import { ILORIN_SERMONS_BY_DATE_DESC } from "@/lib/ilorinSermons";
import { buildRss, RSS_HEADERS } from "@/lib/blogSeo";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const xml = buildRss({
    title: "Sunday Messages — C.A.C Salvation Centre, Ilorin",
    link: `${SITE_URL}/ilorin/blog`,
    description: "Sunday messages from Pastor R.T. Owoseni and guest ministers at C.A.C Salvation Centre, Ilorin.",
    selfUrl: `${SITE_URL}/ilorin/blog/feed.xml`,
    items: ILORIN_SERMONS_BY_DATE_DESC.slice(0, 50).map((s) => ({
      title: `${s.topic} (${s.texts})`,
      url: `${SITE_URL}/ilorin/blog/${s.slug}`,
      description: s.excerpt,
      dateIso: s.dateIso,
      category: "Sunday Message",
    })),
  });
  return new Response(xml, { headers: RSS_HEADERS });
}
