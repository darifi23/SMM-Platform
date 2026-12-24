# Phase 2 Gate — Planner Power — 2026-12-23

Scope approved by Waha ("Build Phase 2 updates now", after Phase 1 was
"good for the first time"). Redeployed to the SAME free staging:
**https://smm-platform-staging.vercel.app** (Vercel Hobby, project
`smm-platform-staging`, deployment `dpl_5BGM9VHP4mQvrkLL6HP2vmFRiXsp`,
target production, alias confirmed). No card asked or added, nothing
charged, no domain, no GitHub push, no Phase 3.
Fake followers/likes/views excluded forever, as always.

Demo login (staging test only): `demo@smm.local` / `demo1234`.

## What's new

1. **Caption templates** — built-in library of 15 (5 niches: COD, fashion,
   travel, food, general × Darija/French/English) with hashtag sets.
   Filter by niche/language, one-tap "Use in post", insert into the post
   editor, copy-caption buttons (editor + post cards + reminders).
   Users can save/edit/delete their own templates (workspace-scoped);
   built-ins are immutable.
2. **In-app publish reminders** — dashboard card: 🔴 overdue ready +
   🟢 post now (ready posts due today), with Mark published / Copy
   caption / Snooze 1 day. Honest label everywhere: in-app only,
   email/WhatsApp/push NOT connected.
3. **Duplicate + week planner** — duplicate any post to another
   date/platform (approval resets); Week planner view (Mon–Sun),
   bulk-add one title per day at a chosen time, and "Copy week →
   next week".
4. **Client approval link** — per brand, unguessable token (32 random
   bytes, only its SHA-256 hash stored, shown once), revoke/regenerate
   (old link dies instantly). Client opens `/approve/<token>` with no
   login, sees only that brand's unpublished planned posts, approves or
   requests changes with a comment (+ optional name). Owner sees the
   approval badge/comment on the post. Public view never exposes
   workspaceId, user data, or other brands.
5. **Mobile polish + i18n** — new nav (Templates, Week planner),
   AR RTL / FR / EN labels for all new UI, big tap targets.

`/api/health` now: `phase:2, autoPublish:"not connected",
reminders:"in-app only", analytics:"phase 3",
templates:"built-in + own", clientApproval:"share link"`.

## Verification (exact)

- Automated tests: **23/23 pass, 0 fail** (`npm test`) — Phase 1's 13
  plus 10 new Phase 2 tests: health phase 2; built-in library
  5 niches × 3 languages + filters + auth; own-template CRUD +
  validation + tenant isolation + built-in immutability; reminders
  logic (ready today/overdue only, honest channels, isolation);
  snooze hides + mark-published clears; duplicate to date/platform +
  defaults + isolation; week bulk add + week view + copy week +
  isolation; approval link create/public view single-brand/no
  workspace leak/approve/request-changes (comment required)/owner
  sees status; approval isolation (other brand's post 404, bad token
  404, other tenant cannot manage link, token never stored/returned);
  regenerate kills old token, revoke kills link.
- Local browser smoke (headless Chromium, 390px): demo login,
  reminders card rendered (overdue + post now), 15 templates rendered,
  week view 7 days + 7 inputs, approval link generated in Brands,
  public approve page rendered. Screenshots proofed visually:
  `design/phase2-mobile-dashboard.png`,
  `design/phase2-mobile-templates.png`,
  `design/phase2-mobile-brands.png`,
  `design/phase2-mobile-approve.png`. Clean, no overlap/clipping.
  (One expected 401 in console: boot `/api/me` before login.)
- **Live verification 16/16** on https://smm-platform-staging.vercel.app:
  home 200 anonymous; health phase 2 honest; unauth templates 401;
  demo login; demo brands; templates 15 built-in; create post from
  COD Darija template; reminders endpoint (postNow 1, overdueReady 1);
  duplicate to TikTok; week bulk add; approval link create; public
  approve view (one brand, no workspace leak); client approve without
  login; owner sees approved; deep links `/calendar` + `/approve/<token>`
  200; cleanup (3 test posts deleted) + revoke → link 404.

## Honest limits

- **Ephemeral `/tmp` JSON store on staging:** accounts/brands/posts/
  templates/approval links may reset on cold start or redeploy; demo
  reseeds. Phone test only — no real client data yet. Persistent
  database needed before real users.
- Reminders are in-app only — no email/WhatsApp/push connected.
- Auto-publish NOT connected (manual publish; official Meta/TikTok
  approval would be needed). Analytics = Phase 3, not started.
- Approval link is a bearer link: anyone with it can approve/comment
  on that brand's planned posts. Regenerate/revoke if shared wrongly.
  It cannot see other brands/workspaces or log in.
- Demo account is public test-only; remove before any real launch.
- Cold start can be slow on free staging.
- Not yet phone-verified by Waha for Phase 2.

## Waha's phone test steps

1. Open https://smm-platform-staging.vercel.app, login demo.
2. Dashboard: see publish reminders → Copy caption / Snooze / Mark published.
3. Templates: pick COD Darija → "Use in post" → save.
4. Posts: Duplicate a post to another day/platform.
5. Week planner: add titles for the week → Add week posts.
6. Brands: Generate approval link → copy → open it (no login) →
   Approve a post → back in the app, see the Approved badge.

Next decision after his verdict: Phase 3 analytics (manual metrics
first) vs persistent database before real users. No push/spending/card
without his approval.
