"use client";
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import styles from './home.module.css';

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

// One compact, fully tappable row per church.
function ChurchRow({ c }: { c: Church }) {
  const inner = (
    <>
      <span><strong>{c.name}</strong>{c.city}</span>
      <span>{c.cta}</span>
    </>
  );
  return c.external
    ? <a href={c.href} target="_blank" rel="noopener noreferrer">{inner}</a>
    : <Link href={c.href}>{inner}</Link>;
}

/** Our sister churches. The map and its code only load when somebody asks for it. */
export function GlobalChurches() {
  const [map, setMap] = useState(false);
  return (
    <div className={styles.churches}>
      <div className={styles.head}>
        <h3>Our sister churches</h3>
        <button type="button" onClick={() => setMap(!map)} aria-expanded={map} className={styles.more}>
          {map ? 'Hide the map' : 'Show them on a map'}
        </button>
      </div>
      {map && <div className={styles.worldMap}><WorldMap /></div>}
      <div className={styles.churchLists}>
        <div>
          <h4>United States</h4>
          {usChurches.map(c => <ChurchRow key={c.name} c={c} />)}
        </div>
        <div>
          <h4>Nigeria</h4>
          {ngChurches.map(c => <ChurchRow key={c.name} c={c} />)}
        </div>
      </div>
    </div>
  );
}
