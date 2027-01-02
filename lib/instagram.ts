export interface InstagramPost { id: string; type: string; image: string; permalink: string; caption: string; timestamp: string }

// Instagram feed via Behold.so (free, no Meta Developer app required).
//
// Setup:
//   1. Create a free account at https://behold.so
//   2. Connect your Instagram account and create a Feed
//   3. Copy the Feed ID (e.g. "AbCdEfGh1234")
//   4. Add it as BEHOLD_FEED_ID in Vercel → Settings → Environment Variables
//   5. Redeploy — live posts will appear on the homepage automatically

/** The newest posts, re-read at most once an hour. Empty when the feed is not set up or cannot be read. */
export async function getInstagramPosts(): Promise<InstagramPost[]> {
  const feedId = process.env.BEHOLD_FEED_ID;
  if (!feedId) return [];
  try {
    const res = await fetch(`https://feeds.behold.so/${feedId}`, { next: { revalidate: 3600 } });
    if (!res.ok) {
      console.error("Behold API error:", res.status);
      return [];
    }
    const json = await res.json();
    return (json.posts ?? []).map((p: Record<string, string>) => ({
      id: p.id,
      type: p.mediaType,
      image: p.thumbnailUrl ?? p.mediaUrl,
      permalink: p.permalink,
      caption: p.caption ?? "",
      timestamp: p.timestamp,
    }));
  } catch (err) {
    console.error("Behold fetch failed:", err);
    return [];
  }
}
