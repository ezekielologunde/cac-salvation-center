import { googleReviews, REVIEW_AVERAGE, REVIEW_COUNT } from "@/lib/reviews";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.cacsalvationcenter.org";

/** Micro-sites that live on their own subdomains. Vercel rewrites each
 *  subdomain root to its page (next.config.ts) and the subdomain is the
 *  canonical URL for that page, so the sitemap entry and the page canonical
 *  must both use these. See Decisions.md ("Micro-site subdomains are canonical"). */
export const ILORIN_URL = "https://ilorin.cacsalvationcenter.org";
export const CITY_URL = "https://city.cacsalvationcenter.org";

/** Wider CAC family — real external sites this church belongs to (CACNA is
 *  the regional body; this assembly's own Superintendent, Pastor Dr.
 *  Hezekiah O. Ilufoye, is CACNA's Baltimore DCC Superintendent). CACNA's
 *  canonical host is cacna.org (the old cacna subdomain of this domain only
 *  redirects there). The whole family is listed in lib/network.json. */
export const CACNA_URL = "https://cacna.org";
export const CAC_WORLDWIDE_URL = "https://cacworld.org";
export const YYAM_URL = "https://yyam.cacna.org";
// The standalone Convention project (cacna-convention.vercel.app) 404s as of
// 2026-09-07 — its content was merged into the CACNA site (per that repo's
// own Changelog/Decisions), which has no single evergreen "/convention" URL,
// only per-year event pages (e.g. /events/cacna-2026, .../cacna-2027) that
// go stale every year. Point at CACNA's calendar instead, which always shows
// whichever convention is current or next. (cacna.org has no /en prefix now.)
export const CAC_CONVENTION_URL = `${CACNA_URL}/calendar`;
/** The 2027 convention's own pages on cacna.org (details, then registration). */
export const CACNA_2027_URL = `${CACNA_URL}/events/cacna-2027`;
export const CACNA_2027_REGISTER_URL = `${CACNA_URL}/events/cacna-2027/register`;

export const SITE = {
  name: "Christ Apostolic Church Salvation Center",
  shortName: "CAC Salvation Center",
  /** Known-by names people actually search — helps Google match and
   *  disambiguate this specific congregation from other, unrelated CAC
   *  assemblies in the Baltimore area (e.g. CAC Powerhouse, the Park Ave
   *  congregation) that share the generic "Christ Apostolic Church" name. */
  alternateNames: [
    "CAC Salvation Center",
    "Christ Apostolic Church, Salvation Center",
    "Christ Apostolic Church Salvation Center Baltimore",
    "CAC Randallstown",
    "CAC Baltimore-Maryland DCC",
  ],
  url: SITE_URL,
  description:
    "Real worship, real community — preaching the whole Gospel in a clear and undiluted manner. Join us Sundays at 10:30 AM ET, serving the Baltimore area from Randallstown, MD, and online.",
  telephone: "+1-443-272-6794",
  email: "info@cacsalvationcenter.org",
  address: {
    street: "10710 Marriottsville Rd",
    city: "Randallstown",
    region: "MD",
    postalCode: "21133",
    country: "US",
  },
  sameAs: [
    "https://www.facebook.com/CacSalvationCenterBaltimore",
    "https://www.instagram.com/salvationcenterbaltimore/",
    "https://www.youtube.com/channel/UCoogH4HuVXSn4okSpRlsDQA",
    "https://www.tiktok.com/@salvationcenterus",
  ],
} as const;

/** Public routes for the sitemap (path, priority). `url` overrides the
 *  sitemap URL when the page is canonical on a subdomain. */
export const ROUTES: { path: string; priority: number; url?: string }[] = [
  { path: "/", priority: 1 },
  { path: "/about", priority: 0.8 },
  { path: "/leadership", priority: 0.7 },
  { path: "/ministries", priority: 0.7 },
  { path: "/online", priority: 0.9 },
  { path: "/giving", priority: 0.8 },
  { path: "/building", priority: 0.8 },
  { path: "/prayer", priority: 0.8 },
  { path: "/devotional", priority: 0.7 },
  { path: "/bible-plan", priority: 0.7 },
  { path: "/salvation", priority: 0.8 },
  { path: "/salvationcity", priority: 0.8, url: CITY_URL },
  { path: "/events", priority: 0.7 },
  { path: "/events/good-women-anniversary", priority: 0.65 },
  { path: "/events/24th-anniversary", priority: 0.75 },
  { path: "/events/cacna-2026", priority: 0.75 },
  { path: "/events/cacna-2027", priority: 0.8 },
  { path: "/events/cacna-50th-anniversary", priority: 0.75 },
  { path: "/events/pilgrimage-2026", priority: 0.7 },
  { path: "/events/september-2026-fasting-prayer", priority: 0.65 },
  { path: "/events/macedonia-outreach", priority: 0.7 },
  { path: "/calendar", priority: 0.8 },
  { path: "/testimonies", priority: 0.7 },
  { path: "/ilorin", priority: 0.6, url: ILORIN_URL },
  { path: "/blog", priority: 0.6 },
  { path: "/blog/all", priority: 0.4 },
  { path: "/store", priority: 0.5 },
  { path: "/gallery", priority: 0.6 },
  { path: "/visit", priority: 0.9 },
  { path: "/faq", priority: 0.7 },
  { path: "/venue", priority: 0.75 },
  { path: "/contact", priority: 0.7 },
];

