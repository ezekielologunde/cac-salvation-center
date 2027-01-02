import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { ArticleHead, ArticleLayout, ArticleLink, Fact, Passages, PullQuote, ReadNext, Verse } from "@/components/blog/Article";
import styles from "@/components/blog/article.module.css";
import { KIND_LABEL } from "@/components/blog/EntryRow";
import { Ad, PhotoStory, Spread, Stack, TextStory } from "@/components/blog/Magazine";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import type { BlogPost } from "@/lib/blog";
import { resolvePost } from "@/lib/blogFeed";
import { allPosts } from "@/lib/blogIndex";
import { articleStory, pullQuote } from "@/lib/blogMagazine";
import { blogCanonical, scriptureRefs } from "@/lib/blogSeo";
import { SITE, SITE_URL, breadcrumbJsonLd } from "@/lib/site";

export async function generateStaticParams() {
  return (await allPosts()).map((p) => ({ slug: p.slug }));
}

// Search-result titles that name the kind of post (devotional, event…) so the
// page matches what people type, e.g. "daily devotional on prayer".
const TITLE_KIND: Record<BlogPost["category"], string> = {
  Devotional: "Devotional",
  "Event Spotlight": "Event",
  "Ministry Update": "Church News",
  Reflection: "Reflection",
  Sermon: "Sermon",
};

function postKeywords(post: BlogPost): string[] {
  return [
    post.category,
    ...(post.sermon ? [post.sermon.preacher] : []),
    ...scriptureRefs(post.title, post.excerpt, post.body.join(" ")).slice(0, 6),
    "Christ Apostolic Church",
    "CAC Salvation Center",
    "Baltimore",
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await resolvePost(slug);
  if (!post) return { title: "Not Found" };
  const keywords = postKeywords(post);
  return {
    title: `${post.title} | ${TITLE_KIND[post.category]} — CAC Salvation Center`,
    description: post.excerpt,
    keywords,
    authors: [post.sermon ? { name: post.sermon.preacher } : { name: SITE.name, url: SITE_URL }],
    alternates: { canonical: blogCanonical(post.slug) },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: `${SITE_URL}/blog/${post.slug}`,
      siteName: SITE.name,
      locale: "en_US",
      type: "article",
      publishedTime: post.dateIso,
      modifiedTime: post.dateIso,
      section: post.category,
      tags: keywords,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
    },
  };
}

/** **bold** and _italic_ inside a paragraph. */
function inline(raw: string): ReactNode[] {
  return raw.split(/(\*\*.+?\*\*|_.+?_)/g).map((part, i) => {
    if (i % 2 === 0) return part;
    return part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <em key={i}>{part.slice(1, -1)}</em>;
  });
}

function SermonPlayer({ title, id }: { title: string; id: string }) {
  return (
    <div className={styles.player}>
      <iframe
        title={`Listen to “${title}” on Spotify`}
        src={`https://open.spotify.com/embed/episode/${id}`}
        width="100%"
        height={152}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
      />
      {/* Some networks and ad-blockers block Spotify's player; this link always works. */}
      <a href={`https://open.spotify.com/episode/${id}`} target="_blank" rel="noopener noreferrer">
        Player not loading? Listen on Spotify
      </a>
    </div>
  );
}

export default async function BlogSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await resolvePost(slug);
  if (!post) notFound();

  const { own, photo, portrait, next } = articleStory(post, await allPosts());
  const quote = pullQuote(post.body);
  const paragraphs = own.verse ? post.body.slice(1) : post.body;
  const offset = post.body.length - paragraphs.length;

  const shareUrl = `${SITE_URL}/blog/${post.slug}`;
  const shareText = encodeURIComponent(`${post.title} — ${shareUrl}`);
  const whatsappUrl = `https://wa.me/?text=${shareText}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.dateIso,
    dateModified: post.dateIso,
    image: [`${shareUrl}/opengraph-image`],
    articleSection: post.category,
    keywords: postKeywords(post).join(", "),
    inLanguage: "en-US",
    wordCount: post.body.join(" ").split(/\s+/).filter(Boolean).length,
    isPartOf: { "@type": "Blog", name: "CAC Salvation Center Blog", url: `${SITE_URL}/blog` },
    url: shareUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": shareUrl },
    author: post.sermon
      ? { "@type": post.sermon.preacher === SITE.name ? "Organization" : "Person", name: post.sermon.preacher }
      : { "@type": "Organization", name: SITE.name, url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logo.png` },
    },
  };

  return (
    <main className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: post.title, path: `/blog/${post.slug}` }])).replace(/</g, "\\u003c") }} />
      <Nav />

      <div className={`${styles.wrap} ${styles.underNav}`}>
        <ArticleHead
          back={{ href: "/blog", label: "Blog" }} kind={KIND_LABEL[own.kind]} date={post.date}
          title={post.title} standfirst={post.excerpt} photo={photo} portrait={portrait}
        />

        <ArticleLayout
          facts={
            <>
              {post.sermon && <Fact label="Preached by">{own.by ?? "A minister at CAC Salvation Center"}</Fact>}
              {post.sermon?.texts && <Fact label="Bible passages"><Passages texts={post.sermon.texts} /></Fact>}
              <Fact label="Reading time">{post.readTime.replace(/ read$/, "")}</Fact>
              <div className={styles.fact}>
                {post.href && <ArticleLink href={post.href}>{post.category === "Event Spotlight" ? "Event details" : "See more"}</ArticleLink>}
                <ArticleLink href={whatsappUrl}>Share on WhatsApp</ArticleLink>
              </div>
            </>
          }
          notice={
            <Spread>
              <Ad
                size={12} look="gold" href="/venue" title="Host your event here" action="See the venue"
                text="Our hall and parking lots are open for conferences, birthdays and celebrations."
              />
            </Spread>
          }
        >
          {post.sermon?.spotifyEpisodeId && <SermonPlayer title={post.title} id={post.sermon.spotifyEpisodeId} />}
          {own.verse && <Verse text={own.verse.text} source={own.verse.ref} />}
          {paragraphs.map((text, i) => (
            <Fragment key={i}>
              {text.startsWith("## ") ? <h2>{text.slice(3)}</h2> : <p className={i === 0 ? styles.dropCap : undefined}>{inline(text)}</p>}
              {quote?.after === i + offset && <PullQuote text={quote.text} source={quote.ref} />}
            </Fragment>
          ))}
          {post.sermon?.churchNote && (
            <aside aria-label="A note from the church" className={styles.note}>
              <strong>A note from the church</strong>
              {post.sermon.churchNote}
            </aside>
          )}
        </ArticleLayout>

        <ReadNext title="Read next">
          <Spread>
            <PhotoStory size={7} wide s={next[0]} />
            <Stack size={5}>
              <TextStory size={12} brief s={next[1]} />
              <TextStory size={12} brief s={next[2]} />
            </Stack>
          </Spread>
        </ReadNext>
      </div>

      <FooterExperience />
    </main>
  );
}
