"use client";
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import styles from './GlobalChurches.module.css';

const mapsUrl = (q: string) => `https://maps.google.com/?q=${encodeURIComponent(q)}`;

const US_COLOR = '#C53030';
const NG_COLOR = '#B7791F';

type Church = {
  city: string; name: string; address: string;
  href: string; external: boolean; cta: string;
  lat: number; lng: number;
};

// This church: first in the list, with a larger pin over its neighbours'.
const HOME: Church = { city: 'Randallstown, MD', name: 'CAC Salvation Center', address: '10710 Marriottsville Rd, Randallstown, MD 21133', href: '/visit', external: false, cta: 'Plan your visit', lat: 39.37797, lng: -76.8505 };

const usChurches: Church[] = [
  HOME,
  { city: 'Philadelphia, PA', name: 'CAC Kingdom Embassy', address: '1107 Bleigh Ave, Philadelphia, PA 19111', href: 'https://cackingdomembassy.org', external: true, cta: 'Visit site', lat: 40.0523, lng: -75.0813 },
  { city: 'Catonsville, MD', name: 'CAC Palace of Peace', address: '1451 N Rolling Rd, Catonsville, MD 21228', href: 'https://cacpalaceofpeace.org', external: true, cta: 'Visit site', lat: 39.2783, lng: -76.7347 },
  { city: 'Rosedale, MD', name: 'CAC Salvation City', address: '8330 Pulaski Highway, Unit P, Rosedale, MD 21237', href: '/salvationcity', external: false, cta: 'Learn more', lat: 39.3634, lng: -76.5098 },
];

const ngChurches: Church[] = [
  { city: 'Ilorin, Kwara', name: 'CAC Salvation Center Ilorin', address: 'Fate-Tanke Road & Abdullahi Mohammed St, 240102', href: '/ilorin', external: false, cta: 'Learn more', lat: 8.4966, lng: 4.5426 },
  { city: 'Ilorin, Kwara', name: 'CAC Holyghost Chapel', address: 'Behind Emmanuel Baptist College, Ilorin, 240102', href: mapsUrl('C.A.C Holyghost Chapel, Behind Emmanuel Baptist College, Ilorin, Nigeria'), external: true, cta: 'Directions', lat: 8.4802, lng: 4.5524 },
  { city: 'Osogbo', name: 'CAC Salvation City Osogbo', address: 'Arogun mosa Omobasorun St, Oke-Baale, 230284', href: mapsUrl('C.A.C Salvation City, Arogun mosa Omobasorun St, Oke-Baale, Osogbo, Nigeria'), external: true, cta: 'Directions', lat: 7.7719, lng: 4.5624 },
  { city: 'Ilorin, Kwara', name: 'CAC Kingdom Embassy Ilorin', address: 'Reke, Ilorin, Kwara, Nigeria', href: mapsUrl('C.A.C Kingdom Embassy, Reke, Ilorin, Kwara, Nigeria'), external: true, cta: 'Directions', lat: 8.5024, lng: 4.5300 },
  { city: 'Osogbo, Osun', name: 'CAC Kingdom Embassy Osogbo', address: 'Osogbo, Osun State, Nigeria', href: mapsUrl('CAC Kingdom Embassy, Osogbo, Osun, Nigeria'), external: true, cta: 'Directions', lat: 7.7650, lng: 4.5750 },
];

// The few parts of Leaflet used here; it loads from a CDN, so there are no package types.
type LeafletMap = {
  panBy(offset: [number, number], options: object): void;
  remove(): void;
  attributionControl: { setPosition(position: string): void };
};
type Leaflet = {
  map(element: HTMLElement, options: object): LeafletMap;
  tileLayer(url: string, options: object): { addTo(map: LeafletMap): void };
  divIcon(options: object): object;
  marker(at: [number, number], options: object): { addTo(map: LeafletMap): { bindPopup(html: string, options: object): void } };
};

function WorldMap() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    let map: LeafletMap | null = null;
    let cancelled = false;

    (async () => {
      if (!document.getElementById('lf-css')) {
        const link = document.createElement('link');
        link.id = 'lf-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      const L = await new Promise<Leaflet>(res => {
        const page = window as unknown as { L?: Leaflet };
        if (page.L) { res(page.L); return; }
        const s = document.createElement('script');
        s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        s.onload = () => res(page.L!);
        document.head.appendChild(s);
      });

      if (!ref.current || cancelled) return;

      const wide = ref.current.clientWidth >= 700;
      const world = L.map(ref.current, {
        // Wide enough for both the U.S. and Nigeria at either size.
        center: [25, -36],
        zoom: wide ? 3 : 2,
        minZoom: 1,
        maxZoom: 14,
        scrollWheelZoom: false,
        zoomControl: true,
        worldCopyJump: true,
      });
      // The cards cover the bottom edge, so both countries sit higher and the map credit goes on top.
      map = world;
      if (wide) world.panBy([0, 40], { animate: false });
      world.attributionControl.setPosition('topright');

      L.tileLayer(
        'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }
      ).addTo(world);

      const dot = (color: string, size: number) => L.divIcon({
        className: '',
        html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.5);cursor:pointer;transition:transform .15s" onmouseover="this.style.transform='scale(1.4)'" onmouseout="this.style.transform='scale(1)'"></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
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
        L.marker([c.lat, c.lng], { icon: dot(c.color, c.name === HOME.name ? 24 : 14), zIndexOffset: c.name === HOME.name ? 1000 : 0, title: c.name, alt: c.name })
          .addTo(world)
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

function ChurchCard({ country, color, churches }: { country: string; color: string; churches: Church[] }) {
  return (
    <div className={styles.card}>
      <h3><i style={{ background: color }} aria-hidden />{country}</h3>
      <ul>
        {churches.map(({ name, city, href, external }) => (
          <li key={name}>
            {external
              ? <a href={href} target="_blank" rel="noopener noreferrer"><b>{name}</b><small>{city}</small></a>
              : <Link href={href}><b>{name}</b><small>{city}</small></Link>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GlobalChurches() {
  return (
    <section aria-labelledby="sister-churches" className={styles.section}>
      <div className={styles.wrap}>
        <Reveal><h2 id="sister-churches">One family, many homes</h2></Reveal>
        <div className={styles.map}><WorldMap /></div>
        <div className={styles.cards}>
          <ChurchCard country="United States" color={US_COLOR} churches={usChurches} />
          <ChurchCard country="Nigeria" color={NG_COLOR} churches={ngChurches} />
        </div>
      </div>
    </section>
  );
}
