---
project: cac-salvation-center
type: features
status: active
last_updated: 2026-12-29
tags: [project/cac-salvation-center]
---

# Features

See [[Architecture]] for how these are implemented.

## Implemented

- **Public marketing site**: home, about, ministries, leadership (pastoral team roster hardcoded in `app/leadership/page.tsx`, `app/about/page.tsx`, `lib/site.ts`), visit/what-to-expect, venue/hall-rental info, online/watch-live (Zoom-first), youth, giving.
- **Events**: a general events listing plus several dedicated one-off landing pages (24th anniversary, CACNA 2026, Good Women anniversary, Macedonia outreach, pilgrimage 2026), a single source of truth for event ordering, and a homepage announcement bar that rotates through upcoming events automatically.
- **Blog / devotionals**: list + detail pages, mixing static devotional posts with Supabase-backed admin-authored posts; cross-links to the wider "CAC family" of sites (CACNA, CAC Worldwide, CAC Convention). The blog page also features the three latest Ilorin Sunday messages in a "From Ilorin" section, linking into the Ilorin Messages archive. The home page features three recent posts (two news/event, one devotional) in a "News & devotionals" section, sourced via `lib/blogFeed.ts` (static + Supabase). The same section ends with a "Grow daily" strip linking the Hope for Today podcast and the Bible Reading Calendar. The daily Prayer Line (5:00 AM ET) shares a band with the year's Watchword.
- **Sermon articles**: posts in `lib/sermonArticles.ts` (category `Sermon`) written from Pastor (Dr.) H.O. Ilufoye's recorded messages, each with its Spotify episode embedded where it is online; `lib/ministerArticles.ts` holds the other ministers' messages. `churchNote` adds a safety note in the church's voice. Written by hand and reviewed, separate from the planned automation in this list. Nothing personal to other people goes in them.
- **Bible reading plan**: `app/bible-plan`, a week-by-week accordion (`components/bible-plan/WeekAccordion.tsx`) built up incrementally in git history (weeks added one by one, currently through Week 45; Weeks 35, 37 and 40 were never supplied, so they are absent from `lib/biblePlan.ts`).
- **Gallery**: photo gallery fed by Cloudinary, admin-manageable.
- **Online store**: browsable products (`lib/products.ts`), cart (`contexts/CartContext.tsx`, `components/store/*`), Stripe Checkout, order confirmation emails, admin order management.
- **Giving**: dedicated giving page (implementation of the actual payment/redirect mechanism should be verified in `app/giving/page.tsx` before relying on this note — not deeply audited here).
- **Forms with staff notification**: contact, prayer request, testimony, newsletter signup, "connect card" — each stores to Supabase, emails an acknowledgement to the submitter, and can be forwarded to a specific staff member/department (`components/admin/ForwardToStaff.tsx`).
- **Newsletter**: signup form + admin broadcast tool (`components/admin/NewsletterBroadcast.tsx`).
- **Admin panel** (`/admin`): password-protected, Supabase-auth-based, self-service password reset, manages admins/announcements/blog/connect cards/contact/events/gallery/newsletter/orders/prayer/store/testimonies.
- **Satellite/affiliated congregation pages**: `app/ilorin` (a sister assembly with its own daily word, service times, TikTok link, and a Sunday Messages archive at `app/ilorin/blog` fed by `lib/ilorinSermons.ts`) and `app/salvationcity`.
- **SEO / structured data**: sitemap, robots.txt, JSON-LD (Event, VideoObject, Organization/reviews), Search Console verification, an `llms.txt` route aimed at AI crawlers, and multiple targeted commits fixing Google Search Console rich-result warnings.
- **Search**: in-site search modal (`components/ui/SearchModal.tsx`, `lib/search-index.ts`) with weighted relevance and links out to Google site/web search for anything not found locally.
- **Analytics**: Vercel Analytics/Speed Insights + optional GA4/Google Ads/AdSense (env-gated).
- **Instagram feed embed** on the homepage.
- **25th anniversary "Save the Date"** homepage section (July 2027; exact date still TBA) showing the anniversary poster (`public/images/25th-anniversary-poster.webp`) beside the details, in `components/sections/Anniversary25.tsx`. The hero also carries a small gold "Celebrating 25 years" pill that links to it.

## Partial / worth double-checking

- **Giving page payment flow** — page exists; exact mechanism (external link vs. in-app payment) not verified against code in this audit.
- **Rate limiting** is in-memory per server instance only — fine for current traffic, will silently under-protect if traffic/instance count grows (see [[Decisions]]).

## Planned, not implemented

- **Sermon-to-blog automation**: weekly cron pulls new YouTube sermon uploads from a curated playlist, transcribes them, and has Claude generate + auto-publish a devotional-style blog post (no human approval step). Fully spec'd and planned (see `docs/superpowers/`) but no corresponding code exists yet — no `app/api/cron/scan-sermons`, no `lib/transcript.ts`/`lib/sermonArticle.ts`, no new Supabase columns/migration file. See [[Tasks]].

## Deprecated / removed

- Choir page (removed, commit `5a09ecc`).
- "Who we are" / "What people say" homepage sections (removed, commit `69c88e6`).
- "Forgot password?" button on admin login (removed in favor of the self-service reset flow, commit `0c8ef4f`).

## Phone line: call filter and voicemail (built 2026-12-21, **not live yet**)
Unanswered calls on the two church lines (443 white VTech/Comcast, 410 black Yealink/Verizon VoIP) are forwarded by the carriers to a Twilio number that hits `app/api/voice/*`. A greeting (911 and 988 first, plus a recording notice) leads to a keypad menu: 1 urgent (rings the church leader's mobile, leader presses 1 to accept, else voicemail and an immediate staff alert), 2 service info, 3 prayer voicemail, 4 or no keypress message voicemail, 5 staff extensions (offered only when `VOICE_EXTENSIONS` is set: the caller enters three digits, that person's mobile rings and they press 1 to accept, else a voicemail that also texts them). Prayer voicemails, missed urgent calls and voicemails that look urgent also text the church leader (`VOICE_LEADER_NUMBER`). Voicemails are recorded, copied to a private Supabase bucket, transcribed by Twilio, tagged and summarized by Claude (advisory only), and staff get an SMS and email alert. `/admin/calls` lists calls with playback, transcript and a handled toggle. Data is purged after 90 days. See [[Security]], [[Decisions]], [[Tasks]].
