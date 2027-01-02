import { NextResponse } from "next/server";
import { getInstagramPosts } from "@/lib/instagram";

export const revalidate = 3600; // re-fetch at most once per hour

export async function GET() {
  const posts = await getInstagramPosts();
  return posts.length
    ? NextResponse.json({ posts })
    : NextResponse.json({ error: "No Instagram posts" }, { status: 503 });
}
