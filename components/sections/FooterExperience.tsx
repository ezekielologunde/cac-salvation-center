'use client';

import Link from 'next/link';
import Image from 'next/image';
import { CurrentYear } from '@/components/ui/CurrentYear';
import { FacebookIcon, InstagramIcon, YoutubeIcon, TikTokIcon } from '@/components/ui/SocialIcons';
import { haptic } from '@/lib/haptics';
import { NewsletterForm } from '@/components/sections/NewsletterForm';
import { CACNA_URL, CAC_WORLDWIDE_URL, YYAM_URL } from '@/lib/site';
import styles from './FooterExperience.module.css';

const socials = [
  { icon: <FacebookIcon />, title: 'Facebook', href: 'https://www.facebook.com/CacSalvationCenterBaltimore' },
  { icon: <InstagramIcon />, title: 'Instagram', href: 'https://www.instagram.com/salvationcenterbaltimore/' },
  { icon: <YoutubeIcon />, title: 'YouTube', href: 'https://www.youtube.com/channel/UCoogH4HuVXSn4okSpRlsDQA' },
  { icon: <TikTokIcon />, title: 'TikTok', href: 'https://www.tiktok.com/@salvationcenterus' },
];

const groups = [
  ['About us', [['/about', 'Who We Are'], ['/leadership', 'Leadership'], ['/ministries', 'Ministries'], ['/testimonies', 'Testimonies'], ['/salvation', 'Salvation']]],
  ['Watch and grow', [['/online', 'Watch Online'], ['/devotional', 'Devotional'], ['/bible-plan', 'Bible Reading Plan'], ['/prayer', 'Prayer'], ['/blog', 'Blog & News']]],
  ['Visit', [['/visit', 'Plan a Visit'], ['/events', 'Events'], ['/calendar', 'Calendar'], ['/faq', 'FAQ'], ['/contact', 'Contact']]],
  ['Give and more', [['/giving', 'Giving'], ['/building', 'Building Project'], ['/store', 'Store'], ['/venue', 'Hall Rental'], ['/gallery', 'Gallery']]],
] as const;

const sites = [
  [CAC_WORLDWIDE_URL, 'CAC Worldwide'],
  [CACNA_URL, 'CAC North America'],
  [YYAM_URL, 'CACNA YYAM (youth)'],
  ['https://cackingdomembassy.org', 'CAC Kingdom Embassy'],
  ['https://cacpalaceofpeace.org', 'CAC Palace of Peace'],
] as const;

export function FooterExperience() {
  return (
    <footer className={styles.footer}>
      <div className={styles.band}>
        <div className={styles.wrap}>
          <h2>Get updates from the family</h2>
          <NewsletterForm />
        </div>
      </div>

      <div className={styles.low}>
        <div className={styles.wrap}>
          <div className={styles.top}>
            <Link href="/" className={styles.church}>
              <Image src="/images/logo.png" alt="" width={512} height={384} sizes="118px" />
              <span><span>Christ Apostolic Church</span><strong>Salvation Center</strong></span>
            </Link>
            {/* The silver year, 2002 to 2027. Change or remove after the celebration on July 17, 2027. */}
            <Link href="/#anniversary-25" className={styles.years}>
              <b>25</b>
              <span><strong>years of God’s faithfulness</strong><span>Celebrating on July 17, 2027</span></span>
            </Link>
          </div>

          <nav aria-label="All pages" className={styles.groups}>
            {groups.map(([title, links]) => (
              <div key={title}>
                <h3>{title}</h3>
                {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
              </div>
            ))}
          </nav>

          <div className={styles.contact}>
            <p>
              <strong>Sundays, 10:30 AM</strong><br />
              <a href="https://maps.google.com/?q=10710+Marriottsville+Rd+Randallstown+MD" target="_blank" rel="noopener noreferrer">10710 Marriottsville Rd, Randallstown, MD&nbsp;21133</a><br />
              <a href="tel:+14432726794">443-272-6794</a>
              <a href="mailto:info@cacsalvationcenter.org">info@cacsalvationcenter.org</a>
            </p>
            <div className={styles.social}>
              {socials.map(s => (
                <a key={s.title} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.title} onClick={() => haptic('selection')} className="press">{s.icon}</a>
              ))}
            </div>
          </div>

          <div className={styles.sites}>
            {sites.map(([href, label]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label}</a>)}
            <Link href="/ilorin">CAC Ilorin HQ</Link>
            <Link href="/salvationcity">Salvation City</Link>
          </div>
          <p className={styles.legal}>© <CurrentYear /> Christ Apostolic Church Salvation Center, Baltimore DCC. Registered 501(c)(3) nonprofit. Donations are tax-deductible.</p>
          <p className={styles.legal}>Developed by CACNA IT Team &amp; <a href="https://howzstudios.pages.dev/" target="_blank" rel="noopener noreferrer">howzstudios</a></p>
        </div>
      </div>
    </footer>
  );
}
