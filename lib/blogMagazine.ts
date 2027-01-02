import { PASTOR } from "@/lib/sermonArticles";
import type { BlogPost } from "@/lib/blog";
import { postEntry, type BlogEntry, type EntryKind } from "@/lib/blogIndex";
import { ILORIN_SERMONS_BY_DATE_DESC } from "@/lib/ilorinSermons";

export interface Photo { src: string; focus: string }

/** Portraits of the preachers, by the name used on their articles. `focus` keeps the face in view. */
const PHOTOS: Record<string, Photo> = {
  [PASTOR]: { src: "/images/pastor-choir.jpg", focus: "50% 25%" },
  "Pastor Dr. Osunkiyesi": { src: "/images/pastor-osunkiyesi.webp", focus: "50% 12%" },
  "Pastor Aremo": { src: "/images/pastor-aremo.webp", focus: "50% 18%" },
  "Pastor Dapo Eludoyin": { src: "/images/pastor-eludoyin.webp", focus: "50% 8%" },
  "Evangelist Oyedeji Ojo": { src: "/images/pastor-ojo.webp", focus: "50% 15%" },
  "Pastor Enoch Ilufoye": { src: "/images/pastor-enoch.webp", focus: "50% 30%" },
  "Pastor R.T. Owoseni": { src: "/images/pastor-owoseni.jpg", focus: "50% 20%" },
};

const CLOUD = "https://res.cloudinary.com/dkmn2rtbc/image/upload/";

/** Group photos for stories without a portrait. Hand-picked: nobody in them could be taken for the preacher.
 *  The gallery mixes churches, so check before adding: green and yellow walls are Ilorin, and the photos with
 *  purple curtains (IMG_1700s to IMG_2400s) are not the Baltimore church. Baltimore has cream walls and red curtains. */
const SCENES = {
  baltimore: [
    "/images/choir.jpg",
    ...["iqtoiezuea5vcjwzubdz", "arcre6clcs9zmqg2rnaa", "aedmslsnhgogpep7t2vc", "zyvvbexaatrxsuj06zhk", "flmmlepvmzu9ebukwziy", "ca29jtpyjyizzko2euk8"].map((id) => CLOUD + id),
  ],
  ilorin: ["DSC_3218_amf3sv", "DSC_9234_omi4je", "_DSC4548_v7vafk", "DSC_2798_tlho96", "1640020431486_wgkz2r", "DSC_9296_sclnfg", "_DSC4501_epmsmz"].map((id) => CLOUD + id),
};

export interface Story extends BlogEntry {
  photo?: Photo;
  /** The opening Bible verse of a devotional or study. */
  verse?: { text: string; ref: string };
}

const VERSE = /^_["“](.+?)["”]_\s*[—–-]\s*(.+)$/;

function story(p: BlogPost): Story {
  const e = postEntry(p);
  const v = p.body[0]?.match(VERSE);
  return { ...e, photo: e.by ? PHOTOS[e.by] : undefined, verse: v ? { text: v[1], ref: v[2] } : undefined };
}

/** Chooses the front page: the newest of every kind, each story used once. */
export function pickStories(posts: BlogPost[], now = new Date()) {
  const pool: Record<EntryKind, Story[]> = { sermon: [], devotional: [], study: [], news: [], ilorin: [] };
  for (const p of posts) {
    const s = story(p);
    pool[s.kind].push(s);
  }
  pool.ilorin = ILORIN_SERMONS_BY_DATE_DESC.map((s) => ({
    href: `/ilorin/blog/${s.slug}`, title: s.topic, date: s.date, kind: "ilorin", by: s.minister, about: s.excerpt, texts: s.texts, photo: PHOTOS[s.minister],
  }));

  // Each day starts at a different place in the list, so the photos change daily and never repeat on a page.
  const day = Math.floor(now.getTime() / 86_400_000);
  const shown = { baltimore: 0, ilorin: 0 };
  const scene = (place: keyof typeof SCENES = "baltimore"): Photo => {
    const photos = SCENES[place];
    return { src: photos[(day * 5 + shown[place]++) % photos.length], focus: "50% 40%" };
  };

  const used = new Set<string>();
  const faces = new Set<string>();
  const take = (kind: EntryKind, ok: (s: Story) => boolean = () => true): Story | undefined => {
    const s = pool[kind].find((x) => !used.has(x.href) && ok(x));
    if (s) used.add(s.href);
    return s;
  };
  return {
    take,
    scene,
    /** A story with a gallery photo in place of a portrait. */
    withScene: (s?: Story): Story | undefined => s && { ...s, photo: scene(s.kind === "ilorin" ? "ilorin" : "baltimore") },
    /** The newest sermon by a preacher whose portrait is not on the page yet. */
    portrait: (kind: "sermon" | "ilorin" = "sermon", by?: string) => {
      const s = take(kind, (x) => Boolean(x.photo && x.by && !faces.has(x.by) && (!by || x.by === by)));
      if (s?.by) faces.add(s.by);
      return s;
    },
    verse: () => take("devotional", (x) => Boolean(x.verse && x.verse.text.length < 130)) ?? take("devotional"),
    used,
  };
}
