# Phase 1 Gate — Core MVP (local) — 2026-12-23

Scope: local build only. No deploy, no GitHub push, no spending/card,
no real API keys, no Phase 2. Fake followers/likes/views excluded forever.

## How to run

```bash
cd ~/workspace/smm-platform
npm start          # http://localhost:4180
npm test           # automated tests
```

Demo login (local only, seeded on first run — **must be removed before any deploy**):
`demo@smm.local` / `demo1234` — demo brands "BaloBali (demo)" and
"Boost Marketing (demo)", 6 demo posts around the current date
(2 today, 1 overdue, 2 upcoming, 1 published at seed time 2026-12-23).

## Tech (honest note)

Phase 0 planned React/Vite + Express + MongoDB. Phase 1 is built
zero-dependency Node.js (built-in http) + vanilla JS/CSS + local JSON store
(`data/db.json`) for reliable local verification with nothing to install,
like Waha's other Phase 1 MVPs. The JSON store is MVP-grade: fine locally,
may reset on serverless staging. React/Express/MongoDB remains the
production migration path. Passwords: Node crypto scrypt, salted.
Sessions: httpOnly cookie, token stored hashed server-side.

## Built

- Signup / login / logout; wrong password rejected; auth required (401)
- Workspace tenant isolation: every brand/post/dashboard/calendar query
  filtered by workspace; cross-tenant GET/PUT/DELETE returns 404
- Brands CRUD (name, colour, platforms, handles); brand delete removes its posts
- Posts CRUD (brand, title, caption, platform, mediaUrl, scheduledAt,
  status idea/draft/ready/published, publishedUrl); invalid status/platform rejected
- Dashboard buckets: today / overdue (unpublished only) / this week (Mon–Sun) / upcoming
- Calendar: month grid on desktop, agenda list on phone, prev/next month
- Mobile-first dark UI, big tap targets, Arabic RTL + French + English toggle
- Pricing section Free / Pro 99 DH / Agency 249 DH, labelled idea/to confirm,
  no payment connected
- Honest labels in UI + `/api/health`: auto-publish NOT connected,
  reminders Phase 2, analytics Phase 3

## Verification (exact)

- Automated tests: **13/13 pass, 0 fail** (`npm test`, node --test):
  health honesty, auth required, demo seed+login, wrong password, signup +
  duplicate email 409, brand CRUD + validation, post CRUD + status/platform
  validation, tenant isolation (9 cross-tenant checks), dashboard buckets,
  calendar month filter, delete post/brand cascade, logout invalidates
  session, passwords stored hashed never plain.
- Live smoke on port 4180 (server then stopped): homepage 200, health 200,
  demo login 200, brands 200 (2 demo brands), posts 200 (6 demo posts),
  dashboard counts `{today:2, overdue:1, thisWeek:5, upcoming:2, brands:2, posts:6}`,
  calendar 2026-12 with 6 posts, app.js/styles.css 200, unauthenticated
  /api/brands 401. **9/9 smoke checks pass.**
- Screenshots proofed visually (headless Chromium):
  `design/phase1-mobile-dashboard.png` (390px, dashboard + today posts),
  `design/phase1-desktop-calendar.png` (1280px, December 2026 month grid).
  One mobile topbar wrap found and fixed, re-shot clean.

## NOT done / unverified

- Not deployed, not pushed to GitHub, not phone-verified by Waha
- No auto-publish (needs official Meta/TikTok approval — manual publish only)
- No reminders (Phase 2), no analytics (Phase 3), no caption templates (Phase 2)
- No media upload (mediaUrl link only), no password reset/email
- JSON store is MVP-grade; demo account must be removed before any deploy
- Final product name/colours still Waha's choice

## Next (needs Waha approval)

Phase 2 planner power (caption templates Darija/FR/EN, reminders,
media library, client approval link) — or free no-card staging for a
phone test first. Nothing starts without his go-ahead.
