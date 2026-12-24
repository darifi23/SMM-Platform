# Neon Setup — permanent database (Waha does this, ~5 minutes)

Why: staging currently uses ephemeral JSON — data can reset. With Neon
(free), accounts/brands/posts/analytics stay saved forever.
**Never send the connection string in chat.** You paste it only in Vercel.

## Steps

1. Go to **neon.tech** → sign up / log in (free plan, no card for the free tier —
   stop and tell Muse if it ever asks for a card).
2. Create a project:
   - Name: `smm-platform`
   - Region: Europe (Frankfurt `eu-central-1` if offered)
   - Postgres version: default
3. On the project dashboard, open **Connection Details** and copy the
   **pooled** connection string (it contains `-pooler` in the host).
   It looks like `postgresql://user:password@ep-xxxx-pooler.eu-central-1.aws.neon.tech/dbname?sslmode=require`
4. Go to **vercel.com** → project **smm-platform-staging** → Settings →
   Environment Variables. Add (Production):
   - `DATABASE_URL` = the pooled string you copied
   - `ADMIN_EMAIL` = your own email (the one you will sign up with —
     that account becomes admin automatically)
5. Redeploy: Vercel → Deployments → latest → ⋯ → Redeploy
   (or ask Muse to redeploy — no secrets needed for that).
6. Verify: open https://smm-platform-staging.vercel.app/api/health
   It must say `"store":"postgres"`. If it says `ephemeral-json`,
   the variable name/value is wrong — check and redeploy again.
7. Sign up in the app with your `ADMIN_EMAIL` → you are admin.
   Demo accounts (`demo@smm.local`, `admin@sm.local`) do **not** exist
   in Postgres mode — that is on purpose, real data starts clean.

## Notes

- Tables are created automatically on first start (users, sessions,
  workspaces, brands, posts, templates, approval_links, metrics,
  post_stats, plan_orders, plan_ledger, reset_tokens, outbox).
- Free Neon tier is enough for early users; check its limits before
  selling to many customers.
- Live Neon was **not** verified by Muse (no project created tonight,
  by design). The adapter is mock-tested; first real check is step 6.
