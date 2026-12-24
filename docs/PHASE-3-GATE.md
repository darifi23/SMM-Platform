# Phase 3 Gate — Sellable Foundation — 2026-12-23 (overnight)

Scope: Waha's overnight approval (2026-12-23 22:24, approve all until
tomorrow) via coordinator. Phase 2 was already live; Phase 3 built on top
and redeployed to the SAME free staging:
**https://smm-platform-staging.vercel.app** (Vercel Hobby free, team plan
verified `hobby` before deploy, deployment
`dpl_2RXWhZHy9ipmyW2suoyBCYS7cpR5`, READY, production alias confirmed).
No card asked or added, nothing charged, no domain, no GitHub push,
no YouCan publish, no secrets set. Fake followers/likes/views excluded
forever, as always.

Demo logins (staging test only): `demo@smm.local` / `demo1234` (Pro),
`admin@sm.local` / `admin1234` (admin demo). Both disappear automatically
in Postgres mode.

## What's new

1. **Manual analytics** — per brand/platform snapshots (date, followers,
   reach, engagement, clicks, orders), add/edit/delete, growth delta vs
   previous snapshot, SVG followers chart, latest summary cards,
   best-post results for published posts (views/likes/comments/shares,
   ranked), weekly report view + copy-as-text in Darija/FR/EN
   (WhatsApp-ready). Honest labels everywhere: manual entry, official
   Meta/TikTok/YouTube APIs NOT connected, auto-publish NOT connected.
   Demo analytics seeded and labelled demo (BaloBali Instagram
   1240→1498 followers, Boost Facebook 860→951).
2. **Plans enforced server-side** — Free (1 brand, 30 posts/month,
   built-in templates only), Pro 99 DH/mo (5 brands, unlimited posts,
   own templates, approval links), Agency 249 DH/mo (unlimited).
   Enforcement on brand/post/duplicate/week-bulk/week-copy/template/
   approval-link creation with `403 plan_limit`. Upgrade flow: order
   with reference (`SMM-XXXXXX`, amount in centimes) → admin confirms →
   plan activates 30 days, plan-change ledger written, confirm is
   idempotent, pending orders deduped. Payment instructions are a
   placeholder only — **no bank details invented**, payment labelled
   manual/not connected. Demo user is Pro; new signups are Free.
3. **Admin panel** — `admin@sm.local`/`admin1234` demo-staging only
   (labelled in UI; `ADMIN_EMAIL` signup becomes admin in production
   mode). Stats, users/workspaces with plan+usage, suspend/unsuspend
   (kills sessions, blocks login), confirm/reject upgrade orders,
   hashed single-use 24h reset links with mock outbox (email NOT sent),
   backup export/import JSON with password-hash warning.
4. **Persistent DB ready** — Postgres adapter (`lib/pg-store.js`, `pg`
   dependency) with real tables: users, sessions, workspaces, brands,
   posts, templates, approval_links, metrics, post_stats, plan_orders,
   plan_ledger, reset_tokens, outbox (id + workspace_id indexed, record
   as JSONB). `DATABASE_URL` set → Postgres + no demo seed; unset →
   ephemeral JSON demo fallback. Health reports `store` honestly
   (`postgres` / `ephemeral-json` / `json`). Adapter mock-tested;
   **live Neon unverified** (no project created tonight, by design).
   `docs/NEON-SETUP.md` has Waha's simple steps.
5. **Push-ready + listing prep** — README complete, `.gitignore`
   (node_modules, data, .env), proprietary `LICENSE`,
   `docs/LISTING-PREP.md` (AR/FR/EN honest early-access copy, 199 DH
   early-access recommendation vs 99/249 plans, publish checklist with
   blockers). Coordinator handles GitHub/YouCan — nothing pushed or
   published by this build.
6. **AR RTL/FR/EN** labels for all new UI, mobile polish,
   `/api/health` → `phase:3`.

## Verification (exact)

