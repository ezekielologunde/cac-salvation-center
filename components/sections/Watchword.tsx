import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { Phone } from "lucide-react";

// Two daily-rhythm items in one band: the year's Watchword (left) and the
// morning Prayer Line (right). Previously two separate full-width sections.
export function Watchword() {
  return (
    <section style={{ background: "var(--cream-2)", padding: "clamp(48px,6vw,80px) clamp(20px,5vw,64px)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
      {/* The church's theme for the year, from the New Year flyer. */}
      <Reveal style={{ maxWidth: 820, margin: "0 auto clamp(36px,5vw,56px)", textAlign: "center" }}>
        <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: "2.5px", textTransform: "uppercase", color: "var(--red)" }}>Our 2027 theme</span>
        <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(28px,4vw,48px)", letterSpacing: "-0.02em", color: "var(--ink)", margin: "12px 0 0", lineHeight: 1.12, textWrap: "balance" }}>
          Your Year of Divine Favor and Supernatural Elevation
        </h2>
        <div style={{ marginTop: 12, fontSize: 12.5, fontWeight: 800, letterSpacing: "1.5px", textTransform: "uppercase", color: "var(--red)" }}>Psalm 75:6–7</div>
      </Reveal>
      <div className="r2c" style={{ maxWidth: 1180, margin: "0 auto", gap: "clamp(28px,5vw,64px)" }}>
        <Reveal>
          <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: "2.5px", textTransform: "uppercase", color: "var(--red)" }}>Our 2027 Watchword</span>
          <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(24px,3vw,38px)", letterSpacing: "-0.02em", color: "var(--ink)", margin: "16px 0 0", lineHeight: 1.18, textWrap: "balance" }}>
            “Deal bountifully with Your servant, that I may live and keep Your word.”
          </p>
          <p lang="yo" style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(15px,1.6vw,19px)", color: "var(--red-deep)", margin: "12px 0 0", lineHeight: 1.35, textWrap: "balance" }}>
            “Fi ọpọlọpọ ba iranṣẹ rẹ ṣe, ki emi ki o le wa laaye, ki emi ki o le ma pa ọrọ rẹ mọ.”
          </p>
          <div style={{ marginTop: 16, fontSize: 12.5, fontWeight: 800, letterSpacing: "1.5px", textTransform: "uppercase", color: "var(--red)" }}>
            <span style={{ textAlign: "center" }}>Psalm 119:17 · NKJV<br /><span lang="yo">Orin Dafidi, Orí 119, ẹsẹ 17</span></span>
          </div>
          <Link href="/devotional" className="press tap" style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 14, fontSize: 14.5, fontWeight: 700, color: "var(--red)", textDecoration: "none" }}>
            Read the daily devotional <span aria-hidden style={{ fontSize: 16 }}>→</span>
          </Link>
        </Reveal>

        <Reveal delay={120}>
          <div style={{ background: "linear-gradient(135deg,#D62828 0%,#9E1B1B 55%,#6B1010 100%)", borderRadius: 24, padding: "clamp(24px,3vw,32px)", color: "#fff", boxShadow: "0 18px 44px rgba(158,27,27,.28)" }}>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "2.5px", textTransform: "uppercase", color: "rgba(255,255,255,.7)" }}>Prayer Line</span>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(24px,2.6vw,32px)", letterSpacing: "-.8px", margin: "8px 0 4px", lineHeight: 1.05 }}>
              Start every day in prayer
            </h2>
            <p style={{ fontSize: 14.5, color: "rgba(255,255,255,.78)", lineHeight: 1.55, margin: "0 0 16px" }}>
              Daily at <strong style={{ color: "#fff" }}>5:00 AM ET</strong> — five minutes or fifty, come as you are.
            </p>
            <a href="tel:+18572166700" className="tap" style={{ display: "block", paddingBlock: 4, fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(24px,2.8vw,32px)", color: "#FFD9A8", textDecoration: "none" }}>
              (857) 216-6700
            </a>
            <div style={{ fontSize: 14, color: "rgba(255,255,255,.7)", margin: "4px 0 18px" }}>
              Access code: <strong style={{ color: "#fff" }}>531312</strong>
            </div>
            <a href="tel:+18572166700" className="btn-sheen press" style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "#fff", color: "var(--red)", fontWeight: 800, fontSize: 15, padding: "13px 26px", borderRadius: 999, textDecoration: "none" }}>
              <Phone size={17} strokeWidth={2} aria-hidden />
              Dial in now
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
