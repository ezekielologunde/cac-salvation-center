---
project: cac-salvation-center
type: changelog
status: active
last_updated: 2027-01-02
tags: [project/cac-salvation-center]
---

# Changelog

Condensed from `git log` (reconstructed from full history after unshallowing the clone). See [[Project]] for current state.

## 2027-01-02: Article pages in the magazine style

Every article at `/blog/<slug>` and `/ilorin/blog/<slug>` now matches the magazine blog page.
Shared pieces are in `components/blog/Article.tsx`. `lib/blogMagazine.ts` picks the top photo,
the large Bible quote and the three "Read next" stories (same preacher first). Ilorin keeps its green.

## 2027-01-02: Two Zoom recordings removed
- “Why Are Small Blessings Worth Praising God For?” and “Are You Prepared for Your Appointment with God?” no longer show a Spotify player: their episodes, both Zoom services, were removed from the church's show. The articles stay.

## 2027-01-02: New blog page
- `/blog` is redesigned as a magazine front page: sermons, devotionals, Bible studies, news and Ilorin messages mixed in cards of different sizes, with preacher portraits and church notices (events, store, hall) between them. `lib/blogMagazine.ts` picks the newest of each kind, so new posts move in by themselves; group photos from the church gallery rotate daily; the rows are laid out in `app/blog/page.tsx`.
- Type buttons, search and a preacher list swap the magazine for a results list. Filters live in the address (`?q=`, `?type=`, `?by=`). The page is about a quarter of its old size.
- `pastor.jpg` was labelled as Pastor Ilufoye in the gallery and Instagram sections; it is another minister. Labels corrected.
- New `/blog/all`: every title on one plain page, by preacher.
- `lib/blogIndex.ts` builds the list and shows a slug saved twice only once. The store, hall and event boxes are now notices inside the magazine.

## 2027-01-02: Articles from the other ministers
- 104 more sermon articles on `/blog`, in `lib/ministerArticles.ts`, from messages preached at the church by ministers other than Pastor (Dr.) H.O. Ilufoye. They sit in their own section, grouped by minister; messages with no named preacher come last. Each embeds its episode from the church's Spotify show.
- `churchNote` on a sermon article adds a short note in the church's own voice under the text. Used on marriage and family messages (domestic violence hotline) and two others (988).

## 2027-01-01: “Dr.” in Pastor Ilufoye's name
- The sermon articles and site keywords now say “Pastor Dr. Ilufoye” instead of “Pastor Ilufoye”.
- “Which Kingdom Do You Belong To?” and “Why God Wants You to Sing a New Song” no longer show a Spotify player: their episodes were removed for poor sound. `spotifyEpisodeId` is now optional.

## 2027-01-01: Sermon articles on the blog
- New `Sermon` blog category, fed by `lib/sermonArticles.ts` and shown in its own section on `/blog`. Each article retells one of Pastor (Dr.) H.O. Ilufoye's messages and embeds its episode from his own Spotify show. 32 articles, covering messages from May 2023 to August 2026; `/blog` shows the newest six and the rest behind “Show all”.
- Blog post bodies now support `## ` subheadings.

## 2027-01-01: Yoruba reference on the Watchword
- “Orin Dafidi, Orí 119, ẹsẹ 17” now sits beside “Psalm 119:17” on the homepage and devotional page.

## 2027-01-01: 2027 theme on the homepage
- “Your Year of Divine Favor and Supernatural Elevation” (Psalm 75:6–7), from the New Year flyer, above the Watchword.

## 2027-01-01: Church 21 Days of Prayer and Fasting
- Added January 4–24, 2027 to `specialEvents`, with the monthly fast’s times, conference line and Zoom. No theme yet.

## 2027-01-01: New year content
- The homepage and `/devotional` show the 2027 Watchword (Psalm 119:17) as current; the "Announced for 2027" blocks are gone. The Daily Confession on `/devotional` is the 2027 one, word for word from the church's card.
- Footer copyright years come from `components/ui/CurrentYear.tsx`, so they no longer need a yearly edit.
- The blog's "Upcoming Event" box picks the soonest event that is not over and has a link (`nextLinkedEvent` in `lib/events.ts`), and hides when there is none.
- `/events/cacna-2026` no longer asks visitors to register early, book a hotel or join a carpool now that the convention is over.
- `scripts/check-yearly-content.mjs` covers the above and runs in `npm test`.

## 2026-12-31: Tax ID on the Giving page
- `/giving` now shows the church's legal name, 501(c)(3) status and EIN (82-0578036) under “More ways to give”. Source: the IRS exempt organizations list, through ProPublica Nonprofit Explorer.

## 2026-12-30: Givelify removed
- The church does not use Givelify. Its card on `/giving` and its mentions on `/building`, the FAQ and site search are gone. Zelle, Tithe.ly, in-person and phone giving are unchanged.

## 2026-12-30: Prayer line time
- `/prayer` now gives the Good Women Prayerline time, daily at 8:00 AM ET, matching cacna.org.

## 2026-12-30: 21 Days of Prayer and Fasting
- Added the CACNA Youth and Young Adult event, January 3–23, 2027, from its flyer to `specialEvents`.

