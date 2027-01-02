import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import s from "./leadership.module.css";

export const metadata = {
  title: "Our Pastors — CAC Salvation Center | Randallstown, MD",
  description: "Meet the pastoral team at CAC Salvation Center in Randallstown, MD — led by Superintendent Pastor Dr. Hezekiah O. Ilufoye and our associate pastors.",
  alternates: { canonical: "/leadership" },
};

/** size, x, y: how the photo sits in its frame, in frame widths, so every face is about the same size. */
const TEAM = [
  { name: "Pastor Felix Osunkiyesi", title: "Curate", file: "osunkiyesi", w: 680, h: 1024, at: [1.16, -0.03, 0], bio: "Works with the Superintendent in the daily care of the church: preaching, discipleship, and looking after the flock." },
  { name: "Pastor Alfred Aremo", title: "Associate Pastor", file: "aremo", w: 768, h: 971, at: [1.58, -0.235, -0.18], bio: "Teaches, prays and shepherds, so that every member grows up in Christ." },
  { name: "Pastor Oludapo Eludoyin", title: "Associate Pastor", file: "eludoyin", w: 768, h: 828, at: [1.9, -0.488, 0], bio: "Has a heart for evangelism and pastoral care, and serves in worship and prayer ministry." },
  { name: "Pastor Oyedeji Ojo", title: "Associate Pastor", file: "ojo", w: 640, h: 680, at: [1.18, -0.148, 0], bio: "Serves in worship, prayer and pastoral care, helping every member grow in Christ." },
  { name: "Pastor Enoch Ilufoye", title: "Assembly Pastor, CAC Kingdom Embassy", file: "enoch", w: 768, h: 512, at: [1.97, -0.485, -0.02], bio: "Leads CAC Kingdom Embassy in our Baltimore DCC family, a next-generation voice for the Gospel." },
];

/** The frame is 1 wide and 1.2 tall. */
function Portrait({ p, className, sizes }: { p: (typeof TEAM)[number]; className: string; sizes: string }) {
  const [size, x, y] = p.at;
  return (
    <div className={className} style={{ position: "relative", aspectRatio: "1 / 1.2", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: `${size * 100}%`, aspectRatio: `${p.w} / ${p.h}`, left: `${x * 100}%`, top: `${(y / 1.2) * 100}%` }}>
        <Image src={`/images/pastor-${p.file}.webp`} alt={p.name} fill sizes={sizes} />
      </div>
    </div>
  );
}

export default function LeadershipPage() {
  return (
    <main className={s.page}>
      <Nav />
      <section className={s.hero}>
        <div className={s.heroText}>
          <h1>Meet our pastors</h1>
          <h2>Pastor Dr. Hezekiah O. Ilufoye, PhD, and Evang. Mrs Victoria Ilufoye</h2>
          <p><strong>Baltimore DCC Superintendent and First Lady</strong></p>
          <p>They carry the vision that began in Ilorin, Nigeria, in 1997 and was planted here in 2002: to preach the whole Gospel and raise God&rsquo;s ambassadors.</p>
        </div>
        <div className={s.couple}><Image src="/images/pastor-couple.jpg" alt="Pastor Dr. H.O. Ilufoye and Evang. Mrs Victoria Ilufoye" fill priority sizes="(max-width: 800px) 100vw, 55vw" /></div>
      </section>
      <section className={`${s.band} ${s.team}`}>
        <div className={s.wrap}>
          <h2>Serving alongside them</h2>
          <ul className={s.five}>{TEAM.map((p) => <li key={p.name}><Portrait p={p} className={s.face} sizes="(max-width: 800px) 300px, 900px" /><h3>{p.name}</h3><strong>{p.title}</strong><p>{p.bio}</p></li>)}</ul>
        </div>
      </section>
      <section className={s.choir}>
        <Image src="/images/choir.jpg" alt="The Salvation Center choir singing in red robes" fill sizes="100vw" />
        <div className={s.wrap}>
          <h2>And our choir</h2>
          <p>Leading us in Spirit-filled worship every Sunday at 10:30&nbsp;AM.</p>
          <div className={s.buttons}><Link href="/visit" className={`${s.red} press`}>Plan a visit</Link><Link href="/about" className={`${s.glass} press`}>Read our story</Link></div>
        </div>
      </section>
      <FooterExperience />
    </main>
  );
}
