"use client";

import Image from "next/image";
import { cloudinaryLoader } from "@/lib/cloudinary-loader";
import type { Photo as PhotoData } from "@/lib/blogMagazine";

/** A photo that fills its box. Gallery photos are resized by Cloudinary, local ones by Next. */
export function Photo({ photo, sizes, priority }: { photo: PhotoData; sizes: string; priority?: boolean }) {
  return (
    <Image
      src={photo.src} alt="" fill sizes={sizes} priority={priority} decoding={priority ? "sync" : "async"}
      loader={photo.src.startsWith("https://res.cloudinary.com/") ? cloudinaryLoader : undefined}
      style={{ objectFit: "cover", objectPosition: photo.focus }}
    />
  );
}
