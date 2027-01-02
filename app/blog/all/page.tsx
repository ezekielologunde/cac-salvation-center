import Link from "next/link";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import type { BlogPost } from "@/lib/blog";
import { allPosts } from "@/lib/blogIndex";
import { SITE } from "@/lib/site";
import styles from "../blog.module.css";

export const revalidate = 3600;

export const metadata = {
  title: "Every Sermon and Devotional — CAC Salvation Center",
  description: "Every sermon, devotional and news article on the CAC Salvation Center blog, listed by preacher.",
  alternates: { canonical: "/blog/all" },
};

const SECTION: Partial<Record<BlogPost["category"], string>> = { Devotional: "Devotionals", Reflection: "Bible studies" };

/** Plain list of every post: works without JavaScript and gives search engines a link to each one. */
export default async function AllPostsPage() {
  const groups = new Map<string, BlogPost[]>();
  const other = "Other messages";
  for (const p of await allPosts()) {
    const name = p.sermon ? (p.sermon.preacher === SITE.name ? other : p.sermon.preacher) : SECTION[p.category] ?? "Church news";
    groups.set(name, [...(groups.get(name) ?? []), p]);
  }
  // Preachers first, most messages first, then the unnamed messages, devotionals and news.
  const last = [other, "Devotionals", "Bible studies", "Church news"];
  const sorted = [...groups].sort(
    ([a, x], [b, y]) => last.indexOf(a) - last.indexOf(b) || y.length - x.length || a.localeCompare(b),
  );

  return (
    <main className={styles.page}>
      <Nav />
      <div className={`${styles.wrap} ${styles.index}`}>
        <header className={styles.head}>
          <h1>Every article</h1>
          <p>
            All of our sermons, devotionals and news, by preacher. <Link className={styles.link} href="/blog">Search the blog instead</Link>
          </p>
        </header>
        {sorted.map(([name, posts]) => (
          <section key={name}>
            <h2>{name}</h2>
            <ul>
              {posts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} prefetch={false}>{p.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p style={{ padding: "36px 0 60px", margin: 0 }}>
          <Link className={styles.link} href="/ilorin/blog">Messages from Ilorin</Link>
        </p>
      </div>
      <FooterExperience />
    </main>
  );
}
