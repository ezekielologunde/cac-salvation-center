import Link from 'next/link';
import styles from './HomeSections.module.css';
import { Reveal } from '@/components/ui/Reveal';
import { IconBadge } from '@/components/ui/IconBadge';
import { BookOpen } from 'lucide-react';
import type { BlogPost } from '@/lib/blog';

const SPOTIFY_URL = 'https://open.spotify.com/show/0wFUgSZq4CuVuM0M9gRFUw';

export function LatestNews({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section className={styles.section} style={{ background: 'var(--cream-2)' }}>
      <div style={{ maxWidth: 1240, margin: '0 auto' }}>
        <Reveal className={styles.heading}>
          <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--red)' }}>Salvation Herald</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(36px,5vw,68px)', letterSpacing: '-1.5px', margin: '12px 0 0', lineHeight: 1 }}>News &amp; devotionals</h2>
        </Reveal>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: 22 }}>
          {posts.map((post, i) => (
            // Phones show the two newest; the third is desktop/tablet only.
            <Reveal key={post.slug} delay={i * 100} className={i >= 2 ? styles.hideSm : undefined}>
              <article className="card-lift" style={{ background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: 24, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%', boxShadow: '0 10px 26px rgba(27,19,14,.06)' }}>
                <div style={{ height: 6, background: post.accent, flexShrink: 0 }} />
                <div style={{ padding: '24px 26px 26px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 14 }}>
                    <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '1.8px', textTransform: 'uppercase', color: '#fff', background: post.categoryColor, borderRadius: 999, padding: '3px 11px' }}>{post.category}</span>
                    <span style={{ fontSize: 12, color: 'var(--ink-soft)', fontWeight: 600 }}>{post.date}</span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(19px,2.4vw,22px)', letterSpacing: '-.4px', lineHeight: 1.2, margin: '0 0 10px' }}>
                    <Link href={`/blog/${post.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>{post.title}</Link>
                  </h3>
                  <p style={{ fontSize: 14.5, color: 'var(--ink-soft)', lineHeight: 1.7, margin: '0 0 16px', flex: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{post.excerpt}</p>
                  <Link href={`/blog/${post.slug}`} className={`${styles.action} press`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13.5, fontWeight: 700, color: 'var(--red)', textDecoration: 'none' }}>
                    <span className={styles.srOnly}>{post.title}: </span>Read more <span aria-hidden style={{ fontSize: 15 }}>→</span>
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120} style={{ marginTop: 20 }}>
          <Link href="/blog" className={`${styles.action} press`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15, color: 'var(--red)', textDecoration: 'none' }}>
            All blog &amp; news <span aria-hidden style={{ fontSize: 17 }}>→</span>
          </Link>
        </Reveal>

        {/* Grow daily — formerly its own full section, now a slim strip */}
        <Reveal delay={80} style={{ marginTop: 40, paddingTop: 28, borderTop: '1px solid var(--line)' }}>
          <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--red)' }}>Grow daily</span>
          <div className="r2" style={{ gap: 16, marginTop: 14 }}>
            <a href={SPOTIFY_URL} target="_blank" rel="noopener noreferrer" className={`${styles.growLink} press`} style={{ background: 'var(--ink)', color: '#fff' }}>
              <span>
                <span style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#5be584' }}>Podcast · Spotify</span>
                <span style={{ display: 'block', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 21, letterSpacing: '-.4px', marginTop: 4 }}>Hope for Today</span>
                <span style={{ display: 'block', fontSize: 13.5, opacity: .75, marginTop: 2 }}>Listen to inspired messages</span>
              </span>
              <span aria-hidden style={{ fontSize: 20 }}>→</span>
            </a>
            <Link href="/bible-plan" className={`${styles.growLink} press card-lift`} style={{ background: 'var(--paper)', color: 'inherit', boxShadow: '0 10px 26px rgba(27,19,14,.06)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <IconBadge icon={BookOpen} />
                <span>
                  <span style={{ display: 'block', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 21, letterSpacing: '-.4px', lineHeight: 1.1 }}>2026 Bible Reading Calendar</span>
                  <span style={{ display: 'block', fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 4 }}>A chapter a day, as one church</span>
                </span>
              </span>
              <span aria-hidden style={{ fontSize: 20, color: 'var(--red)' }}>→</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
