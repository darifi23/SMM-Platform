# Phase 0 — Plan & Design (2026-12-23)

Scope approved by Waha: legitimate version only, Phase 0 = plan + design.
No code, no deploy, no spending, no card, no secrets in chat in this phase.

## 1. What we are building (simple words)

One place where a seller or agency plans all their social media:
- Create a **brand** (example: BaloBali, Boost Marketing, a client shop)
- Add **posts** to a calendar: photo/video, caption, date, platform
- Get a **reminder** when it is time to publish (or auto-publish later,
  only through official APIs where the platform allows it)
- Write captions faster with ready templates in **Darija / French / English**
- See **real results**: followers, reach, best posts (entered manually at
  first, official API analytics later)

## 2. Who buys it

1. Moroccan COD / YouCan / Shopify sellers who post on Instagram + TikTok
2. Small agencies / freelancers managing several client brands
3. Local shops (travel, fashion, food) that need a weekly content plan

First test users we already have: BaloBali, Boost Marketing, ADRAR Voyages
content planning. No invented customers or results.

## 3. What is OUT (forever, by design)

- No followers / likes / views for sale, no reselling provider services
- No bots, no password sharing for client accounts, no unofficial libraries
- No promise of growth numbers we cannot prove

## 4. MVP features by phase

### Phase 1 — Core MVP (local build)
- Sign up / login, workspace (tenant isolation: each user sees only own data)
- Brands CRUD (name, logo colour, platforms, handles)
- Content calendar (month + week view, mobile-first)
- Posts CRUD: title, caption, media link/upload placeholder, platform,
  scheduled date/time, status (idea → draft → ready → published)
- Dashboard: upcoming posts, overdue posts, posts this week
- Demo data seeded with BaloBali-style example (labelled demo)

### Phase 2 — Planner power
- Caption templates (Darija/FR/EN) + hashtag sets per niche
- Publish reminders (in-app first; email/WhatsApp only with official setup)
- Media library, duplicate post, bulk week planner
- Client view: read-only share link for approval

### Phase 3 — Analytics
- Manual metrics entry + charts (followers, reach, engagement)
- Best-post report, weekly PDF/WhatsApp-ready summary
- Official API connections only where approved (Meta/TikTok/YouTube),
  each labelled "not connected" until Waha connects his own account

### Phase 4 — Launch readiness
- Phone check with Waha, free hosting decision (no card), pricing page
- Sell via Enigma Crest / YouCan listing once verified live

## 5. Tech plan (matches Waha's stack)

- Frontend: React + Vite, mobile-first, Arabic RTL + FR/EN ready
- Backend: Node.js + Express, REST API
- Database: MongoDB + Mongoose (same as his other projects)
- Auth: email + password (hashed), JWT session
- Money (later): integer centimes, MAD — never floats
- Hosting: decided in Phase 4, free-only, no payment card

## 6. Data model (Phase 1)

- `User` — name, email, passwordHash
- `Workspace` — ownerId, name (tenant boundary on every query)
- `Brand` — workspaceId, name, colour, platforms[], handles{}
- `Post` — workspaceId, brandId, title, caption, platform, mediaUrl,
  scheduledAt, status, publishedUrl
- `CaptionTemplate` (Phase 2) — workspaceId, niche, language, text, hashtags[]
- `MetricSnapshot` (Phase 3) — brandId, platform, date, followers, reach

Rule: every read/write filters by workspaceId. No cross-tenant access.

## 7. Screens (design)

1. Login / Sign up — simple, one column, big buttons
2. Dashboard — "Today / This week / Overdue" cards + next posts
3. Calendar — month grid on desktop, agenda list on phone
4. Post editor — caption, platform chips, date/time, status
5. Brands — cards with colour + handles
6. Templates (Phase 2), Analytics (Phase 3), Settings

Design direction: clean dark UI, one accent colour, large tap targets,
works on phone browser first. Final colours/name chosen by Waha at Phase 1.

## 8. Pricing idea (to confirm later, not a promise)

- Free: 1 brand, 30 posts/month
- Pro: ~99 DH/month — 5 brands, templates, reminders
- Agency: ~249 DH/month — unlimited brands, client approval links
Payment only after live verification; YouCan listing possible.

## 9. Risks & honest limits

- Auto-publishing needs official platform approval (Meta/TikTok review can
  take time) — MVP uses reminders + manual publish, labelled honestly.
- Analytics APIs also need approval — manual entry first.
- This tool helps consistency; it does not guarantee sales or followers.

## 10. Phase 0 exit gate

- [x] Product defined, fake-engagement scope excluded in writing
- [x] Phases 1–4 scoped, data model + screens defined
- [x] Tech + hosting constraints recorded (free-only, no card, no secrets in chat)
- [ ] Waha approves Phase 1 MVP build (local only, demo data)

Next step on approval: build Phase 1 locally, verify (build + smoke test +
mobile check), report honestly, stop at the gate. No push/deploy without
separate approval; new GitHub repo would be private by default.
