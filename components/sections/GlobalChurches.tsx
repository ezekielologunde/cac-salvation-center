"use client";
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import styles from './HomeSections.module.css';

const pinSvg = (color: string) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill={color}>
    <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" />
  </svg>
);

const mapsUrl = (q: string) => `https://maps.google.com/?q=${encodeURIComponent(q)}`;

const US_COLOR = '#C53030';
const NG_COLOR = '#B7791F';

type Church = {
  city: string; name: string; address: string;
  href: string; external: boolean; cta: string;
  lat: number; lng: number;
};

const usChurches: Church[] = [
  { city: 'Philadelphia, PA', name: 'C.A.C Kingdom Embassy', address: '1107 Bleigh Ave, Philadelphia, PA 19111', href: 'https://cackingdomembassy.org', external: true, cta: 'Visit site', lat: 40.0523, lng: -75.0813 },
  { city: 'Catonsville, MD', name: 'C.A.C Palace Of Peace', address: '1451 N Rolling Rd, Catonsville, MD 21228', href: 'https://cacpalaceofpeace.org', external: true, cta: 'Visit site', lat: 39.2783, lng: -76.7347 },
  { city: 'Rosedale, MD', name: 'C.A.C Salvation City', address: '8330 Pulaski Highway, Unit P, Rosedale, MD 21237', href: '/salvationcity', external: false, cta: 'Learn more', lat: 39.3634, lng: -76.5098 },
];

const ngChurches: Church[] = [
  { city: 'Ilorin, Kwara', name: 'C.A.C Salvation Center — Ilorin', address: 'Fate-Tanke Road & Abdullahi Mohammed St, 240102', href: '/ilorin', external: false, cta: 'Learn more', lat: 8.4966, lng: 4.5426 },
  { city: 'Ilorin, Kwara', name: 'C.A.C Holyghost Chapel', address: 'Behind Emmanuel Baptist College, Ilorin, 240102', href: mapsUrl('C.A.C Holyghost Chapel, Behind Emmanuel Baptist College, Ilorin, Nigeria'), external: true, cta: 'Directions', lat: 8.4802, lng: 4.5524 },
  { city: 'Osogbo', name: 'C.A.C Salvation City Osogbo', address: 'Arogun mosa Omobasorun St, Oke-Baale, 230284', href: mapsUrl('C.A.C Salvation City, Arogun mosa Omobasorun St, Oke-Baale, Osogbo, Nigeria'), external: true, cta: 'Directions', lat: 7.7719, lng: 4.5624 },
  { city: 'Ilorin, Kwara', name: 'C.A.C Kingdom Embassy Ilorin', address: 'Reke, Ilorin, Kwara, Nigeria', href: mapsUrl('C.A.C Kingdom Embassy, Reke, Ilorin, Kwara, Nigeria'), external: true, cta: 'Directions', lat: 8.5024, lng: 4.5300 },
  { city: 'Osogbo, Osun', name: 'C.A.C Kingdom Embassy Osogbo', address: 'Osogbo, Osun State, Nigeria', href: mapsUrl('CAC Kingdom Embassy, Osogbo, Osun, Nigeria'), external: true, cta: 'Directions', lat: 7.7650, lng: 4.5750 },
];

function WorldMap() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    let map: any = null;
    let cancelled = false;

    (async () => {
      if (!document.getElementById('lf-css')) {
        const link = document.createElement('link');
        link.id = 'lf-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      const L: any = await new Promise(res => {
        if ((window as any).L) { res((window as any).L); return; }
        const s = document.createElement('script');
        s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        s.onload = () => res((window as any).L);
        document.head.appendChild(s);
      });

      if (!ref.current || cancelled) return;

      map = L.map(ref.current, {
        center: [20, -18],
        zoom: 2,
        minZoom: 1,
        maxZoom: 14,
        scrollWheelZoom: false,
        zoomControl: true,
        worldCopyJump: true,
      });

      L.tileLayer(
        'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }
      ).addTo(map);

      const dot = (color: string) => L.divIcon({
        className: '',
        html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.5);cursor:pointer;transition:transform .15s" onmouseover="this.style.transform='scale(1.4)'" onmouseout="this.style.transform='scale(1)'"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
        popupAnchor: [0, -10],
      });

      const all = [
        ...usChurches.map(c => ({ ...c, color: US_COLOR })),
        ...ngChurches.map(c => ({ ...c, color: NG_COLOR })),
      ];

      all.forEach(c => {
        const cta = c.href
          ? `<a href="${c.href}" target="${c.external ? '_blank' : '_self'}" rel="noopener noreferrer" style="display:inline-block;margin-top:6px;font-size:11px;font-weight:700;color:${c.color};text-decoration:none">${c.cta} →</a>`
          : '';
        L.marker([c.lat, c.lng], { icon: dot(c.color), title: c.name, alt: c.name })
          .addTo(map)
          .bindPopup(
            `<div style="font-family:Georgia,serif;min-width:190px">
              <div style="font-size:10px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:${c.color};margin-bottom:4px">${c.city}</div>
              <div style="font-size:13px;font-weight:700;color:#1B130E;line-height:1.3;margin-bottom:3px">${c.name}</div>
              <div style="font-size:11px;color:#888;line-height:1.4">${c.address}</div>
              ${cta}
            </div>`,
            { maxWidth: 260, closeButton: false }
          );
      });
    })();

    return () => { cancelled = true; map?.remove(); };
  }, []);

  return <div ref={ref} aria-label="Church locations" style={{ width: '100%', height: '100%', zIndex: 0 }} />;
}