- Automated tests: **35/35 pass, 0 fail** (`npm test`) — Phase 1 (13) +
  Phase 2 (10, Alice moved to Pro for plan-gated features) + Phase 3 (12):
  health/store/honest labels; demo Pro / signup Free / admin seeded;
  demo analytics + deltas; metrics CRUD/validation/isolation/delta;
  best-post published-only/ranking/isolation; weekly report ×3
  languages; Free limits (brand/template/approval-link/30-posts);
  upgrade order→admin confirm→activate idempotent+ledger+unlock;
  admin stats/users/non-admin 403/suspend+unsuspend; reset link hashed
  single-use + mock outbox; backup export/import + warning; Postgres
  adapter schema (13 real tables) + mock-pool round-trip + app boots in
  postgres mode with no demo seed.
- `pg` driver installs and loads locally (`npm install`, 14 packages).
- Local browser smoke (headless Chromium, 390px, fresh demo DB): demo
  login → Analytics (1498 followers, manual-entry label), Pricing
  (PRO current, 99 DH), logout → admin login → Admin (users list).
  Zero JS errors. Screenshots proofed visually, clean:
  `design/phase3-mobile-analytics.png`, `phase3-mobile-plans.png`,
  `phase3-mobile-admin.png`.
- **Live verification PARTIAL (2 checks + deployment state):**
  deployment READY with production alias; home 200 anonymous; health
  200 `phase:3, store:"ephemeral-json", analytics:"manual entry",
  officialApis:"not connected", payment:"manual — not connected"`.
  The scripted live flow (demo login → analytics → disposable signup →
  plan limits → upgrade → admin confirm → approval link → deep links →
  cleanup) **did not complete**: the approval for that action timed out
  while Waha slept and the demo-login request hit a headers timeout
  (cold start). Per instruction it was not retried. **It still needs
  approval to run** — or Waha's own phone test covers the same ground.
  All of those flows pass in the local 35/35 suite against identical code.

## Honest limits / blockers

- **Live POST flows not yet verified on staging** (approval timeout
  above). Home/health/deployment verified live; the rest is local-only
  proof until approved re-run or Waha's phone test.
- **Ephemeral `/tmp` JSON on staging** until Neon is connected — data
  may reset; phone test only, no real client data.
- **Live Neon unverified**; adapter is mock-tested only. First real
  check = health shows `"store":"postgres"` after Waha's setup.
- Payment manual/not connected; no bank details in code. Email not
  connected (reset links shared manually, mock outbox).
- Auto-publish + official analytics APIs NOT connected (manual only).
- Demo + admin-demo accounts are public test logins on staging; they
  vanish in Postgres mode and must never exist for real customers.
- Whole-store transactional save in the Postgres adapter is correct at
  small scale; revisit per-row writes before large tenants.
- Name "SMM Planner" unchecked (trademark/domain). Not phone-verified
  by Waha for Phase 3 yet.

## Waha's morning phone steps

1. Open https://smm-platform-staging.vercel.app, login demo.
2. **Analytics**: see BaloBali followers 1498 (+96), chart, best post;
   add today's numbers; Generate weekly report (Darija) → Copy.
3. **Pricing**: your plan PRO; tap Upgrade on Agency → order reference.
4. Logout, login `admin@sm.local` / `admin1234` → **Admin**: confirm
   the order, see users, try a reset link.
5. **Neon step (when ready, ~5 min):** follow `docs/NEON-SETUP.md` —
   create free Neon project `smm-platform` (Europe), paste pooled
   `DATABASE_URL` + `ADMIN_EMAIL` in Vercel yourself (never in chat),
   redeploy, check health says `"store":"postgres"`, sign up with your
   admin email. Then data stops resetting and demo accounts are gone.

Next decisions: approve live-flow verification re-run, Neon connection,
payment details, final name, then coordinator GitHub push + YouCan
listing (checklist in `docs/LISTING-PREP.md`).
