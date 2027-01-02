import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { ConnectCard } from "@/components/sections/ConnectCard";
import { ChurchJsonLd } from "@/components/seo/ChurchJsonLd";
import s from "./visit.module.css";

const Q = "10710+Marriottsville+Rd,+Randallstown,+MD+21133";
const DIRECTIONS = `https://maps.google.com/?q=${Q}`;
const MAP = `https://maps.google.com/maps?q=${Q}&z=14&output=embed`;
const FAQS = [
  { q: "What should I wear?", a: "Come as you are. Some members dress formally and others casually. All are equally welcome." },
  { q: "How long is the service?", a: "About 2 hours, from 10:30 AM to 12:30 PM." },
  { q: "Do you have childcare?", a: "Yes. Our Kids Ministry looks after children during the Sunday service." },
  { q: "Can I join online?", a: "Yes. Every Sunday service is streamed live. Wednesday and Friday services are online only." },
  { q: "Is Wakati Itusile for non-Yoruba speakers?", a: "It is mostly in Yoruba, our mother tongue. Even without the language, the worship and the presence of God carry across." },
];

const TIMES = [
  ["9:25", "Sunday School", "Come early to learn the Bible together. Children are welcome too."],
  ["10:30", "Worship begins", "Our welcome team greets you at the door. Then worship and Bible teaching."],
  ["12:30", "Stay a little", "The service ends. Join us for coffee and conversation."],
];

export default function VisitPage() {
  return (
    <main className={s.page}>
      <ChurchJsonLd />
      <Nav />
      <section className={s.hero}>
        <div className={s.heroText}>
          <h1>We&rsquo;re ready for you</h1>
          <p className={s.lead}>Come as you are this Sunday at 10:30 AM. Parking is available. Bring nothing but yourself.</p>
          <div className={s.buttons}>
            <a href="#connect" className={`${s.white} press`}>Tell us you&rsquo;re coming</a>
            <a href={DIRECTIONS} target="_blank" rel="noopener noreferrer" className={`${s.glass} press`}>Get directions</a>
          </div>
        </div>
        <div className={s.photo}><Image src="/images/congregation.jpg" alt="Church members standing in worship on a Sunday" fill priority sizes="(max-width: 800px) 100vw, 50vw" /></div>
      </section>
      <section className={`${s.band} ${s.clock}`}>
        <div className={s.wrap}>
          <h2>Your Sunday morning</h2>
          <ol className={s.times}>{TIMES.map(([t, h, p]) => <li key={t}><strong>{t}</strong><h3>{h}</h3><p>{p}</p></li>)}</ol>
        </div>
      </section>
      <section className={`${s.band} ${s.know}`}>
        <div className={s.wrap}>
          <h2>Good to know</h2>
          <dl className={s.grid}>{FAQS.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
          <Link href="/faq" className={s.link}>See all questions</Link>
        </div>
      </section>
      <section className={s.place}>
        <div className={s.map}>
          <iframe title="Map to CAC Salvation Center, 10710 Marriottsville Rd, Randallstown, MD" src={MAP} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
        <div className={s.pin}>
          <h2>Find us</h2>
          <p>10710 Marriottsville Rd,<br />Randallstown, MD 21133</p>
          <a className={s.link} href="tel:+14432726794">443-272-6794</a><a className={s.link} href="tel:+14107018315">410-701-8315</a>
          <div className={s.buttons}><a href={DIRECTIONS} target="_blank" rel="noopener noreferrer" className={`${s.red} press`}>Get directions</a></div>
        </div>
      </section>
      <section id="connect" className={`${s.band} ${s.card}`}>
        <div className={s.cardHead}><h2>Tell us you&rsquo;re coming</h2><p className={s.lead}>Your first visit, or ready to join? We would love to know you.</p></div>
        <div className={s.sheet}><ConnectCard /></div>
      </section>
      <FooterExperience />
    </main>
  );
}
