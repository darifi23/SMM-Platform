# SMM Platform — Free Staging (Vercel Hobby)

Deployed 2026-12-23 at Waha's choice ("Deploy free staging so I can test
on my phone"); **Phase 2 redeployed 2026-12-23** ("Build Phase 2 updates
now"); **Phase 3 redeployed 2026-12-23 overnight** (Waha's overnight
approval via coordinator). **No payment card asked or added, nothing
charged**, no domain purchase, no GitHub push, no YouCan publish.
Team billing plan checked: `hobby` (free). Deployed direct via the
Vercel connector (inline files).

- **Live URL:** https://smm-platform-staging.vercel.app
- **Vercel project:** `smm-platform-staging` (team: abdelwahab-darifis-projects, plan: Hobby free)
- **Deployment (Phase 3):** `dpl_2RXWhZHy9ipmyW2suoyBCYS7cpR5`, READY, target production, alias `smm-platform-staging.vercel.app` confirmed (Phase 2 was `dpl_5BGM9VHP4mQvrkLL6HP2vmFRiXsp`, Phase 1 `dpl_QAwxcVAEKQxtsAwHrc2cfK5zijhw`). Files uploaded by SHA reference, then deployment by reference.
- **Demo logins (staging test only):** `demo@smm.local` / `demo1234`
  (Pro plan; 2 demo brands, 6 demo posts, demo analytics labelled demo)
  and `admin@sm.local` / `admin1234` (admin demo). Public test logins;
  both disappear automatically once `DATABASE_URL` (Neon) is set.

## How it runs on Vercel

Vercel's Node framework preset uses `server.js` as the root entrypoint.
`server.js` listens when `VERCEL` is set and also exports the request
handler, sharing one store; locally only `npm start` listens (port 4180).
Data file is `/tmp/smm-platform-db.json` on Vercel (writable but
**ephemeral**). Session cookie gets the `Secure` flag on Vercel
(same-origin, `SameSite=Lax; HttpOnly`). Unknown non-API GET paths serve
the SPA shell so deep-link refresh works.

Honest labels kept live: auto-publish **NOT connected**, official
Meta/TikTok/YouTube APIs **NOT connected** (analytics manual entry),
reminders in-app only, payment manual/not connected, email not
connected. No fake followers/likes/views, ever.

## Live verification Phase 3 (2026-12-23 overnight) — PARTIAL

Deployment READY + production alias; home 200 anonymous; health 200
`phase:3, store:"ephemeral-json", analytics:"manual entry",
officialApis:"not connected", payment:"manual — not connected"`.
The scripted live POST flow (demo login/analytics, disposable signup,
plan limits, upgrade + admin confirm, approval link, deep links,
cleanup) did **not** complete: its approval timed out overnight and
demo login hit a headers timeout (cold start); not retried per
instruction — **still needs approval to run**, or Waha's phone test.
Identical flows pass locally: tests **35/35**, headless mobile smoke
clean, screenshots `design/phase3-mobile-*.png`.
Full report: `docs/PHASE-3-GATE.md`.

## Live verification Phase 2 (2026-12-23) — 16/16

Home 200 anonymous; health phase 2 honest; unauth templates 401; demo
login; demo brands; templates 15 built-in; create post from COD Darija
template; reminders endpoint (postNow 1, overdueReady 1, in-app only);
duplicate to TikTok; week bulk add; approval link create; public
approve view (one brand, no workspace leak); client approve without
login; owner sees approved; deep links `/calendar` + `/approve/<token>`
200; cleanup (3 test posts deleted) + revoke → link 404.
Local tests: **23/23 pass** (13 Phase 1 + 10 Phase 2). Full report:
`docs/PHASE-2-GATE.md`. Mobile screenshots proofed:
`design/phase2-mobile-*.png`.

## Live verification Phase 1 (2026-12-23) — 14/14

- `GET /` 200 anonymously (no Vercel login wall), title "SMM Platform"
- `GET /api/health` 200 `{"ok":true,"app":"smm-platform","phase":1,"autoPublish":"not connected","analytics":"phase 3","reminders":"phase 2"}`
- Unauthenticated `GET /api/brands` 401
- Demo login POST 200 (first attempt timed out on cold start; retry 200 in ~13s)
- Authenticated `GET /api/dashboard` 200, counts
  `{today:2, overdue:1, thisWeek:5, upcoming:2, brands:2, posts:6}`
- `GET /api/brands` 200 (2 demo brands), `GET /api/posts` 200 (6 demo posts)
- Create brand 201 → create post 201 → delete post 200 → delete brand 200
  (test data cleaned up)
- Deep link `GET /calendar` 200 direct (SPA shell)
- `GET /app.js` 200, `GET /styles.css` 200
- Local tests after serverless adaptation: **13/13 pass, 0 fail** (`npm test`)

## Honest limits

- **Ephemeral JSON store:** accounts, brands and posts may reset on cold
  start / redeploy; demo reseeds. Staging phone test only — not real
  customers, do not enter real client data.
- Demo account is public knowledge for this test — remove before launch.
- Cold start can be slow (first login ~13s observed).
- No auto-publish / official analytics APIs (manual analytics only);
  reminders in-app only; payment manual/not connected; email not
  connected (admin reset links shared manually); no media upload.
- Postgres/Neon ready in code (mock-tested) but live Neon unverified —
  Waha connects it per `docs/NEON-SETUP.md`; until then data resets.
- Approval links are bearer links for one brand's planned posts only;
  revoke/regenerate if shared wrongly.
- Phase 1 phone verdict: Waha said good for the first time (2026-12-23).
  Phase 2 + Phase 3 phone verdicts pending.

## Next decision

Waha morning phone test (steps in `docs/PHASE-3-GATE.md`), approve
live-flow verification re-run, Neon connection, payment details,
final name; coordinator handles GitHub push + YouCan listing
(`docs/LISTING-PREP.md`). No push/spending/card without approval.
