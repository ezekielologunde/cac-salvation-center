import { ImageResponse } from "next/og";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/ogCard";

// Share card for the Ilorin messages index (the root card names the Maryland church).
export const alt = "Sunday messages from C.A.C Salvation Centre, Ilorin";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return new ImageResponse(
    await ogCard({
      kicker: "Ilorin · Kwara State, Nigeria",
      title: "Sunday Messages",
      detail: "Pastor R.T. Owoseni and guest ministers",
      footer: "cacsalvationcenter.org/ilorin",
    }),
    { ...size }
  );
}
