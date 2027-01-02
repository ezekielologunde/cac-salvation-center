import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { Explore3D } from "./Explore3D";
import s from "./building.module.css";

export const metadata = {
  title: "Building Project — CAC Salvation Center",
  description:
    "A multi-million dollar permanent home for the Salvation Center family — for worship, discipleship, youth, and missions. Partner with us as God builds.",
  alternates: { canonical: "/building" },
};

/** The first one is the step we are on; the page marks it. */
const PHASES = [
  { title: "Land and vision", text: "Securing a permanent site for the ministry." },
  { title: "Design and permits", text: "Sanctuary, fellowship hall, youth wing and pastoral offices." },
  { title: "Build", text: "Breaking ground and raising the house, debt-free." },
  { title: "Dedicate", text: "Opening the doors to the next generation." },
];
const GIFTS = [
  { amount: "$50", name: "Foundation Stone" },
  { amount: "$500", name: "Pillar" },
  { amount: "$5,000+", name: "Cornerstone" },
];
function Walkthrough({ className }: { className: string }) {
  return <div className={className}><iframe src="https://www.youtube-nocookie.com/embed/YwI_LqP1zpo?rel=0" title="Video walkthrough of the new church building" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div>;
}

export default function BuildingPage() {
  return (
    <main className={s.page}>
      <Nav />
      <section className={s.hero}><div className={s.wrap}><h1>A house for His name</h1></div></section>
      <Image className={s.render} src="/images/building-render.jpg" alt="Architect's drawing of the new church: gold roofs, glass doors and a tall cross" width={2560} height={1099} sizes="100vw" priority />
      <section className={`${s.band} ${s.facts}`}>
        <div className={s.wrap}>
          <div><b>357</b><span>seats in the sanctuary</span></div>
          <div><b>450</b><span>seats in the banquet hall</span></div>
          <div><p>A permanent home in Baltimore County for worship, discipleship, youth and missions.</p><div className={s.buttons}><Link href="/giving" className={`${s.white} press`}>Give to the building</Link></div></div>
        </div>
      </section>
      <section className={`${s.band} ${s.look}`}>
        <div className={s.wrap}>
          <h2>Take a look inside</h2>
          <Explore3D />
          <div className={s.pair}>
            <div><Walkthrough className={s.video} /><p>Video walkthrough</p></div>
            <div><a href="/images/building-floorplan.jpg" target="_blank" rel="noopener noreferrer" className={s.plan} aria-label="Open the first floor plan full size"><Image src="/images/building-floorplan.jpg" alt="First floor plan: sanctuary on the left, banquet hall on the right" width={2560} height={1707} sizes="(max-width: 960px) 100vw, 520px" /></a><p>First floor plan. Tap to see it larger.</p></div>
          </div>
        </div>
      </section>
      <section className={`${s.band} ${s.steps}`}>
        <div className={s.wrap}>
          <h2>Where we are</h2>
          <ol>{PHASES.map((p, i) => <li key={p.title} className={i === 0 ? s.now : undefined} aria-current={i === 0 ? "step" : undefined}><strong>{i === 0 ? "Step 1, now" : `Step ${i + 1}`}</strong><h3>{p.title}</h3><p>{p.text}</p></li>)}</ol>
        </div>
      </section>
      <section className={`${s.band} ${s.give}`}>
        <div className={s.wrap}>
          <h2>Choose your stone</h2>
          <ul>{GIFTS.map((g) => <li key={g.name}><b>{g.amount}</b><h3>{g.name}</h3></li>)}</ul>
          <div className={s.buttons}><Link href="/giving" className={`${s.red} press`}>Give to the building</Link></div>
          <p>Write &ldquo;Building&rdquo; in your Zelle memo. For a larger pledge, call a pastor on <a href="tel:+14432726794" style={{ whiteSpace: "nowrap" }}>443-272-6794</a>.</p>
        </div>
      </section>
      <FooterExperience />
    </main>
  );
}