// One compact, fully tappable row per church. The map above already carries the
// same details in its popups, so this is the no-map / quick-scan fallback.
function ChurchRow({ c, accent }: { c: Church; accent: string }) {
  const inner = (
    <>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, letterSpacing: '-.2px', lineHeight: 1.2 }}>{c.name}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 3 }}>
          {pinSvg(accent)} {c.city}
        </span>
      </span>
      <span className={styles.churchGo} style={{ fontSize: 12.5, fontWeight: 700, color: accent, whiteSpace: 'nowrap' }}>{c.cta} <span aria-hidden>→</span></span>
    </>
  );
  return c.external
    ? <a href={c.href} target="_blank" rel="noopener noreferrer" className={styles.churchRow}>{inner}</a>
    : <Link href={c.href} className={styles.churchRow}>{inner}</Link>;
}

export function GlobalChurches() {
  return (
    <section style={{ background: 'var(--cream-2)', padding: 'clamp(70px,9vw,120px) clamp(20px,5vw,64px)' }}>
      <div style={{ maxWidth: 1240, margin: '0 auto' }}>
        <Reveal style={{ textAlign: 'center', marginBottom: 40 }}>
          <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--red)' }}>One family, many homes</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(34px,5vw,66px)', letterSpacing: '-1.5px', margin: '12px 0 0', lineHeight: 1 }}>
            Worship with us around the world
          </h2>
          <p style={{ fontSize: 16, color: 'var(--ink-soft)', maxWidth: 560, margin: '16px auto 0' }}>
            Find a seat at one of our district churches in the U.S. or our extension churches in Nigeria — tap any pin for details.
          </p>
        </Reveal>

        {/* Single interactive world map */}
        <Reveal style={{ marginBottom: 28 }}>
          <div style={{ borderRadius: 22, overflow: 'hidden', boxShadow: '0 26px 60px rgba(27,19,14,.2)' }}>
            <div style={{ padding: '13px 20px', background: '#1B130E', display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: US_COLOR, flexShrink: 0, boxShadow: '0 0 0 2px rgba(197,48,48,.3)' }} />
                <span style={{ fontWeight: 800, fontSize: 12.5, color: 'rgba(255,247,239,.85)' }}>United States · 3 churches</span>
              </div>
              <span style={{ color: 'rgba(255,247,239,.2)', fontSize: 16 }}>|</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: NG_COLOR, flexShrink: 0, boxShadow: '0 0 0 2px rgba(183,121,31,.3)' }} />
                <span style={{ fontWeight: 800, fontSize: 12.5, color: 'rgba(255,247,239,.85)' }}>Nigeria · 5 churches</span>
              </div>
              <span style={{ marginLeft: 'auto', fontSize: 11, color: 'rgba(255,247,239,.4)', fontStyle: 'italic' }}>Click any pin · use + / − to zoom</span>
            </div>
            <div style={{ height: 'clamp(280px, 45vw, 420px)' }}>
              <WorldMap />
            </div>
          </div>
        </Reveal>

        {/* Compact lists: U.S. and Nigeria side by side on desktop */}
        <Reveal>
          <div className="r2" style={{ gap: '8px clamp(24px,5vw,64px)', alignItems: 'start' }}>
            <div>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(18px,2vw,22px)', letterSpacing: '-.4px', margin: '0 0 6px' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--red)', display: 'inline-block' }} />
                District Churches · United States
              </h3>
              {usChurches.map(c => <ChurchRow key={c.name} c={c} accent="var(--red)" />)}
            </div>
            <div>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(18px,2vw,22px)', letterSpacing: '-.4px', margin: '0 0 6px' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--gold)', display: 'inline-block' }} />
                Extension Churches · Nigeria
              </h3>
              {ngChurches.map(c => <ChurchRow key={c.name} c={c} accent="#B7791F" />)}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
