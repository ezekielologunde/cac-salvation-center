"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { InstagramIcon } from "@/components/ui/SocialIcons";
import styles from "./InstagramFeed.module.css";

const IG_URL = "https://www.instagram.com/salvationcenterbaltimore/";
const HANDLE = "@salvationcenterbaltimore";

// Static fallback shown while the API loads or if the token isn't configured yet.
const FALLBACK = [
  { id: "f1", image: "/images/congregation.jpg", permalink: IG_URL, caption: "Congregation worshipping together" },
  { id: "f2", image: "/images/worship.jpg",      permalink: IG_URL, caption: "Women singing at Sunday service" },
  { id: "f3", image: "/images/choir.jpg",         permalink: IG_URL, caption: "The choir in red and white robes" },
  { id: "f4", image: "/images/pastor-choir.jpg",  permalink: IG_URL, caption: "Pastor with the choir in worship" },
  { id: "f5", image: "/images/stage.jpg",         permalink: IG_URL, caption: "Church stage and leadership" },
];

interface Post { id: string; image: string; permalink: string; caption: string; }

// Newest first in the feed; the newest sits in the middle, the rest beside it.
const ORDER = [3, 1, 0, 2, 4];

/** Show a square post whole instead of cutting its sides; a wider one is still cut to a square. */
function fitShape(img: HTMLImageElement) {
  const shape = img.naturalWidth / img.naturalHeight;
  if (shape && img.parentElement) img.parentElement.style.aspectRatio = String(Math.min(1, Math.max(0.8, shape)));
}

export function InstagramFeed() {
  const [posts, setPosts] = useState<Post[]>(FALLBACK);

  useEffect(() => {
    fetch("/api/instagram")
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data?.posts?.length) setPosts(data.posts); })
      .catch(() => {/* keep fallback */});
  }, []);

  return (
    <section aria-labelledby="instagram" className={styles.section}>
      <h2 id="instagram">See us on Instagram</h2>
      <div className={styles.row}>
        {ORDER.filter(i => posts[i]).map(i => {
          const { id, image, permalink, caption } = posts[i];
          return (
            <a key={id} href={permalink} target="_blank" rel="noopener noreferrer" className={styles.post} aria-label={caption || "View on Instagram"}>
              <Image src={image} alt="" fill sizes="(max-width: 800px) 100vw, 27vw" unoptimized onLoad={e => fitShape(e.currentTarget)} />
            </a>
          );
        })}
      </div>
      <a href={IG_URL} target="_blank" rel="noopener noreferrer" className={`${styles.button} press`}>
        <InstagramIcon size={20} aria-hidden />{HANDLE}
      </a>
    </section>
  );
}
