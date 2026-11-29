import { ImageResponse } from "next/og";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard, siteCard } from "@/lib/ogCard";
import { resolvePost } from "@/lib/blogFeed";

// One share card per blog post, built from the post itself.
export const alt = "CAC Salvation Center blog post";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await resolvePost(slug);
  const card = post
    ? await ogCard({
        kicker: post.category,
        title: post.title,
        detail: `${post.date} · ${post.readTime}`,
        footer: "cacsalvationcenter.org/blog",
      })
    : await siteCard();
  return new ImageResponse(card, { ...size });
}
