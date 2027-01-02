import Link from "next/link";
import { BlogLibrary } from "@/components/blog/BlogLibrary";
import { Ad, Cover, PhotoStory, Spread, Stack, TextStory, VerseStory } from "@/components/blog/Magazine";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { allPosts, libraryEntries } from "@/lib/blogIndex";
import { pickStories } from "@/lib/blogMagazine";
import { nextLinkedEvent, specialEvents } from "@/lib/events";
import { PASTOR } from "@/lib/sermonArticles";
import { SITE, SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import styles from "./blog.module.css";

export const revalidate = 3600;

export const metadata = {
  title: "Blog & News: Devotionals, Church Updates — CAC Salvation Center",
  description:
    "Read and listen to sermons, daily devotionals and news from CAC Salvation Center in Baltimore. Search by topic, preacher or Bible passage.",
  keywords: ["Christian devotionals", "Christ Apostolic Church news", "CAC Salvation Center blog", "Baltimore church news"],
  alternates: {
    canonical: "/blog",
    types: { "application/rss+xml": [{ url: "/blog/feed.xml", title: "CAC Salvation Center Blog" }] },
  },
  openGraph: {
    title: "Blog & News — CAC Salvation Center",
    description: "Devotionals, ministry updates, and reflections from the Salvation Center.",
    url: "/blog",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

function UpcomingEvent() {
  const ev = nextLinkedEvent(specialEvents);
  if (!ev) return null;
  return <Ad size={4} look="gold" href={ev.href!} title={ev.title} text={`${ev.dateLabel}. ${ev.summary ?? ev.desc}`} action="Event details" />;
}

const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

export default async function BlogPage() {
  const posts = await allPosts();
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "America/New_York" });
  const { take, portrait, scene, withScene, verse, used } = pickStories(posts);

  // Sermons, devotionals, studies, news and ads are mixed on purpose. New posts move in by themselves.
  const magazine = (
    <>
      <Spread>
        <Cover size={8} s={portrait("sermon", PASTOR)} />
        <Stack size={4}>
          <TextStory size={12} s={take("study")} look="red" />
          <VerseStory size={12} s={verse()} />
        </Stack>
      </Spread>

      <Spread>
        <PhotoStory size={3} s={portrait()} />
        <TextStory size={3} s={take("devotional")} />
        <PhotoStory size={3} s={portrait("ilorin")} />
        <PhotoStory size={3} s={withScene(take("sermon", (s) => !s.photo))} />
      </Spread>

      <Spread>
        <Ad
          size={5} look="dark" href="/events/cacna-2027" title="Lessons from Israel’s History" action="See details"
          text="CACNA National Convention, July 12–17, 2027, at CAC Village, Blue Ridge Summit, PA." image={{ src: "/images/cacna-2027-flyer-leadership.jpg", fit: "poster" }}
        />
        <PhotoStory size={7} wide s={portrait()} />
      </Spread>

      <Spread>
        <Stack size={4}>
          <TextStory size={12} brief s={take("news")} />
          <TextStory size={12} brief s={take("devotional")} />
          <TextStory size={12} brief s={take("sermon", (s) => !s.photo)} />
          <TextStory size={12} brief s={take("study")} />
        </Stack>
        <PhotoStory size={4} tall s={portrait()} />
        <Stack size={4}>
          <Ad size={12} look="red" href="/store" title="Wear the Word." text="Shirts, Bibles and custom prints from the church store." action="Visit the store" />
          <TextStory size={12} s={take("ilorin", (s) => s.by !== "Pastor R.T. Owoseni")} look="green" />
        </Stack>
      </Spread>

      <Spread>
        <VerseStory size={12} s={verse()} photo={scene()} />
      </Spread>

      <Spread>
        <PhotoStory size={4} tall s={portrait()} />
        <Stack size={4}>
          <PhotoStory size={12} s={withScene(take("devotional"))} />
          <TextStory size={12} s={take("sermon", (s) => !s.photo)} />
        </Stack>
        <Stack size={4}>
          <UpcomingEvent />
          <TextStory size={12} s={take("study")} look="sand" />
        </Stack>
      </Spread>

      <Spread>
        <Ad
          size={8} look="dark" href="/venue" title="Host your event here" action="See the venue"
          text="Our hall and parking lots are open for conferences, birthdays and celebrations." image={{ src: "/images/stage.jpg" }}
        />
        <TextStory size={4} s={take("sermon", (s) => !s.photo)} look="red" />
      </Spread>

      <Spread>
        <PhotoStory size={3} s={withScene(take("devotional"))} />
        <PhotoStory size={3} s={withScene(take("sermon", (s) => !s.photo))} />
        <PhotoStory size={3} s={withScene(take("ilorin"))} />
        <PhotoStory size={3} s={withScene(take("study"))} />
      </Spread>
    </>
  );
  const above = [...used];

  return (
    <main className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }]))} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "CAC Salvation Center Blog",
          url: `${SITE_URL}/blog`,
          inLanguage: "en-US",
          publisher: { "@type": "Organization", name: SITE.name, url: SITE_URL },
          blogPost: posts
            .slice(0, 20)
            .map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE_URL}/blog/${p.slug}`, datePublished: p.dateIso })),
        })}
      />
      <Nav />

      <div className={styles.wrap}>
        <header className={styles.masthead}>
          <h1>Salvation Herald</h1>
          <p>
            <span>Christ Apostolic Church Salvation Center, Baltimore</span>
            <span>{today}</span>
          </p>
        </header>

        <BlogLibrary entries={libraryEntries(posts)} above={above}>
          {magazine}
        </BlogLibrary>

        <p className={styles.end}>
          <Link className={styles.link} href="/blog/all" prefetch={false}>See every title on one page</Link>
        </p>
      </div>

      <FooterExperience />
    </main>
  );
}
