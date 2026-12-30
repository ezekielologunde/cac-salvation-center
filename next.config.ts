import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,

  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "*.cdninstagram.com" },
    ],
  },

  compiler: {
    removeConsole: { exclude: ["error"] },
  },

  async headers() {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://pagead2.googlesyndication.com https://www.google-analytics.com https://unpkg.com",
      "style-src 'self' 'unsafe-inline' https://unpkg.com",
      "img-src 'self' data: blob: https://img.youtube.com https://res.cloudinary.com https://*.cdninstagram.com https://www.googletagmanager.com https://www.google-analytics.com https://pagead2.googlesyndication.com https://unpkg.com https://tile.openstreetmap.org",
      "font-src 'self' https://unpkg.com",
      "connect-src 'self' https://*.supabase.co https://www.google-analytics.com https://analytics.google.com https://www.google.com https://vitals.vercel-insights.com https://tile.openstreetmap.org",
      // Admin voicemail playback: audio comes from short-lived Supabase Storage signed URLs.
      "media-src 'self' https://*.supabase.co",
      "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://maps.google.com https://www.google.com https://open.spotify.com",
      "object-src 'none'",
      "base-uri 'self'",
    ].join("; ");

    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "Content-Security-Policy", value: csp },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
        ],
      },
      {
        // Defense-in-depth: robots.txt disallows /admin from being crawled at
        // all, but this header stops it from being indexed even if a URL is
        // ever discovered another way (e.g. linked externally).
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
    ];
  },

  async redirects() {
    return [
      { source: "/leadership-meet-our-pastors", destination: "/leadership", permanent: true },
      { source: "/leadership-meet-our-pastors/", destination: "/leadership", permanent: true },
      { source: "/online-connect-to-our-services", destination: "/online", permanent: true },
      { source: "/online-connect-to-our-services/", destination: "/online", permanent: true },
      // /choir was removed on 2026-07-09 (commit 5a09ecc) but Google still
      // has it indexed; send it to the ministries page, where the choir lives now.
      { source: "/choir", destination: "/ministries", permanent: true },
      // city./ilorin./blog.cacsalvationcenter.org only rewrite their OWN
      // root ("/") to a dedicated page or section (see rewrites() below);
      // every other path just serves whatever page exists at that path in
      // this same shared app, e.g. city.cacsalvationcenter.org/about is a
      // byte-for-byte duplicate of /about on www with no rewrite or redirect
      // of its own, relying on that page's canonical tag alone (see
      // Decisions.md, "Micro-site subdomains are canonical"). Redirect those
      // non-root paths to www outright instead, so Search Console doesn't
      // pick up three more hosts' worth of the same site to crawl. Root is
      // untouched so the existing rewrite below still applies to it.
      // The path must also exclude anything with a file extension (images/,
      // videos/, fonts, favicon.ico, etc.) — those are static assets served
      // identically on every host, and redirecting them to www turns them
      // cross-origin, which the img-src/connect-src 'self' CSP then blocks
      // outright (this is why the Ilorin logo and photos stopped rendering).
      {
        source: "/:path((?!api/|_next/)(?!.*\\.[a-zA-Z0-9]+$).+)",
        has: [{ type: "host" as const, value: "city.cacsalvationcenter.org" }],
        destination: "https://www.cacsalvationcenter.org/:path",
        permanent: true,
      },
      {
        source: "/:path((?!api/|_next/)(?!.*\\.[a-zA-Z0-9]+$).+)",
        has: [{ type: "host" as const, value: "ilorin.cacsalvationcenter.org" }],
        destination: "https://www.cacsalvationcenter.org/:path",
        permanent: true,
      },
      {
        source: "/:path((?!api/|_next/)(?!.*\\.[a-zA-Z0-9]+$).+)",
        has: [{ type: "host" as const, value: "blog.cacsalvationcenter.org" }],
        destination: "https://www.cacsalvationcenter.org/:path",
        permanent: true,
      },
    ];
  },

  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "host" as const, value: "blog.cacsalvationcenter.org" }],
          destination: "/blog",
        },
        {
          source: "/",
          has: [{ type: "host" as const, value: "city.cacsalvationcenter.org" }],
          destination: "/salvationcity",
        },
        {
          source: "/",
          has: [{ type: "host" as const, value: "ilorin.cacsalvationcenter.org" }],
          destination: "/ilorin",
        },
        // Each micro-site answers /llms.txt about itself, not about the
        // Randallstown church (".txt" is exempt from the redirects above).
        {
          source: "/llms.txt",
          has: [{ type: "host" as const, value: "city.cacsalvationcenter.org" }],
          destination: "/salvationcity/llms.txt",
        },
        {
          source: "/llms.txt",
          has: [{ type: "host" as const, value: "ilorin.cacsalvationcenter.org" }],
          destination: "/ilorin/llms.txt",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
