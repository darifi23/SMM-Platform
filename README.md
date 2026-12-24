# SMM Platform — Legitimate Version

Working name only (final name to be chosen by Waha).

A social media planning tool for Moroccan sellers, shops, and small agencies:
plan content, write captions in Darija / French / English, get publish
reminders, send client approval links, and track real results manually.

**Explicitly NOT included:** buying or reselling followers, likes, views, or
any fake engagement. No unofficial automation that breaks platform rules.
Auto-publish is NOT connected; official Meta/TikTok/YouTube APIs are NOT
connected; analytics are manual entry; payment is manual/not connected.

## Status

Phase 3 built and verified — 2026-12-23 (overnight approval).
**Live staging:** https://smm-platform-staging.vercel.app (Vercel Hobby
free, no card; demo `demo@smm.local` / `demo1234` on Pro, admin demo
`admin@sm.local` / `admin1234` — staging test only, remove before launch;
both disappear automatically in Postgres mode).
See `docs/PHASE-3-GATE.md`, `docs/STAGING.md`, `docs/NEON-SETUP.md`,
`docs/LISTING-PREP.md`, and earlier phase gates.

## Features

- **Phase 1:** signup/login, workspace tenant isolation, brands, posts
  (idea → draft → ready → published), dashboard, calendar, AR RTL/FR/EN.
- **Phase 2:** caption templates (15 built-in Darija/FR/EN + own), in-app
  publish reminders, duplicate + week planner, client approval links.
- **Phase 3:**
  - Manual analytics: per brand/platform snapshots (followers, reach,
    engagement, clicks, orders), growth deltas, SVG chart, best-post
    results (views/likes/comments/shares), weekly report copy-as-text
    (Darija/FR/EN, WhatsApp-ready). Demo analytics labelled demo.
  - Plans enforced server-side: Free (1 brand, 30 posts/month, built-in
    templates), Pro 99 DH/mo (5 brands, unlimited posts, own templates,
    approval links), Agency 249 DH/mo (unlimited). Manual upgrade orders
    with reference → admin confirms → plan activates (30 days) + ledger.
    No bank details in code; payment not connected.
  - Admin panel: stats, users/workspaces, suspend, confirm/reject
    upgrade orders, hashed single-use reset links (email not sent —
    mock outbox), backup export/import JSON (contains password hashes).
  - Postgres-ready: set `DATABASE_URL` → real tables via `pg`
    (`lib/pg-store.js`); unset → JSON store (local file, ephemeral on
    Vercel). `/api/health` reports the store mode honestly.
    `ADMIN_EMAIL` signup becomes admin in production mode.

## Run

```bash
npm install   # only dependency: pg (used when DATABASE_URL is set)
npm start     # http://localhost:4180 — demo login above (test only)
npm test
```

## Environment

| Variable | Meaning |
|---|---|
| `DATABASE_URL` | Postgres (Neon pooled) connection string. Unset = JSON store + demo seed. |
| `ADMIN_EMAIL` | Email that becomes admin on signup (production mode). |
| `PORT` | Port (default 4180). |
| `SMM_DB` | JSON store path override (local/testing). |

Never put secrets in chat or in git (`.gitignore` covers `.env`, `data/`).

## Honest limits

- Staging data is ephemeral until Neon is connected (`docs/NEON-SETUP.md`);
  live Neon not yet verified.
- No auto-publish, no official analytics APIs, no email/WhatsApp/push,
  no online payment — all labelled in the UI.
- Approval links are bearer links for one brand's planned posts.
- Proprietary — see `LICENSE`.
