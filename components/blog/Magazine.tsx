import Link from "next/link";
import type { ReactNode } from "react";
import { KIND_LABEL } from "@/components/blog/EntryRow";
import { Photo } from "@/components/blog/Photo";
import type { Photo as PhotoData, Story } from "@/lib/blogMagazine";
import styles from "./magazine.module.css";

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/** The kind is already in the label above the title. */
const byline = (s: Story) => [s.by, s.date].filter(Boolean).join(" · ");

type Size = 3 | 4 | 5 | 6 | 7 | 8 | 12;
const span = (n: Size) => styles[`s${n}`];

/** One row of the page: stories and ads share a 12-column grid. */
export const Spread = ({ children }: { children: ReactNode }) => <div className={styles.spread}>{children}</div>;
export const Stack = ({ size, children }: { size: Size; children: ReactNode }) => <div className={cx(styles.stack, span(size))}>{children}</div>;

/** Cover story: a large photo with the headline under it, so the preacher's face stays clear. */
export function Cover({ s, size }: { s?: Story; size: Size }) {
  if (!s?.photo) return null;
  return (
    <Link href={s.href} prefetch={false} className={cx(styles.cover, span(size))}>
      <div className={styles.coverImage}>
        <Photo photo={s.photo} priority sizes="(max-width: 1000px) 100vw, 820px" />
      </div>
      <div className={styles.coverText}>
        <span className={styles.label}>{KIND_LABEL[s.kind]}</span>
        <h2>{s.title}</h2>
        <p>{s.about}</p>
        <span className={styles.meta}>{byline(s)}</span>
      </div>
    </Link>
  );
}

/** Photo with the story under it, or beside it when `wide`. */
export function PhotoStory({ s, size, wide, tall }: { s?: Story; size: Size; wide?: boolean; tall?: boolean }) {
  if (!s) return null;
  if (!s.photo) return <TextStory s={s} size={size} />;
  return (
    <Link href={s.href} prefetch={false} className={cx(styles.photo, wide && styles.wide, tall && styles.tall, span(size))}>
      <div className={styles.frame}>
        <Photo photo={s.photo} sizes="(max-width: 800px) 100vw, 420px" />
      </div>
      <div>
        <span className={styles.label}>{KIND_LABEL[s.kind]}</span>
        <h3>{s.title}</h3>
        {(wide || tall) && <p>{s.about}</p>}
        <span className={styles.meta}>{byline(s)}</span>
      </div>
    </Link>
  );
}

/** Words only: plain with a rule above, or on a colour. */
export function TextStory({ s, size, look = "plain", brief }: { s?: Story; size: Size; look?: "plain" | "sand" | "red" | "green"; brief?: boolean }) {
  if (!s) return null;
  return (
    <Link href={s.href} prefetch={false} className={cx(styles.text, styles[look], span(size))}>
      <span className={styles.label}>{KIND_LABEL[s.kind]}</span>
      <h3>{s.title}</h3>
      {!brief && <p>{s.about}</p>}
      <span className={styles.meta}>{byline(s)}</span>
    </Link>
  );
}

/** A devotional shown by its Bible verse. */
export function VerseStory({ s, size, photo }: { s?: Story; size: Size; photo?: PhotoData }) {
  if (!s) return null;
  if (!s.verse) return <TextStory s={s} size={size} look="sand" />;
  return (
    <Link href={s.href} prefetch={false} className={cx(styles.verse, photo && styles.verseWide, span(size))}>
      {photo && <Photo photo={photo} sizes="(max-width: 1240px) 100vw, 1200px" />}
      <div>
        <blockquote>“{s.verse.text}”</blockquote>
        <cite>{s.verse.ref}</cite>
        <span className={styles.meta}>Devotional: {s.title}</span>
      </div>
    </Link>
  );
}

/** The church's own notices. Always labelled, so nobody takes one for an article. */
export function Ad({ href, title, text, action, size, image, look = "gold" }: {
  href: string; title: string; text: string; action: string; size: Size; look?: "gold" | "red" | "dark";
  image?: { src: string; focus?: string; fit?: "poster" };
}) {
  return (
    <aside className={cx(styles.ad, styles[`ad_${look}`], image && (image.fit === "poster" ? styles.adPoster : styles.adPhoto), span(size))} aria-label={title}>
      {image && (
        <div className={styles.adImage}>
          <Photo photo={{ src: image.src, focus: image.focus ?? "50% 50%" }} sizes="(max-width: 800px) 100vw, 600px" />
        </div>
      )}
      <div className={styles.adText}>
        <span className={styles.adLabel}>Church notice</span>
        <h3>{title}</h3>
        <p>{text}</p>
        <Link href={href} prefetch={false} className={styles.adLink}>{action}</Link>
      </div>
    </aside>
  );
}
