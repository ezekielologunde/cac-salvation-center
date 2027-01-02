import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { CACNA_URL, CAC_WORLDWIDE_URL } from "@/lib/site";
import { ChurchJsonLd } from "@/components/seo/ChurchJsonLd";
import s from "./about.module.css";

export const metadata = {
  title: "About Us — CAC Salvation Center | Baltimore, MD Area",
  description: "Spirit-filled Christ Apostolic Church serving the Baltimore area from Randallstown, MD — founded on prayer, the Word, and authentic community. Meet our pastors and discover our story.",
  alternates: { canonical: "/about" },
};

const TENETS: [string, string][] = [
  ["The Holy Scriptures", "The Bible is the inspired, infallible Word of God."],
  ["The Trinity", "One God in three Persons: Father, Son, and Holy Spirit."],
  ["The Person of Christ", "The deity, virgin birth, sinless life, atoning death, bodily resurrection, and ascension of Jesus Christ."],
  ["The Fall of Man", "All have sinned and fall short of the glory of God."],
  ["Salvation by Grace", "Through faith in the finished work of Christ, not by works."],
  ["Repentance & Restitution", "A turning from sin that bears fruit in changed lives."],
  ["Water Baptism", "By immersion, in the Name of the Father, Son, and Holy Spirit."],
  ["The Lord’s Supper", "Bread and the cup, in remembrance of Him until He comes."],
  ["Sanctification", "A progressive work of the Holy Spirit, setting us apart unto God."],
  ["Baptism of the Holy Ghost", "With the evidence of speaking in other tongues, as the Spirit gives utterance."],
  ["Divine Healing", "Through the atoning work of Christ, for the body as well as the soul."],
  ["Tithes & Offerings", "Honoring God with the firstfruits and supporting His work."],
  ["The Second Coming", "The bodily return of Christ, the resurrection, and the eternal state."],
];
const HOMES: [string, string, string][] = [
  ["CAC Salvation Center", "Randallstown, Maryland", "/visit"],
  ["CAC Salvation Centre, Ilorin", "Our parent church in Nigeria", "/ilorin"],
  ["CAC Salvation City", "Rosedale, Maryland", "/salvationcity"],
  ["CAC Kingdom Embassy", "Philadelphia, Pennsylvania", "https://cackingdomembassy.org"],
  ["CAC Palace of Peace", "Catonsville, Maryland", "https://cacpalaceofpeace.org"],
];

export default function AboutPage() {
  return (
    <main className={s.page}>
      <ChurchJsonLd />
      <Nav />
      <section className={s.hero}>
        <div className={s.wide}><Image src="/images/choir.jpg" alt="The Salvation Center choir singing in red robes" fill priority sizes="100vw" /></div>
        <div className={s.card}>
          <h1>More than a greeting. A lifestyle.</h1>
          <p className={s.intro}>The Church is more than a building. It is a family, and that family has a name and a face here in Maryland.</p>
        </div>
      </section>
      <section className={s.ways}>
        <dl className={s.wrap}>
          <div className={s.row}><dt>Our mandate</dt><dd>Preach the whole Gospel in a clear and undiluted manner</dd></div>
          <div className={s.row}><dt>Our purpose</dt><dd>Build God&rsquo;s ambassadors here on earth</dd></div>
          <div className={s.row}><dt>Our promise</dt><dd>Everyone who walks through our doors finds a home</dd></div>
        </dl>
      </section>
      <section className={`${s.band} ${s.story}`}>
        <div className={s.wrap}>
          <h2>From Ilorin to Maryland</h2>
          <div className={s.chapter}>
            <div className={s.pic}><Image src="/images/ilorin-25th-anniversary.jpg" alt="Members of CAC Salvation Centre, Ilorin, Nigeria" fill sizes="(max-width: 800px) 100vw, 560px" style={{ objectPosition: "50% 0", transform: "scale(1.16)", transformOrigin: "50% 0" }} /></div>
            <div><strong>1997</strong><p>On July 6, our parent church, <Link href="/ilorin">CAC Salvation Centre, Ilorin</Link>, began in Nigeria under Pastor Dr. H.O. Ilufoye.</p></div>
          </div>
          <div className={s.chapter}>
            <div className={s.pic}><Image src="/images/congregation.jpg" alt="Members of CAC Salvation Center worshipping in Maryland" fill sizes="(max-width: 800px) 100vw, 560px" style={{ objectPosition: "50% 10%" }} /></div>
            <div><strong>2002</strong><p>The vision crossed the ocean. CAC Salvation Center was planted in Baltimore, Maryland.</p></div>
          </div>
          <div className={s.chapter}>
            <div className={s.pic}><Image src="/images/pastor-choir.jpg" alt="Pastor Dr. H.O. Ilufoye singing with the choir" fill sizes="(max-width: 800px) 100vw, 560px" style={{ objectPosition: "50% 20%" }} /></div>
            <div><strong>2027</strong><p>On July 17, we celebrate <Link href="/#anniversary-25">25 years of God&rsquo;s faithfulness</Link>, with sister churches on two continents.</p></div>
          </div>
        </div>
      </section>
      <section className={`${s.band} ${s.pastors}`}>
        <div className={s.wrap}>
          <h2>Meet our pastors</h2>
          <div className={s.portrait}><Image src="/images/pastor-couple.jpg" alt="Pastor Dr. H.O. Ilufoye and Evang. Mrs Victoria Ilufoye" fill sizes="(max-width: 800px) 100vw, 760px" /></div>
          <h3>Pastor Dr. Hezekiah O. Ilufoye and Evang. Mrs Victoria Ilufoye</h3>
          <p>They serve with Pastors Felix Osunkiyesi, Alfred Aremo, Oludapo Eludoyin, Oyedeji Ojo and Enoch Ilufoye.</p>
          <div className={s.buttons}><Link href="/leadership" className={`${s.red} press`}>Meet the full team</Link></div>
        </div>
      </section>
      <section className={`${s.band} ${s.faith}`}>
        <div className={s.wrap}>
          <h2>What we believe</h2>
          <p className={s.lead}>The thirteen tenets of the <a href={CAC_WORLDWIDE_URL} target="_blank" rel="noopener noreferrer">Christ Apostolic Church</a>. In North America we belong to <a href={CACNA_URL} target="_blank" rel="noopener noreferrer">CACNA</a>.</p>
          <div className={s.tenets}>
            {[TENETS.slice(0, 7), TENETS.slice(7)].map((half, c) => <div key={c}>{half.map(([t, d], i) => <details key={t} open={!c && !i}><summary>{t}</summary><p>{d}</p></details>)}</div>)}
          </div>
        </div>
      </section>
      <section className={`${s.band} ${s.homes}`}>
        <div className={s.wrap}>
          <h2>One family, many homes</h2>
          <ul className={s.names}>{HOMES.map(([n, p, h]) => <li key={n}><Link href={h}><strong>{n}</strong><span>{p}</span></Link></li>)}</ul>
          <div className={s.buttons}><Link href="/visit" className={`${s.red} press`}>Plan a visit</Link><Link href="/online" className={`${s.glass} press`}>Watch online</Link></div>
        </div>
      </section>
      <FooterExperience />
    </main>
  );
}
