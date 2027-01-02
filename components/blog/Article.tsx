import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Photo } from "@/components/blog/Photo";
import type { Photo as PhotoData } from "@/lib/blogMagazine";
import styles from "./article.module.css";

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/** The opening of an article: headline beside the preacher's portrait, or above a wide group photo. */
export function ArticleHead({ back, kind, date, title, standfirst, photo, portrait }: {
  back: { href: string; label: string }; kind: string; date: string; title: string; standfirst?: string;
  photo?: PhotoData; portrait?: boolean;
}) {
  return (
    <header className={cx(styles.head, portrait && styles.withPortrait)}>
      <p className={styles.strip}>
        <Link href={back.href}>← {back.label}</Link>
        <span className={styles.kind}>{kind}</span>
        <span>{date}</span>
      </p>
      <div className={styles.opening}>
        <div>
          <h1>{title}</h1>
          {standfirst && <p className={styles.standfirst}>{standfirst}</p>}
        </div>
        {photo && (
          <div className={styles.image}>
            <Photo photo={photo} priority sizes={portrait ? "(max-width: 800px) 100vw, 480px" : "(max-width: 1240px) 100vw, 1200px"} />
          </div>
        )}
      </div>
    </header>
  );
}

/** Facts on the left, the article in the middle, a church notice on the right. */
export function ArticleLayout({ facts, notice, children }: { facts: ReactNode; notice?: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.layout}>
      <aside className={styles.facts} aria-label="About this article">{facts}</aside>
      <article className={styles.prose}>{children}</article>
      {notice && <div className={styles.notice}>{notice}</div>}
    </div>
  );
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.fact}>
      <span>{label}</span>
      <div>{children}</div>
    </div>
  );
}

/** Bible passages, one to a line beside the article and run together on a phone. */
export const Passages = ({ texts }: { texts: string }) => (
  <ul className={styles.passages}>{texts.split(/;\s*/).filter(Boolean).map((t) => <li key={t}>{t}</li>)}</ul>
);

export const ArticleLink = ({ href, children }: { href: string; children: ReactNode }) =>
  href.startsWith("http")
    ? <a href={href} target="_blank" rel="noopener noreferrer" className={styles.button}>{children}</a>
    : <Link href={href} className={styles.button}>{children}</Link>;

export const Verse = ({ text, source }: { text: string; source: string }) => (
  <blockquote className={styles.verse}>
    <p>“{text}”</p>
    <cite>{source}</cite>
  </blockquote>
);

/** A Bible verse from the article, repeated large. Screen readers skip it: they meet it in the text. */
export const PullQuote = ({ text, source }: { text: string; source: string }) => (
  <div aria-hidden className={styles.pull}>
    <p>“{text}”</p>
    <span>{source}</span>
  </div>
);

export const ReadNext = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className={styles.next}>
    <h2>{title}</h2>
    {children}
  </section>
);

/** Ilorin pages keep their green. */
export const ILORIN_TONE = { "--accent": "#0b5f39" } as CSSProperties;
