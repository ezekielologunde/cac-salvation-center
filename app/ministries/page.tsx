import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import s from "./ministries.module.css";

export const metadata = {
  title: "Ministries — CAC Salvation Center",
  description:
    "Find your place to belong and serve at CAC Salvation Center — worship & choir, women's fellowship, youth and teenagers church, children's church, prayer, and media.",
  alternates: { canonical: "/ministries" },
};

const GROUPS: [string, string[]][] = [
  ["Brothers", ["Gideonite Brothers", "Blessed Brothers", "Victory Brothers", "Men's Group"]],
  ["Sisters", ["Mother in Israel", "Blessed Sisters", "Glorious Sisters", "Virtuous Women", "Sisters of Grace", "Mercy Group", "Unity Sisters"]],
  ["Young people", ["Children's Church", "Youth & Teenagers Church", "Youth & Young Adults"]],
  ["Serving teams", ["Ushers", "Protocols", "Publication Team", "Hall Renting Committee"]],
];

export default function MinistriesPage() {
  return (
    <main className={s.page}>
      <Nav />
      <section className={s.hero}>
        <div className={s.wrap}>
          <h1>There&rsquo;s a place for you here</h1>
          <p>We were never meant to do faith alone. Find a family within the family.</p>
        </div>
      </section>
      <section className={s.tiles}>
        <div className={`${s.wrap} ${s.grid}`}>
          <Link href="/visit#connect" className={`${s.tile} ${s.photo} ${s.big}`}>
            <Image src="/images/choir.jpg" alt="The choir singing in red robes" fill sizes="(max-width: 1000px) 100vw, 800px" style={{ objectPosition: "50% 30%" }} />
            <div><h2>Worship &amp; Choir</h2><p>Spirit-filled praise that leads the whole house into God&rsquo;s presence every Sunday.</p><span className={s.go}>Join the choir</span></div>
          </Link>
          <Link href="/prayer" className={`${s.tile} ${s.tred}`}>
            <div><span className={s.time}>5:00<small>AM</small></span><h2>Prayer</h2><p>Every morning we stand in the gap for our church and our city.</p><span className={s.go}>Join the prayer line</span></div>
          </Link>
          <Link href="/visit#connect" className={`${s.tile} ${s.photo} ${s.half}`}>
            <Image src="/images/worship.jpg" alt="Women leading worship in song" fill sizes="(max-width: 1000px) 100vw, 600px" style={{ objectPosition: "30% 20%" }} />
            <div><h2>Women&rsquo;s Fellowship</h2><p>Growing together in faith, prayer and service.</p><span className={s.go}>Connect with the sisters</span></div>
          </Link>
          <Link href="/visit#connect" className={`${s.tile} ${s.photo} ${s.half}`}>
            <Image src="/images/congregation.jpg" alt="Young people standing in worship" fill sizes="(max-width: 1000px) 100vw, 600px" style={{ objectPosition: "22% 0" }} />
            <div><h2>Youth &amp; Young Adults</h2><p>Raising the next generation as bold ambassadors of Christ.</p><span className={s.go}>Get involved</span></div>
          </Link>
          <Link href="/visit" className={`${s.tile} ${s.half} ${s.tcream}`}>
            <div><span className={s.time}>9:25<small>AM</small></span><h2>Children&rsquo;s Church</h2><p>A safe, joyful place for kids to meet Jesus, from Sunday School on.</p><span className={s.go}>Plan a visit</span></div>
          </Link>
          <Link href="/visit#connect" className={`${s.tile} ${s.half} ${s.tred}`}>
            <div><h2>Youth &amp; Teenagers Church</h2><p>Our young people now hold their own service, apart from Children&rsquo;s Church.</p><span className={s.go}>Connect with us</span></div>
          </Link>
          <Link href="/contact" className={`${s.tile} ${s.half} ${s.tink}`}>
            <div><h2>Media &amp; Online</h2><p>Carrying the service beyond our walls by streaming our worship to the world.</p><span className={s.go}>Serve on media</span></div>
          </Link>
          <Link href="/events/macedonia-outreach" className={`${s.tile} ${s.half} ${s.twhite}`}>
            <span className={s.logo}><Image src="/images/macedonia-logo.png" alt="" fill sizes="280px" /></span>
            <div><h2>Macedonia Outreach</h2><p>A yearly mission to rural ministers in places that are hard to reach.</p><span className={s.go}>Learn about the mission</span></div>
          </Link>
        </div>
      </section>
      <section className={`${s.band} ${s.more}`}>
        <div className={s.wrap}>
          <h2>Fellowships and groups</h2>
          <ul className={s.groups}>{GROUPS.map(([n, g]) => <li key={n}><h3>{n}</h3><ul>{g.map((x) => <li key={x}>{x}</li>)}</ul></li>)}</ul>
          <div className={s.ask}>
            <div><h3>Not sure where you fit?</h3><p>Send us your card and we will connect you with the right team.</p></div>
            <div className={s.buttons}><Link href="/visit#connect" className={`${s.red} press`}>Send my card</Link></div>
          </div>
        </div>
      </section>
      <FooterExperience />
    </main>
  );
}
