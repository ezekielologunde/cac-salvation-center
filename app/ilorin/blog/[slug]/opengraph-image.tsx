import { ImageResponse } from "next/og";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/ogCard";
import { getIlorinSermon } from "@/lib/ilorinSermons";

// One share card per Ilorin Sunday message: topic, scripture and date.
export const alt = "Sunday message from C.A.C Salvation Centre, Ilorin";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sermon = getIlorinSermon(slug);
  const card = await ogCard({
    kicker: "Ilorin · Sunday Message",
    title: sermon?.topic ?? "Sunday Messages",
    detail: sermon ? `${sermon.texts} · ${sermon.date}` : "C.A.C Salvation Centre, Ilorin",
    footer: "cacsalvationcenter.org/ilorin",
  });
  return new ImageResponse(card, { ...size });
}
