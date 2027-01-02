import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArticleHead, ArticleLayout, ArticleLink, Fact, ILORIN_TONE, Passages, ReadNext } from "@/components/blog/Article";
import styles from "@/components/blog/article.module.css";
import { KIND_LABEL } from "@/components/blog/EntryRow";
import { PhotoStory, Spread, Stack, TextStory } from "@/components/blog/Magazine";
import { IlorinHeader, IlorinFooter } from "@/components/ilorin/IlorinChrome";
import { ilorinArticleStory } from "@/lib/blogMagazine";
import { ILORIN_SERMONS, getIlorinSermon } from "@/lib/ilorinSermons";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";

export async function generateStaticParams() {
  return ILORIN_SERMONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sermon = getIlorinSermon(slug);
  if (!sermon) return { title: "Not Found" };
  const keywords = sermonKeywords(sermon);
  return {
    // Scripture in the title matches how people search ("Psalm 23 sermon").
    title: `${sermon.topic} — ${sermon.texts} | Ilorin Sermon`,
    description: sermon.excerpt,
    keywords,
    authors: [{ name: sermon.minister }],
    alternates: { canonical: `/ilorin/blog/${sermon.slug}` },
    openGraph: {
      title: sermon.topic,
      description: sermon.excerpt,
      url: `${SITE_URL}/ilorin/blog/${sermon.slug}`,
      siteName: "C.A.C Salvation Centre, Ilorin",
      locale: "en_NG",
      type: "article",
      publishedTime: sermon.dateIso,
      modifiedTime: sermon.dateIso,
      authors: [sermon.minister],
      section: "Sunday Message",
      tags: keywords,
    },
    twitter: { card: "summary_large_image", title: sermon.topic, description: sermon.excerpt },
  };
}

function sermonKeywords(sermon: { texts: string; topic: string; minister: string }): string[] {
  return [
    ...sermon.texts.split(/;\s*/).filter(Boolean),
    sermon.topic,
    "Ilorin sermon",
    "Christ Apostolic Church Ilorin",
    "C.A.C Salvation Centre",
    sermon.minister,
  ];
}

// A short, mostly-uppercase line in the original notes reads as a subheading
// ("BENEFITS OF BEING A SHEEP") rather than a sentence — render it as one.
function isHeading(text: string) {
  const letters = text.replace(/[^A-Za-z]/g, "");
  if (letters.length < 3 || text.length > 70) return false;
  return letters === letters.toUpperCase();
}

function titleCaseHeading(text: string) {
  return text
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export default async function IlorinSermonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sermon = getIlorinSermon(slug);
  if (!sermon) notFound();

  const { own, photo, portrait, next } = ilorinArticleStory(sermon);
  // Many excerpts are the message's own opening words; those are not printed twice.
  const standfirst = sermon.body[0]?.startsWith(sermon.excerpt.replace(/(…|\.\.\.)$/, "").trim()) ? undefined : sermon.excerpt;
  const shareUrl = `${SITE_URL}/ilorin/blog/${sermon.slug}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${sermon.topic} — ${shareUrl}`)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: sermon.topic,
    description: sermon.excerpt,
    datePublished: sermon.dateIso,
    dateModified: sermon.dateIso,
    image: [`${shareUrl}/opengraph-image`],
    articleSection: "Sunday Message",
    keywords: sermonKeywords(sermon).join(", "),
    inLanguage: "en",
    wordCount: sermon.body.join(" ").split(/\s+/).filter(Boolean).length,
    isPartOf: { "@type": "Blog", name: "Messages — C.A.C Salvation Centre, Ilorin", url: `${SITE_URL}/ilorin/blog` },
    url: shareUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": shareUrl },
    author: { "@type": "Person", name: sermon.minister },
    publisher: {
      "@type": "Organization",
      name: "Christ Apostolic Church Salvation Centre, Ilorin",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logo.png` },
    },
  };

  return (
    <main className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Ilorin", path: "/ilorin" }, { name: "Messages", path: "/ilorin/blog" }, { name: sermon.topic, path: `/ilorin/blog/${sermon.slug}` }])).replace(/</g, "\\u003c") }} />
      <IlorinHeader variant="blog" />

      <div className={`${styles.wrap} ${styles.underHeader}`} style={ILORIN_TONE}>
        <ArticleHead
          back={{ href: "/ilorin/blog", label: "All messages" }} kind={sermon.theme ?? KIND_LABEL[own.kind]} date={sermon.date}
          title={sermon.topic} standfirst={standfirst} photo={photo} portrait={portrait}
        />

        <ArticleLayout
          facts={
            <>
              <Fact label="Preached by">{sermon.minister}</Fact>
              <Fact label="Bible passages"><Passages texts={sermon.texts} /></Fact>
              <div className={styles.fact}>
                {sermon.podcastUrl && <ArticleLink href={sermon.podcastUrl}>Listen on Spotify</ArticleLink>}
                {sermon.applePodcastUrl && <ArticleLink href={sermon.applePodcastUrl}>Listen on Apple Podcasts</ArticleLink>}
                <ArticleLink href={whatsappUrl}>Share on WhatsApp</ArticleLink>
              </div>
            </>
          }
        >
          {sermon.body.map((para, i) =>
            isHeading(para) ? <h2 key={i}>{titleCaseHeading(para)}</h2> : <p key={i} className={i === 0 ? styles.dropCap : undefined}>{para}</p>
          )}
        </ArticleLayout>

        <ReadNext title="More messages from Ilorin">
          <Spread>
            <PhotoStory size={7} wide s={next[0]} />
            <Stack size={5}>
              <TextStory size={12} brief s={next[1]} />
              <TextStory size={12} brief s={next[2]} />
            </Stack>
          </Spread>
        </ReadNext>
      </div>

      <IlorinFooter variant="blog" />
    </main>
  );
}