## 2026-12-30: Crossover Night at 9 PM
- The December fasting entry and the monthly Cross Over Service now start at 9:00 PM ET (was 10:00 PM).

## 2026-12-30: Reading plan weeks 35, 37 and 40
- Added from the official cards posted in the church's Bible reading group. Week 37 Thursday is printed “2 Cro 1” and entered as 2 Corinthians 1.
- The plan now covers weeks 21–52 with no gaps.

## 2026-12-29 — Phone line: staff extensions (built, not yet live)
- Menu option 5 reads out staff extensions from `VOICE_EXTENSIONS` and rings that person's mobile, with voicemail if they don't press 1 to accept. New routes `extension` and `extension-result`, `lib/voice/extensions.ts`, extension labels on `/admin/calls`, and `scripts/check-voice-routes.mjs` added to `npm test`. Prayer and urgent alerts now also text the church leader. A missed urgent call still alerts if its first database write was lost, and `/admin/calls` pages through open calls instead of stopping at 300. No database change. See [[Features]], [[Decisions]], [[Tasks]].

## 2026-12-29: Good Women prayer line, week 47 and video check
- `/prayer` shows the CACNA Good Women Prayerline, 10 Minutes with My Maker, (978) 890-8900, code 91919191. The flyer gives no time or day.
- Week 47 Sunday corrected from John 16 to John 21.
- `scripts/check-hero-video.mjs` now allows lazy iframes on `/online`; it had failed since the Spotify show embed was added.

## 2026-12-29: December fasting and prayer, reading plan weeks 46–52
- Monthly Fasting & Prayer entry now shows December 29–31, 2026, theme “Oh! Lord, act for the sake of your name.”, with the Crossover Night in the sanctuary.
- Weeks 46, 47, 50, 51 and 52 added to `lib/biblePlan.ts` from the weekly flyers (48 and 49 already matched). Week 47 Sunday is kept as printed (“John 16”); John 21 is probably meant. Weeks 35, 37 and 40 are still absent.

## 2026-12-29: Bible Study 41, 42 and 43 posts
- **Balaam's Blessings** (Numbers 22–24), **Leadership Transition and Inheritance** (25–27) and **Offerings for the Festivals** (28–29) added to `lib/blog.ts`, adapted from the Unified Bible Study Manual (41 and 42 from page photos, 43 from a document). Printed questions are shortened.
- Study 41's page 157 was not supplied, so its printed conclusion and prayer points are not included.
- Not in `CACNA_ORG_CANONICAL_SLUGS`: add them once the same posts are live on cacna.org.

## 2026-12-27: 25th Church Anniversary added
- July 17, 2027, theme “God’s Faithfulness”. Time and activities not yet decided.

## 2026-12-24: events synced with CACNA
- Added the 2027 Ministers Retreat (March 22–26, Zoom).
- Holy Land Pilgrimage now shows May 24–31, 2027, Israel only, $3,859 ($500 deposit); registration links to cacna.org.

