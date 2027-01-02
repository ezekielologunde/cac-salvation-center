import { PASTOR } from "@/lib/sermonArticles";
import type { BlogPost } from "@/lib/blog";
import { postEntry, type BlogEntry, type EntryKind } from "@/lib/blogIndex";
import { ILORIN_SERMONS_BY_DATE_DESC, type IlorinSermon } from "@/lib/ilorinSermons";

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

const ilorinStory = (s: IlorinSermon): Story => ({
  href: `/ilorin/blog/${s.slug}`, title: s.topic, date: s.date, kind: "ilorin", by: s.minister, about: s.excerpt, texts: s.texts, photo: PHOTOS[s.minister],
});

/** A group photo that stays with its article, chosen by the article's address. */
function sceneFor(href: string, place: keyof typeof SCENES = "baltimore"): Photo {
  const n = [...href].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
  return { src: SCENES[place][n % SCENES[place].length], focus: "50% 40%" };
}

/** What an article page needs: its own story, the photo for the top, and three to read next:
 *  the same preacher first, then the same kind, then the newest of anything. News goes without a stock photo. */
function withNext(own: Story, others: Story[]) {
  const rest = others.filter((s) => s.href !== own.href);
  const near = [
    ...rest.filter((s) => own.by && s.by === own.by).slice(0, 2),
    ...rest.filter((s) => s.kind === own.kind),
    ...rest,
  ];
  const place = own.kind === "ilorin" ? "ilorin" : "baltimore";
  const next = [...new Map(near.map((s) => [s.href, s])).values()].slice(0, 3);
  // The lead story always has a photo, and never the one already at the top of the page.
  const photo = own.photo ?? (own.kind === "news" ? undefined : sceneFor(own.href, place));
  const lead = next[0];
  if (lead && (!lead.photo || lead.photo.src === photo?.src)) {
    const spare = SCENES[place].find((src) => src !== photo?.src && src !== sceneFor(lead.href, place).src)!;
    const scene = sceneFor(lead.href, place);
    next[0] = { ...lead, photo: scene.src === photo?.src ? { ...scene, src: spare } : scene };
  }
  return { own, photo, portrait: Boolean(own.photo), next };
}

export const articleStory = (post: BlogPost, posts: BlogPost[]) => withNext(story(post), posts.map(story));
export const ilorinArticleStory = (s: IlorinSermon) => withNext(ilorinStory(s), ILORIN_SERMONS_BY_DATE_DESC.map(ilorinStory));

const QUOTED = /“([A-Z][^”“]{39,149})”\s*\(((?:[1-3] )?[A-Z][a-z]+(?: of [A-Z][a-z]+)? \d+:[\d–,\- ]+)\)/;

/** A Bible verse quoted near the middle of a long article, to repeat in large type. `after` is its paragraph.
 *  Only quotes that open with a capital: the others are parts of a sentence and make no sense alone. */
export function pullQuote(body: string[]): { text: string; ref: string; after: number } | undefined {
  if (body.length < 9) return undefined;
  const found = body.flatMap((p, i) => {
    const m = i > 2 && i < body.length - 2 ? p.match(QUOTED) : null;
    return m ? [{ text: m[1].replace(/[,;:]$/, ""), ref: m[2], after: i }] : [];
  });
  const mid = body.length / 2;
  return found.sort((a, b) => Math.abs(a.after - mid) - Math.abs(b.after - mid))[0];
}

/** Chooses the front page: the newest of every kind, each story used once. */
export function pickStories(posts: BlogPost[], now = new Date()) {
  const pool: Record<EntryKind, Story[]> = { sermon: [], devotional: [], study: [], news: [], ilorin: [] };
  for (const p of posts) {
    const s = story(p);
    pool[s.kind].push(s);
  }
  pool.ilorin = ILORIN_SERMONS_BY_DATE_DESC.map(ilorinStory);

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