/** schema.org structured data (@graph: Church + WebSite) for rich results,
 *  local SEO, and AI answer-engines. */
export function churchJsonLd() {
  const churchId = `${SITE_URL}/#church`;
  const fullAddress = `${SITE.address.street}, ${SITE.address.city}, ${SITE.address.region} ${SITE.address.postalCode}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Church", "LocalBusiness"],
        "@id": churchId,
        name: SITE.name,
        alternateName: SITE.alternateNames,
        url: SITE_URL,
        logo: `${SITE_URL}/images/logo.png`,
        image: `${SITE_URL}/images/congregation.jpg`,
        description: SITE.description,
        telephone: SITE.telephone,
        email: SITE.email,
        priceRange: "Free",
        isAccessibleForFree: true,
        knowsLanguage: ["en", "yo"],
        knowsAbout: ["Christianity", "Pentecostalism", "Yoruba culture", "Nigerian diaspora community", "Prayer and fasting"],
        areaServed: ["Baltimore", "Randallstown", "Maryland", "United States"],
        hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`,
        geo: { "@type": "GeoCoordinates", latitude: 39.37797, longitude: -76.8505 },
        address: {
          "@type": "PostalAddress",
          streetAddress: SITE.address.street,
          addressLocality: SITE.address.city,
          addressRegion: SITE.address.region,
          postalCode: SITE.address.postalCode,
          addressCountry: SITE.address.country,
        },
        sameAs: SITE.sameAs,
        // Family links (see lib/network.json): Ilorin HQ is the parent
        // assembly, CACNA is the regional body this church belongs to.
        parentOrganization: { "@type": "Church", "@id": `${ILORIN_URL}/#church`, name: "Christ Apostolic Church Salvation Centre, Ilorin", url: ILORIN_URL },
        memberOf: { "@type": "Organization", name: "Christ Apostolic Church North America", url: CACNA_URL },
        founder: { "@type": "Person", name: "Pastor Dr. H.O. Ilufoye" },
        employee: [
          { "@type": "Person", name: "Pastor Dr. Hezekiah O. Ilufoye PhD", jobTitle: "Baltimore DCC Superintendent" },
          { "@type": "Person", name: "Pastor Felix Osunkiyesi", jobTitle: "Curate" },
          { "@type": "Person", name: "Pastor Alfred Aremo", jobTitle: "Associate Pastor" },
          { "@type": "Person", name: "Pastor Oludapo Eludoyin", jobTitle: "Associate Pastor" },
          { "@type": "Person", name: "Pastor Oyedeji Ojo", jobTitle: "Associate Pastor" },
          { "@type": "Person", name: "Pastor Enoch Ilufoye", jobTitle: "Assembly Pastor, CAC Kingdom Embassy" },
        ],
        openingHoursSpecification: [
          { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "09:25", closes: "12:30" },
          { "@type": "OpeningHoursSpecification", dayOfWeek: "Wednesday", opens: "19:00", closes: "20:30" },
          { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "19:00", closes: "20:30" },
        ],
        aggregateRating: { "@type": "AggregateRating", ratingValue: String(REVIEW_AVERAGE), reviewCount: String(REVIEW_COUNT), bestRating: "5", worstRating: "1" },
        review: googleReviews.map((r) => ({
          "@type": "Review",
          author: { "@type": "Person", name: r.name },
          reviewRating: { "@type": "Rating", ratingValue: String(r.rating), bestRating: "5", worstRating: "1" },
          reviewBody: r.quote,
        })),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE.name,
        alternateName: SITE.alternateNames,
        description: SITE.description,
        publisher: { "@id": churchId },
        inLanguage: "en-US",
      },
      {
        "@type": "PodcastSeries",
        "@id": `${SITE_URL}/#hope-for-today`,
        name: "Hope for Today",
        url: "https://open.spotify.com/show/0wFUgSZq4CuVuM0M9gRFUw",
        publisher: { "@id": churchId },
        inLanguage: "en-US",
      },
    ],
  };
}

/** Light site-wide graph for the root layout: the WebSite and its publisher
 *  only. The address, hours, pastors, rating and reviews live in
 *  churchJsonLd(), which is rendered just on the Randallstown pages (home,
 *  about, visit, contact). Every route in this app, including the Ilorin and
 *  Salvation City micro-sites, inherits the root layout, so putting the full
 *  Randallstown church there made those sites claim its address and reviews. */
export function websiteJsonLd() {
  const churchId = `${SITE_URL}/#church`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE.name,
        alternateName: SITE.alternateNames,
        description: SITE.description,
        publisher: { "@type": "Organization", "@id": churchId, name: SITE.name, url: SITE_URL, logo: `${SITE_URL}/images/logo.png` },
        inLanguage: "en-US",
      },
    ],
  };
}

/** BreadcrumbList JSON-LD for a deep page — pass the trail from Home to current. */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: `${SITE_URL}${t.path === "/" ? "" : t.path}`,
    })),
  };
}