## 2026-12-22 — Vercel pause; other sites moved to Cloudflare
- Vercel paused the Hobby team (HTTP 402) and then recovered. This site (`cac-salvation-center` project) was not moved and keeps running on Vercel. Other sites (preppa.live and several smaller ones) were moved to Cloudflare Workers. Details live in the Project Hub handoff "Vercel pause and Cloudflare moves", not in this repo.
- The voice system (PR #46) is unchanged by this. See [[Decisions]] and [[Tasks]].

## 2026-12-21 — Phone line: call filter and voicemail (built, not yet live)
- New `app/api/voice/*` Twilio webhooks, `lib/voice/*`, `/admin/calls` page, `calls` table migration (applied to Supabase 2026-12-22), daily purge cron in `vercel.json`, and `scripts/check-voice.mjs` added to `npm test`. See [[Features]], [[Security]], [[Tasks]].

## 2026-11-28 — Blog and Ilorin sermon SEO pass
- Per-post share images (`opengraph-image` / `twitter-image`) for `/blog/[slug]`, `/ilorin/blog/[slug]` and the Ilorin index; `lib/ogCard.tsx` now shrinks long titles.
- Richer metadata: keywords and Bible references pulled from each post, article section/tags/authors, Twitter `summary_large_image`, kind-aware titles ("| Devotional"), scripture in sermon titles.
- Structured data: `Blog` on the blog index, `CollectionPage`/`ItemList` on the Ilorin index, breadcrumbs on Ilorin pages, per-post image/keywords/wordCount on `BlogPosting`/`Article`.
- RSS feeds at `/blog/feed.xml` and `/ilorin/blog/feed.xml`, advertised via `<link rel="alternate">`.
- Sitemap now lists the Ilorin messages index and every sermon page (previously none were listed).
- Shared helpers: `lib/blogSeo.ts`; `resolvePost()` moved to `lib/blogFeed.ts`.
- Verified on the dev server (metadata, images, feeds, sitemap). `next build` could not run in this sandbox because Google Fonts could not be fetched.
- Noted, not changed: `dateModified` still equals the publish date (no edit timestamps exist for static posts).

## 2026-11-28 — Home page slimmed down (-12% desktop, -25% mobile)
- Measured rendered height before/after: desktop 10,438px → 9,190px (11.6 → 10.2 screens); mobile 15,870px → 11,843px (19.5 → 14.6 screens).
- **Instagram teaser** (`InstagramFeed.tsx`): the grid collapsed to one full-width square per post on phones (2,377px). Now `.igGrid` in `HomeSections.module.css`: 6 across on desktop, 3 across at ≤900px (≈537px on mobile).
- **Worship around the world** (`GlobalChurches.tsx`): kept the Leaflet map (shorter on phones, `clamp(280px,45vw,420px)`); the eight stacked church cards became compact tappable rows (`ChurchRow`), U.S. and Nigeria side by side on desktop. Same links, same data. 2,454px → 1,409px on mobile.
- **Grow daily** is no longer its own section: it is a slim two-link strip (Hope for Today podcast, Bible Reading Calendar) at the bottom of `LatestNews.tsx`. `Youth.tsx` deleted.
- **Prayer Line** merged into `Watchword.tsx` as a two-column band (verse left, red prayer card right; number, 5:00 AM ET and access code unchanged). `Impact.tsx` deleted; `Magnetic` is still used by `Hero`.
- News cards: phones show the two newest, desktop/tablet three (`.hideSm`).
- Pre-existing, untouched: `GlobalChurches.tsx` has five `no-explicit-any` ESLint errors in the Leaflet loader.

## 2026-11-28 — Blog and news featured on the home page
- New "News & devotionals" section on `/` (`components/sections/LatestNews.tsx`, placed after Upcoming events): three cards linking to `/blog/[slug]`, plus an "All blog & news" link. Picks the two newest news/event posts and the newest devotional, falling back to the newest of anything if one kind runs short.
- New `lib/blogFeed.ts` holds `fetchDbPosts()` (Supabase `blog_posts`, try/catch → `[]` per [[Decisions]]), `dbPostToBlogPost()` and `getHomeFeaturedPosts()`. `app/blog/page.tsx` now imports these instead of keeping its own copy, so `/blog` and the home page cannot drift. The home page fetch rides its existing `revalidate = 60`.

## 2026-11-21 — CACNA 2027 convention page; pilgrimage postponed
- New `/events/cacna-2027` (+ `specialEvents` entry, sitemap, search index): July 12–17, 2027, CAC Village, theme "Lessons from Israel's History". Only facts from CACNA's own 2027 entry; fees and the daily programme are deliberately omitted (unconfirmed) and the page points to `CACNA_2027_URL` / `CACNA_2027_REGISTER_URL` on cacna.org. No Offer in JSON-LD for the same reason. No social-image pattern exists in the repo, so none added.
- Holy Land Pilgrimage entry and `/events/pilgrimage-2026` rewritten to CACNA's wording: postponed to sometime in May 2027, dates and price to be confirmed, contact cacnapilgrimage@gmail.com. Price, deposit and payment details removed. New optional `ChurchEvent.datesTbc` hides add-to-calendar and keeps the event out of the `/events` JSON-LD graph (its start/end are a placeholder sort window only).
- `/blog` convention banner and `llms.txt` now point at the 2027 page; `CAC_CONVENTION_URL` stays the evergreen cacna.org calendar. `/events/cacna-2026` stays as the archive. The 25th anniversary copy (July 2027, date to be announced) was not touched; the owner must confirm it.

## 2026-11-11 — Ilorin and Salvation City stop inheriting Randallstown's SEO
- Found by an SEO audit and confirmed against the live sites: every route shares the root layout, so the Ilorin and Salvation City micro-sites carried the Randallstown church's full JSON-LD (address, pastors, AggregateRating, ~10 reviews), its `/llms.txt`, and its title/URL/photo in link previews.
- Root layout now renders only `websiteJsonLd()`; the full `churchJsonLd()` moved to `components/seo/ChurchJsonLd.tsx`, rendered on the home, about, visit and contact pages.
- Ilorin and Salvation City pages have their own Open Graph/Twitter tags; Salvation City gets its own `Church` JSON-LD (Rosedale address and contacts, no reviews or rating).
- `ilorin.` and `city.` answer `/llms.txt` about themselves (host rewrites in `next.config.ts`, routes `app/ilorin/llms.txt`, `app/salvationcity/llms.txt`).
- Left as designed: the cross-host sitemap and the redirect of non-root micro-site paths to www (Decisions.md, "Micro-site subdomains are canonical").

## 2026-11-11 — CAC network SEO, step 2
- Added `lib/network.json` (the shared CAC family data: cacna.org, yyam.cacna.org, this site, Ilorin HQ, Salvation City, cacworld.org) and `lib/network.ts`; `/llms.txt` now has a generated "The CAC family" section with people and podcasts.
- `CACNA_URL` is now `https://cacna.org` (it pointed at the `cacna.cacsalvationcenter.org` redirect); the convention link drops the `/en` prefix; added `YYAM_URL` and a footer link to YYAM.
- Church JSON-LD gains `parentOrganization` (Ilorin HQ), `memberOf` (CACNA) and a Hope for Today `PodcastSeries`. The Ilorin page's JSON-LD no longer names Baltimore as Ilorin's parent (it is the other way round); it lists the Baltimore churches as `subOrganization` and links Pastor Owoseni's Spotify show to him as its author.
- `npm test` runs `scripts/check-network-seo.mjs`.

## Foundational build-out
- Core public site pages, navigation, and information architecture established (home, about, ministries, events, visit, giving, store).
- Admin panel scaffolded with Supabase auth: announcements, blog, events, gallery, orders, prayer, testimonies, newsletter, contact, connect cards, store products, admin user management.
- Online store with Stripe Checkout, order confirmation emails via Resend, admin order management.
- Bible reading plan feature, added incrementally week by week (now through Week 33) — an ongoing, recurring content-update pattern rather than a one-time feature.

## Content & IA restructuring
- `40acf1f` Nav: restructure information architecture.
- `0c641ed` Nav: make Events menu featured events self-updating.
- `c5b0e18` Nav: fold events under the Events menu, no per-event links.
- `bdad9ee` Nav + footer: consolidate and tidy.
- `5a09ecc` Removed the choir page; `69c88e6` removed "Who we are" / "What people say" homepage sections — deliberate content simplification.
- `db1ffc4` Blog: 44 devotionals + Herald/Devotionals sort; choir page; children's corner; sisters list (large content commit).

## CAC family / affiliate integration
- `677c14a` 24th church anniversary event page; `6dfb19a` hybrid venue (in-person + Zoom).
- `7ea98d6` CACNA 2026 convention flyer details folded in.
- `ffd182b`, `e4c5a70`, `2389718`, `95d3f8c` — linking up the wider CAC family (CACNA, CAC Worldwide) with centralized, verified URLs and cross-links from the blog.
- `0bf2fbb` Ilorin satellite congregation page added (daily word, service times, TikTok, JSON-LD).

## Infrastructure & resilience
- `e36c685` Cut Vercel Image Optimization usage: offload gallery/Instagram images to source CDNs (Cloudinary).
- `76441e0` Fix Preview deployment failures: make build-time Supabase calls resilient (try/catch fallback pattern established).
- `7e8912d` Ignore local tooling artifacts (`.claude/`, `supabase/.temp/`).
- `9fc5528` Security: bump Next.js 16.2.7 → 16.2.12, pin `sharp` ≥0.35.3.

## Admin/auth hardening
- `9101e29` Admin: add self-service password reset flow.
- `0c8ef4f` Admin login: remove the "Forgot password?" button (superseded by the reset flow).

## SEO push
- Multiple dedicated commits: `0bd6fdf` (schema/keywords/reviews/breadcrumbs), `4936158` (keyworded H1), `23d113d` (rotating announcement bar), `3a02add` (blog structured data, event `lastModified`, noindex `/admin`), `045d64c` and `3e5e8fd` (Search Console rich-result error fixes), `5534408` (venue page retargeted for "hall rental" intent), `007b6df` (Search Console verification), `8f70b9f`/`a77e60d` (robots.txt cleanup of legacy WordPress paths).

## Forms & communications
- `50ef249` Improved search: weighted relevance, Google search fallback links.
- `86b942f` Department forward-to-staff picker on Contact & Prayer admin cards.
- `2d85a10` Fix newsletter signup: click-blocking overlay + RLS-blocked upsert.
- `a2d87da` Newsletter: harden against bad data, redesign the form.
- `ebd2fca` Fix Connect Card form: not submitting, now stored and visible in admin.
- `0627db4` Connect Card: send the submitter a confirmation email too.
- `4ea8a4d` Emails: add church logo to all headers, acknowledge every form that collects email.

## Recent (most recent commits at time of this audit)
- `0fac003` / `db99fb2` Sermon-to-blog automation: design spec and implementation plan added (not yet built — see [[Tasks]]).
- `5534408`, `045d64c`, `3e5e8fd` SEO fixes (Search Console warnings, venue page targeting).
- `b1c441e`, `7e56109`, `829b45d` Bible plan weeks 31–32 added, redesigned as mobile-first accordion.
- `6677735` Bible plan: Week 33 added (most recent commit as of this audit).

## Search Console indexing fixes (2026-09-07)
- Sitemap: `/salvationcity` and `/ilorin` were listed under `www` while their pages declare the `city.` / `ilorin.` subdomains as canonical, which Search Console reported as "Alternate page with proper canonical tag". `ROUTES` in `lib/site.ts` now carries an optional `url` override and the sitemap lists the canonical subdomain URLs; the two pages and the sitemap share the new `CITY_URL` / `ILORIN_URL` constants. See [[Decisions]].
- Sitemap: added the missing `/events/cacna-50th-anniversary` page (the page existed, the `ROUTES` entry did not).
- Redirects: `/choir` (page removed 2026-07-09 in `5a09ecc`, still indexed by Google) now 308s to `/ministries` instead of returning 404.
- Canonical hygiene: the root layout no longer sets `alternates.canonical: "/"`. Next.js metadata inheritance applied it to every page without its own canonical (`/store/success`, `/admin/login`, the 404 page), marking them as duplicates of the homepage. The homepage now sets it in `app/page.tsx`.
- Investigated and intentionally left alone: "Page with redirect" entries are the expected http→https, apex→www, trailing-slash and legacy-WordPress-slug 308s; "Blocked due to access forbidden (403)" is the Vercel Firewall deny rule on WordPress paths (`X-Vercel-Mitigated: deny`); "Blocked by robots.txt" is `/admin` or `/store/success` by design. Follow-ups in [[Tasks]].
- `CACNA_URL` in `lib/site.ts` now points at `https://cacna.cacsalvationcenter.org` (live on the CACNA Vercel project since early September) instead of `cacnorthamerica.vercel.app`, so every CACNA link on this site sends Google to the subdomain that should be indexed.

## Search Console follow-up round: subdomain redirects, lastmod, dead Convention links (2026-09-07)
- `next.config.ts`: `city.`, `ilorin.`, and `blog.cacsalvationcenter.org` each rewrite only their own root ("/") to a dedicated page; every other path was an unredirected, uncanonicalized duplicate of the same path on `www` (e.g. `city.cacsalvationcenter.org/about` served `/about` with no rewrite of its own, relying entirely on that page's canonical tag). Added a permanent redirect for every non-root, non-`/api`, non-`/_next` path on those three hosts to the same path on `www`.
- `app/sitemap.ts`: added `clampToNow()` so `lastModified` for an event page is never later than the sitemap's own build time. `EVENT_LAST_MODIFIED` holds the event's *date*, not an edit timestamp, so an upcoming event (e.g. the CACNA 50th, 2026-10-10) was advertising a future lastmod — which Google treats as untrustworthy and may use to distrust the rest of the sitemap.
- `CAC_CONVENTION_URL` in `lib/site.ts` pointed at `cacna-convention.vercel.app`, which now 404s. Repointed to `${CACNA_URL}/en/calendar` — CACNA has no single evergreen "/convention" URL, only per-year event pages that go stale annually, and the calendar always shows whichever convention is current or next.
- Found while verifying the above: a **second, unrelated dead link** — `https://cacnaconvention.org` (a completely different domain from `cacna-convention.vercel.app`, evidently a one-off vendor page for 2026 registration) returns "403 Access forbidden!" even to a normal browser, not just bots. It was hardcoded (not via `CAC_CONVENTION_URL`) in three places, one of them unconditionally visible regardless of whether the convention had already happened:
  - `app/blog/page.tsx`: an unconditional "Registration open — Register for CACNA 2026" banner, live on `/blog` since the convention itself was announced, still saying "Registration open" and linking to the dead domain a month and a half after the convention ended. Rewritten as an evergreen "CACNA National Convention" card linking to `CAC_CONVENTION_URL`.
  - `app/events/cacna-2026/page.tsx`: `CACNA_REG` fed both a JSON-LD `Offer.url` (unconditional) and two CTA buttons (already correctly gated behind `!isPast`, so not currently visible, but latent). Repointed `CACNA_REG` to `CAC_CONVENTION_URL` so the JSON-LD offer isn't citing a dead URL, without needing to touch the existing conditionals.
  - Same file: a plain-text "follow ... or cacnaconvention.org for updates" sentence in the (unconditionally-rendered) schedule section, stale now that the schedule can't change anymore. Removed.
  - The parallel dead link in the CACNA repo itself (`lib/conventions.ts`'s 2026 entry, feeding the identically-named `/events/cacna-2026` page on that site) is fixed in [ezekielologunde/cacnorthamerica#33](https://github.com/ezekielologunde/cacnorthamerica/pull/33).
- Still open, needs a Search Console action rather than a code change: the real `sitemap.xml` was never submitted there — only a dead `wp-sitemap.xml` from 2023 is registered. See [[Tasks]].

## Fix site-wide preload wasting LCP budget on every non-homepage page (2026-09-08)
Bluehost's Lighthouse Insights flagged Performance at 82% (Best Practices, Accessibility, SEO all 93-100%) with Largest Contentful Paint at 2.6s, just past Google's 2.5s "good" threshold. Investigated via the browser's own network/DOM inspection on `/blog`: the page has no `<img>` on it at all, yet a `<link rel="preload" as="image">` for a ~200KB YouTube maxres thumbnail (`img.youtube.com/vi/RX1NjOYtDxo/maxresdefault.jpg`) was firing anyway. That preload lived in the *root* `app/layout.tsx`, so every page inherited it, competing for network priority with each page's own actual LCP element, even though the image is only ever used by `components/sections/Hero.tsx`, which only `app/page.tsx` (the homepage) renders. Moved the preload out of the shared layout and into `app/page.tsx`'s own JSX — Next.js hoists a `<link>` rendered in a page into that route's `<head>` specifically, so now only the homepage (which actually needs it) pays for it. Verified: `/blog` and `/about` no longer reference `maxresdefault` at all; the homepage still preloads it correctly.

## Ilorin Messages: fix white-on-white hero, feature messages on the main blog (2026-09-20)
- **Bug fixed:** the Ilorin Messages pages (`app/ilorin/blog/page.tsx`, `app/ilorin/blog/[slug]/page.tsx`) rendered their white hero text on the pale page background, and the message cards lost their borders and green palette. Cause: both server components imported `ilorinColors` from `components/ilorin/IlorinChrome.tsx`, a `"use client"` file. A value exported from a client module reaches a server component as a client reference, not the value, so every palette key was `undefined` (the hero's CSS was literally `linear-gradient(170deg, undefined 0%, #094a2d 100%)` and was dropped by the browser). The palette now lives in `components/ilorin/colors.ts` (no directive), which `IlorinChrome.tsx`, both Messages pages, and the main blog import. `app/ilorin/page.tsx` was never affected because it defines its own local palette.
- **Feature:** `/blog` (Salvation Herald) has a new "From Ilorin" section between the featured block and The Herald: the three latest messages from `ILORIN_SERMONS_BY_DATE_DESC` as green-accented cards (topic, scripture, excerpt, date, minister, audio icon when a podcast link exists) linking to `/ilorin/blog/<slug>`, plus an "All N messages" link to `/ilorin/blog`. Those pages are served on `www` (only the `ilorin.` subdomain root is rewritten, see [[Decisions]]), so the links are plain internal paths. The messages are not copied into `lib/blog.ts`, so the Ilorin pages stay the single canonical source. See [[Features]].

## Bible plan: Week 38, and the blog's "This Week's Reading" box (2026-09-20)
- Week 38 (Isaiah, 2 Kings & Nahum → 2 Corinthians 2–6) added to `lib/biblePlan.ts` from the weekly reading flyer, which spells Monday's last reading "2 Chor 3"; read as 2 Corinthians 3. Weeks 35 and 37 have still not been supplied and are absent from the plan.
- **Bug fixed:** the "This Week's Reading" box on `/blog` (`ScriptureWidget` in `app/blog/page.tsx`) read `bibleReadingPlan[1]` and hardcoded the label "Week 2", so it showed Week 22's readings under the wrong number (the plan starts at Week 21). It now picks the highest-numbered week and labels it from the data, so it follows each newly added week without another edit.

## Blog: Unified Bible Study Manual Lessons 30 and 31 (2026-09-26)
- Two static posts appended to `POSTS` in `lib/blog.ts`, adapted from the church's weekly Unified Bible Study Manual handouts (same pattern as Lesson 29, "Purity and Restitution"): **The Nazirite Vow and the Priestly Blessing** (Lesson 30, Numbers 6) and **Offerings from the Tribal Leaders** (Study 31, Numbers 7). New posts go at the *end* of the array because `POSTS[0]` is the featured card on `/blog`; the blog's static params and `app/sitemap.ts` both read `POSTS`, so no other wiring was needed.
- Editorial choices: Lesson 30's handout lists "no marriage with foreign women" among the Nazirite restrictions and calls the vow "not voluntary", but Numbers 6 contains neither (v. 2 says anyone may choose it), and the handout's own conclusion says the vow is for "those who choose". The post follows the chapter text. See [[Features]].

## Leadership: Pastor Oyedeji Ojo added (2026-10-07)
- Pastor Oyedeji Ojo added to the pastoral team: new entry in the `team` array in `app/leadership/page.tsx`, named in the team sentence on `app/about/page.tsx`, and added as a `Person` in the organization structured data in `lib/site.ts`. The leadership roster is hardcoded in these places (there is no CMS or database table for pastors), so a new pastor means editing all three.
- Photo added at `public/images/pastor-ojo.webp` (640px wide). Title ("Associate Pastor") and bio are placeholders modeled on the other associate pastors; replace with his actual details. See [[Features]].

## Homepage: 25th anniversary "Save the Date" section (2026-10-17)
- New `components/sections/Anniversary25.tsx`, rendered on the homepage right after `Watchword` (`app/page.tsx`, lazy-loaded like the other below-fold sections). Text-only for now: church logo, "Save the date · July 2027", a large gold "25", "Celebrating 25 years of CSC Salvation Center", the church address, "Exact date and details to be announced", and a link to `/events`.
- No exact date or venue is confirmed yet; the address shown is the church's own. Once the poster image exists, add it to this section and update the date line. See [[Features]].

## Homepage: 25th anniversary poster added (2026-10-17)
- Poster (`public/images/25th-anniversary-poster.webp`, 1122x1402, AI-generated by the church from the supplied prompt) now sits beside the text in `components/sections/Anniversary25.tsx`; the earlier text-only giant "25" was dropped since the poster carries it. The poster's own footer says "Date and details to be announced", so update both the poster and the section text once the date is set. See [[Features]].

## Bible plan Weeks 41 & 42, and Bible Study 33 post (2026-10-18)
- Weeks 41 (Jeremiah → James 4–5, 1 Peter 1–3) and 42 (Lamentations, Obadiah & Jeremiah → 1–2 Peter) added to `lib/biblePlan.ts` from the weekly flyers. Weeks 35, 37 and 40 have not been supplied and remain absent. Week 42's Friday is a reflection prompt, covered by the shared `FRIDAY_REFLECTION`.
- Flyer shorthand normalised: "Jere"/"Jer" → Jeremiah, "Lamentation" → Lamentations, "Jam" → James, "Pet" → Peter, "2King"/"2Chr" → 2 Kings/2 Chronicles, "Ps" → Psalm(s). Interpreted typos: Week 42 Monday's "1 P4-5" read as 1 Peter 4–5 (Sunday already reads 1 Peter 4, so the overlap is as printed); Week 41 Sunday "27-29,24" kept in flyer order. The "This Week's Reading" box on `/blog` now shows Week 42 automatically.
- Static post **Consequences of Complaints** (Study 33, Numbers 10–11) appended to the end of `POSTS` in `lib/blog.ts`, adapted from the Unified Bible Study Manual handout. Where the handout summarises loosely (e.g. "God appointed 70 elders", "fire consumed part of the camp"), the post follows the chapter text of Numbers 10–11. See [[Features]].

## Homepage hero: 25th anniversary pill (2026-10-18)
- `components/sections/Hero.tsx` has a gold "25 · Celebrating 25 years · July 2027 →" pill above the "Sundays" badge. It links to `#anniversary-25`, the id now on the `Anniversary25` section, so it scrolls to the poster. Checked at desktop and 375px width (no horizontal overflow). Remove the pill once the anniversary has passed. See [[Features]].

## Bible plan Weeks 43 & 44, and Bible Study 36 & 37 posts (2026-11-01)
- Weeks 43 (Ezekiel 1–15 → John 1–5) and 44 (Ezekiel 16–30 → John 6–10) added to `lib/biblePlan.ts` from the weekly flyers. Week 39 was re-supplied and already matched the existing entry. Flyer typos normalised: "Eze" → Ezekiel, "Joh 8" → John 8, "PS134" → Psalm 134.
- Static posts **Israel's Fear and Rebellion** (Study 36, Numbers 14) and **Offerings' Ordinance in Canaan and Korah's Rebellion** (Study 37, Numbers 15–16) appended to `POSTS` in `lib/blog.ts`, adapted from the Unified Bible Study Manual pages. Study 37's page-143 consequences text and the printed "Questions for Reflection" are paraphrased. See [[Features]].

## Bible plan Week 45 (2026-11-08)
- Week 45 (Ezekiel 31–45 → John 11–15) added to `lib/biblePlan.ts` from the weekly flyer; "Eze" normalised to Ezekiel, "Ps" to Psalm. Weeks 35, 37 and 40 are still absent. See [[Features]].

## Bible plan Weeks 48 & 49, and Bible Study 40 post (2026-12-08)
- Weeks 48 and 49 added to `lib/biblePlan.ts` from the weekly flyers; "Ps", "Neh" and "Rev" spelled out. Weeks 35, 37, 40, 46 and 47 have not been supplied.
- Post **Trusting God's Provision and Responding to His Discipline** (Study 40, Numbers 20–21) added to `lib/blog.ts`. The handout's inside heading reads "Aaron's Staff Blossoms" (Study 38's title), so the file name's title is used. Where the handout is loose (water arrives at 20:11, not 20:2–8) the post follows the chapter. See [[Features]].

## Watch page: recent livestreams (2027-01-02)
- `/online` reads the channel's Live tab (`lib/sermons.ts`, parsed in `lib/livestreams.ts`) instead of falling back to three fixed 2023 videos. Parts of a stream that restarted are grouped as one service. If YouTube cannot be read at run time the page throws, so the last good copy stays up. Checked by `scripts/check-livestreams.mjs`.

## Homepage redesign (2027-01-02)
- Hero unchanged, then five sections: `ThisSunday`, `WatchListen` (newest livestream), `Events` (25th anniversary, date from `lib/events.ts`, plus the next two), `LatestNews` (one Herald story and two headlines), `PastorWelcome` (visit and give buttons). One light background, red only for buttons and links. Shared styles: `components/sections/home.module.css`. Kept sparse on purpose.
- Moved: `Watchword` (theme and Watchword) to `/about`; sister churches and the world map to `/visit`, opened on tap; weekly times and prayer line are on `/online#schedule`.
- Removed from the site: `Testimonials`, `Anniversary25`, `WhatToExpect`, `InstagramFeed` (the footer links to Instagram; `/api/instagram` is no longer called).
- The full menu now starts at 1,181px; tablets get the menu button, because the full menu was cut off there.
- "Watch Live" opens the Zoom room during service times and `/online` otherwise. The times live in `lib/serviceTimes.ts`, in Eastern Time wherever the visitor is; checked by `scripts/check-service-times.mjs`.

## Anniversary date (2027-01-02)
- July 17, 2027 is confirmed for the 25th anniversary. The poster now prints it, with "Time to be announced" (`public/images/25th-anniversary-poster-july-17.webp`, a new file name so browsers do not keep the old picture), and the calendar page's Church Anniversary entry gives the date.

## Homepage: original design back, with join online (2027-01-02)
- The homepage from before the five-section redesign is back, at the church's request: 2027 theme and Watchword, anniversary, scrolling banner, pastor's word, weekly services, events, news, sister churches with the map, come visit, Instagram. The theme and sister churches leave `/about` and `/visit` again.
- New: **Join the service online** (`JoinOnline.tsx`) after the Watchword: the coming Sunday, weekday services, Zoom button and meeting ID, and a player that shows the broadcast while YouTube is live, otherwise the last one. The button names the service while one is on (`JoinZoomLink.tsx`).
- The hero pill and anniversary section say July 17, 2027. "2026" is dropped from the Bible Reading Calendar link.
- `/api/instagram` reads the feed through `lib/instagram.ts`. Tablets keep the menu button, and "Watch Live" still opens Zoom during a service.

## Homepage sections, one at a time (2027-01-02)
- **Theme, Watchword, prayer line** (`Watchword.tsx`): one band each instead of sharing one. The theme is on red and now reads "My Year of Divine Favor and Supernatural Elevation"; the Watchword is centred on white; the prayer line is on a dark band with a large heading.
- **Join online** (`JoinOnline.tsx`): centred on cream, with the Zoom button first, one large player, and the three service times under it.
- **25th anniversary** (`Anniversary25.tsx`): the choir photo behind a deep red, a large heading, the date in gold, and the poster as a tilted card. The scrolling banner (`Testimonials.tsx`) is removed.
- **Pastor's message** (`PastorWelcome.tsx`): one large quote on dark brown with the portrait on the right. The rest of the message is no longer on the homepage.
- **Weekly services** (`WhatToExpect.tsx`): Sunday Worship first, a church photo beside a deep red panel, with Bible Study and Wakati Itusile under it on peach.
- **Upcoming events** (`Events.tsx`): the next event large in a dark box with its date in orange, and the three after it as a list. Still sorted from `lib/events.ts`.
- **News and devotionals** (`LatestNews.tsx`): one wide photo with the Pastor's newest sermon on a red card over its corner, and the newest devotional and news beside it. Stories come from `pickStories`, like the blog page (`getHomePosts` replaces `getHomeFeaturedPosts`).
- **Sister churches** (`GlobalChurches.tsx`): on red, a wide map zoomed to the U.S. and Nigeria, with a white card of churches for each country over its edge. CAC Salvation Center comes first and has a larger pin.
- **Come visit** (`PlanVisit.tsx`): on cream, a wide street map with Visit, Call and Email under it. Phone numbers and email are now links.
- **Instagram** (`InstagramFeed.tsx`): on white, five posts in a row with the newest one largest in the middle. Posts keep their own shape, from Instagram's 4:5 up to square.
- **Bottom of the page** (`FooterExperience.tsx`, on every page): a red sign-up band, then the logo and the 25-year celebration, all pages in four groups, contact and social links. The Wednesday, Friday and prayer line times are no longer repeated here. The 25-year line needs changing after July 17, 2027.
- **After a read-through**: service times are listed once (Weekly services), our own 21-day fast is the large event (`lead` in `lib/events.ts`), the other is named "CACNA Youth 21 Days of Prayer & Fasting", and the Pastor is "Pastor Dr. H.O. Ilufoye" everywhere.

## Other pages, one at a time (2027-01-02)
- **Plan a visit** (`app/visit/page.tsx`, `visit.module.css`): a red and photo opening, the Sunday morning in three large times, every answer open, a full-width map, then the connect card. The form is now its own component (`components/sections/ConnectCard.tsx`): name, email and phone first, with the address and groups folded under one line. It sends the same fields to `/api/contact` as before.
- **About** (`app/about/page.tsx`, `about.module.css`): the choir photo with the opening words over its corner, the mandate, purpose and promise as three lines, the story as 1997, 2002 and 2027 with a photo each, and the thirteen tenets opening when tapped. Core Values was removed (it repeated the mandate). The photos beside 1997 and 2002 are recent ones.
- **Leadership** (`app/leadership/page.tsx`, `leadership.module.css`): the superintendent and first lady beside the title, five portraits framed so the faces are the same size (`at` in `TEAM`), then the choir. Bios shortened from the old page.
- **Ministries** (`app/ministries/page.tsx`, `ministries.module.css`): the ministries as blocks of different sizes (photo, time or logo), then the fellowships and groups by name. Choir, women and youth now link to the connect card on `/visit#connect`, where a group can be ticked, instead of the contact page.
- **Youth & Teenagers Church** added to Ministries: it now holds its own service, apart from Children's Church. Day and time not known yet, so none is shown.
- **Watch Online** (`app/online/page.tsx`, `online.module.css`): Zoom button and weekly times beside the player, six past services in a list, and three Spotify shows (church, Pastor Dr. Hezekiah Ilufoye, Ilorin). The live switch, video markup for Google and the "keep the last good copy" guard are unchanged.
- **Events** (`app/events/page.tsx`, `events.module.css`): upcoming events in one block per month, the church's own event in red and the 25th anniversary with its poster, then weekly and monthly services; past events open when tapped. Events from the database and the Google event markup are unchanged. The monthly fast in `lib/events.ts` moved from December 29–31, 2026 to January 29–31, 2027, without December's theme; it does not repeat by itself and needs new dates each month.
- **Calendar** (`app/calendar/`): a month people can page through for a year, with everything on the chosen day beside it; rules for which service falls on which day are in `days.ts`. Events added in the admin now show on it too, through `lib/db-events.ts`, shared with the Events page. Their times were printed five hours early (four in summer); fixed.
- **Giving** (`app/giving/`): Zelle number with a copy button and three steps beside the welcome, then card (Tithe.ly), other ways, tax ID and the building. The fund and amount buttons are gone: the choice was never passed to Tithe.ly.
- **Building Project** (`app/building/`): the architect's drawing full width, seat numbers, video and floor plan, the four steps with step 1 marked as current, then gift amounts.
- **3D church** (`app/building/scene.ts`, `Explore3D.tsx`): the new building in three.js, measured off the floor plan (heights by eye from the drawing), with the roof cut away to show pews and tables. It loads only when opened. The homepage has a building section linking to it (`components/sections/BuildingProject.tsx`), and the footer credits CACNA IT Team and howzstudios.
