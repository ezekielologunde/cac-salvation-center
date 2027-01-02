import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { CopyNumber } from "./CopyNumber";
import s from "./giving.module.css";

const ZELLE = "(443) 675-8889";
const LEGAL_NAME = "Christ Apostolic Church Salvation Center Inc";
const EIN = "82-0578036";
const CARD = "https://give.tithe.ly/?formId=e825a9a7-4c8a-4ca3-9ca0-35fa0928767f";
const VERSE = "They have freely scattered their gifts to the poor; their righteousness endures forever.";

export default function GivingPage() {
  return (
    <main className={s.page}>
      <Nav />
      <section className={s.hero}>
        <div className={s.wrap}>
          <div><h1>Give with joy</h1><p className={s.verse}>&ldquo;{VERSE}&rdquo;<strong>2 Corinthians 9:9</strong></p></div>
          <div className={s.zelle}>
            <h2>Give with Zelle</h2>
            <span className={s.num}>{ZELLE}</span>
            <CopyNumber number={ZELLE} className={s.copy} />
            <ol><li>1. Open Zelle in your bank&rsquo;s app.</li><li>2. Send your gift to the number above.</li><li>3. In the memo, write your name and Tithes, Missions or Building.</li></ol>
          </div>
        </div>
      </section>
      <section className={`${s.band} ${s.card}`}>
        <div className={s.wrap}>
          <div><h2>Give by card</h2><p>Secure online giving through Tithe.ly.</p></div>
          <div className={s.buttons}><a href={CARD} target="_blank" rel="noopener noreferrer" className={`${s.white} press`}>Give by card</a></div>
        </div>
      </section>
      <section className={`${s.band} ${s.more}`}>
        <div className={s.wrap}>
          <h2>Other ways to give</h2>
          <ul>
            <li><h3>At church</h3><p>Cash or check at any Sunday service. Make checks payable to CAC Salvation Center.</p></li>
            <li><h3>By phone</h3><p>Call <a href="tel:+14432726794">443-272-6794</a> to set up a one-time or regular gift.</p></li>
            <li><h3>Tax records</h3><p>{LEGAL_NAME} is a 501(c)(3) nonprofit. Tax ID (EIN): <strong style={{ whiteSpace: "nowrap" }}>{EIN}</strong></p></li>
          </ul>
        </div>
      </section>
      <section className={s.build}>
        <Image src="/images/building-render.jpg" alt="Architect's drawing of the new church building" width={2560} height={1099} sizes="100vw" />
        <div className={s.in}><div className={s.wrap}>
          <h2>Help build our new home</h2>
          <div><p>A 357-seat sanctuary and a 450-seat banquet hall in Baltimore County. Write &ldquo;Building&rdquo; in your Zelle memo.</p><div className={s.buttons}><Link href="/building" className={`${s.red} press`}>See the building project</Link></div></div>
        </div></div>
      </section>
      <FooterExperience />
    </main>
  );
}
