'use strict';
/*
 * SMM Platform — Phase 3 (manual analytics, plans + manual upgrade orders,
 * admin panel, Postgres-ready persistence) on Phases 1-2.
 * Node.js + vanilla JS. Store: Postgres when DATABASE_URL is set
 * (lib/pg-store.js, real tables), otherwise local/ephemeral JSON.
 *
 * Explicitly NOT included, ever: buying/reselling followers, likes, views,
 * or any fake engagement. Auto-publish is NOT connected. Analytics are
 * MANUAL entry only — official Meta/TikTok/YouTube APIs NOT connected.
 * Payment is manual/not connected (no bank details in code).
 * Reminders are in-app only (no email/WhatsApp/push connected).
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = process.env.PORT || 4180;
const STATUSES = ['idea', 'draft', 'ready', 'published'];
const PLATFORMS = ['instagram', 'facebook', 'tiktok', 'youtube', 'whatsapp', 'x', 'linkedin'];
const NICHES = ['cod', 'fashion', 'travel', 'food', 'general'];
const TEMPLATE_LANGUAGES = ['darija', 'fr', 'en'];
const COLLECTIONS = ['users', 'workspaces', 'brands', 'posts', 'sessions', 'templates', 'approvalLinks', 'metrics', 'postStats', 'planOrders', 'planLedger', 'resetTokens', 'outbox'];
// Plans enforced server-side. Money in integer centimes (MAD).
const PLANS = {
  free: { key: 'free', priceCentimes: 0, brands: 1, postsPerMonth: 30, ownTemplates: false, approvalLinks: false },
  pro: { key: 'pro', priceCentimes: 9900, brands: 5, postsPerMonth: Infinity, ownTemplates: true, approvalLinks: true },
  agency: { key: 'agency', priceCentimes: 24900, brands: Infinity, postsPerMonth: Infinity, ownTemplates: true, approvalLinks: true },
};
const pgStore = require('./lib/pg-store');

// Built-in caption library (Phase 2): 5 niches x Darija/FR/EN.
const BUILTIN_TEMPLATES = [
  { id: 'builtin-cod-darija', niche: 'cod', language: 'darija', title: 'COD — commande WhatsApp', text: 'Produit jdid wsal! 🔥 Commande daba b WhatsApp, w khallas ghir mli youslek (paiement à la livraison) 🚚 Quantité limitée!', hashtags: ['#maroc', '#cod', '#livraison', '#shoppingmaroc'] },
  { id: 'builtin-cod-fr', niche: 'cod', language: 'fr', title: 'COD — paiement à la livraison', text: 'Nouveau produit disponible ! 🔥 Commandez sur WhatsApp, payez uniquement à la livraison 🚚 Stock limité, dépêchez-vous !', hashtags: ['#maroc', '#cod', '#livraison', '#ecommerce'] },
  { id: 'builtin-cod-en', niche: 'cod', language: 'en', title: 'COD — order on WhatsApp', text: 'New product just dropped! 🔥 Order on WhatsApp and pay only when it arrives (cash on delivery) 🚚 Limited stock!', hashtags: ['#morocco', '#cod', '#delivery', '#onlineshopping'] },
  { id: 'builtin-fashion-darija', niche: 'fashion', language: 'darija', title: 'Mode — collection jdida', text: 'Collection jdida b alwan zwina 🌸 Qualité premium w taman munasib. Commande b WhatsApp, paiement à la livraison.', hashtags: ['#mode', '#maroc', '#abaya', '#style'] },
  { id: 'builtin-fashion-fr', niche: 'fashion', language: 'fr', title: 'Mode — nouvelle collection', text: 'Nouvelle collection aux couleurs magnifiques 🌸 Qualité premium, prix doux. Commandez sur WhatsApp, paiement à la livraison.', hashtags: ['#mode', '#maroc', '#fashion', '#style'] },
  { id: 'builtin-fashion-en', niche: 'fashion', language: 'en', title: 'Fashion — new collection', text: 'New collection in beautiful colours 🌸 Premium quality, fair price. Order on WhatsApp, cash on delivery.', hashtags: ['#fashion', '#morocco', '#style', '#newcollection'] },
  { id: 'builtin-travel-darija', niche: 'travel', language: 'darija', title: 'Voyage — offre spéciale', text: 'Offre spéciale! ✈️ Réservez daba w safar b taman zwin. Places limitées — contactez-nous b WhatsApp bach t7ajzou.', hashtags: ['#voyage', '#maroc', '#travel', '#offre'] },
  { id: 'builtin-travel-fr', niche: 'travel', language: 'fr', title: 'Voyage — offre spéciale', text: 'Offre spéciale ! ✈️ Réservez maintenant et voyagez au meilleur prix. Places limitées — contactez-nous sur WhatsApp.', hashtags: ['#voyage', '#maroc', '#travel', '#promo'] },
  { id: 'builtin-travel-en', niche: 'travel', language: 'en', title: 'Travel — special offer', text: 'Special offer! ✈️ Book now and travel for less. Limited seats — message us on WhatsApp to reserve yours.', hashtags: ['#travel', '#morocco', '#offer', '#trip'] },
  { id: 'builtin-food-darija', niche: 'food', language: 'darija', title: 'Food — plat du jour', text: 'Plat du jour bnaaan 😋 Ingrédients frais w goût أصيل. Commande daba w ghadi youslek skhoun! 🚚', hashtags: ['#food', '#maroc', '#restaurant', '#bnaaan'] },
  { id: 'builtin-food-fr', niche: 'food', language: 'fr', title: 'Food — plat du jour', text: 'Plat du jour délicieux 😋 Ingrédients frais, goût authentique. Commandez maintenant, livré chaud ! 🚚', hashtags: ['#food', '#maroc', '#restaurant', '#gourmand'] },
  { id: 'builtin-food-en', niche: 'food', language: 'en', title: 'Food — dish of the day', text: 'Dish of the day, so tasty 😋 Fresh ingredients, authentic taste. Order now and get it delivered hot! 🚚', hashtags: ['#food', '#morocco', '#restaurant', '#tasty'] },
  { id: 'builtin-general-darija', niche: 'general', language: 'darija', title: 'Général — merci / engagement', text: 'Merci bzzaf 3la ti9atkom 💛 Goulou lina f les commentaires: chnou bghitou tchoufou lmera jaya? 👇', hashtags: ['#maroc', '#merci', '#community'] },
  { id: 'builtin-general-fr', niche: 'general', language: 'fr', title: 'Général — merci / engagement', text: 'Merci beaucoup pour votre confiance 💛 Dites-nous en commentaire : que voulez-vous voir la prochaine fois ? 👇', hashtags: ['#maroc', '#merci', '#communaute'] },
  { id: 'builtin-general-en', niche: 'general', language: 'en', title: 'General — thank you / engagement', text: 'Thank you so much for your trust 💛 Tell us in the comments: what do you want to see next? 👇', hashtags: ['#morocco', '#thankyou', '#community'] },
].map((t) => ({ ...t, builtin: true }));

// ---------- store ----------
function loadDb(dbPath) {
  let db;
  try {
    db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  } catch {
    db = {};
  }
  for (const k of COLLECTIONS) {
    if (!Array.isArray(db[k])) db[k] = [];
  }
  for (const u of db.users) { if (!u.role) u.role = 'user'; if (u.suspended === undefined) u.suspended = false; }
  for (const w of db.workspaces) { if (!w.plan) w.plan = 'free'; if (w.planExpiresAt === undefined) w.planExpiresAt = null; }
  for (const post of db.posts) { // Phase 2 fields on Phase 1 posts
    if (!post.approval) post.approval = { status: 'pending', comment: '', clientName: '', updatedAt: null };
    if (post.reminderSnoozedUntil === undefined) post.reminderSnoozedUntil = null;
  }
  return db;
}
function saveDb(dbPath, db) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const tmp = dbPath + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, dbPath);
}
const id = () => crypto.randomUUID();

// ---------- passwords (scrypt) ----------
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return salt + ':' + hash;
}
function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}
const tokenHash = (t) => crypto.createHash('sha256').update(t).digest('hex');

// ---------- dates ----------
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
function weekRange(now) { // Monday..Sunday containing now
  const day = startOfDay(now);
  const dow = (day.getDay() + 6) % 7; // Mon=0
  const monday = addDays(day, -dow);
  return { from: monday, to: addDays(monday, 7) }; // [from, to)
}

// ---------- seed (demo, local-only) ----------
function seedDemo(db) {
  if (db.users.length) return false;
  const user = { id: id(), name: 'Demo User', email: 'demo@smm.local', passwordHash: hashPassword('demo1234'), role: 'user', suspended: false, createdAt: new Date().toISOString() };
  const ws = { id: id(), ownerId: user.id, name: 'Demo Workspace', plan: 'pro', planExpiresAt: null };
  db.users.push(user); db.workspaces.push(ws);
  const balo = { id: id(), workspaceId: ws.id, name: 'BaloBali (demo)', colour: '#e91e63', platforms: ['instagram', 'tiktok'], handles: { instagram: '@balobali.demo', tiktok: '@balobali.demo' }, createdAt: new Date().toISOString() };
  const boost = { id: id(), workspaceId: ws.id, name: 'Boost Marketing (demo)', colour: '#7c4dff', platforms: ['instagram', 'facebook'], handles: { instagram: '@boost_marketing_agence' }, createdAt: new Date().toISOString() };
  db.brands.push(balo, boost);
  const at = (offset, h) => { const d = addDays(startOfDay(new Date()), offset); d.setHours(h, 0, 0, 0); return d.toISOString(); };
  const mk = (brandId, title, caption, platform, offset, h, status) => ({
    id: id(), workspaceId: ws.id, brandId, title, caption, platform,
    mediaUrl: '', scheduledAt: at(offset, h), status, publishedUrl: '',
    approval: { status: 'pending', comment: '', clientName: '', updatedAt: null },
    reminderSnoozedUntil: null,
    createdAt: new Date().toISOString(),
  });
  db.posts.push(
    mk(balo.id, 'Ruffle Abaya — new colours (demo)', 'Abaya jdida b alwan zwina 🌸 Commande b WhatsApp, paiement à la livraison. #abaya #maroc', 'instagram', 0, 19, 'ready'),
    mk(boost.id, 'Boost Marketing comeback (demo)', 'Rje3na! Facebook & Instagram Ads, WhatsApp campaigns, COD ads. #marketing #agadir', 'instagram', 0, 12, 'draft'),
    mk(balo.id, 'Behind the scenes: packing orders (demo)', 'Kifach kanwajdou les commandes dyalkom 📦', 'tiktok', 1, 18, 'idea'),
    mk(balo.id, 'Weekend promo teaser (demo)', 'Promo dyal weekend jaya… stay tuned 👀', 'instagram', 3, 20, 'draft'),
    mk(boost.id, 'Client tip: Click-to-WhatsApp (demo)', 'Astuce: campagne Click-to-WhatsApp katjib des leads directs.', 'facebook', -2, 10, 'ready'), // overdue demo
    mk(balo.id, 'Customer review repost (demo)', 'Merci pour votre confiance 💛', 'instagram', -4, 17, 'published'),
  );
  seedDemoAnalytics(db, ws.id, balo.id, boost.id);
  return true;
}

// Demo analytics (labelled demo, manual-entry examples only).
function seedDemoAnalytics(db, wsId, baloId, boostId) {
  if (db.metrics.length) return;
  const day = (offset) => addDays(startOfDay(new Date()), offset).toISOString().slice(0, 10);
  const snap = (brandId, platform, offset, followers, reach, engagement, clicks, orders) => ({
    id: id(), workspaceId: wsId, brandId, platform, date: day(offset),
    followers, reach, engagement, clicks, orders, demo: true, createdAt: new Date().toISOString(),
  });
  db.metrics.push(
    snap(baloId, 'instagram', -21, 1240, 8200, 640, 210, 18),
    snap(baloId, 'instagram', -14, 1315, 9400, 720, 255, 24),
    snap(baloId, 'instagram', -7, 1402, 10800, 815, 301, 29),
    snap(baloId, 'instagram', 0, 1498, 12300, 930, 348, 35),
    snap(boostId, 'facebook', -14, 860, 4100, 290, 96, 0),
    snap(boostId, 'facebook', -7, 902, 4700, 335, 118, 0),
    snap(boostId, 'facebook', 0, 951, 5300, 381, 140, 0),
  );
  const published = db.posts.find((x) => x.workspaceId === wsId && x.status === 'published');
  if (published && !db.postStats.length) {
    db.postStats.push({ id: id(), workspaceId: wsId, brandId: published.brandId, postId: published.id, views: 6420, likes: 512, comments: 47, shares: 31, demo: true, updatedAt: new Date().toISOString() });
  }
}
// Upgrade an existing demo DB (Phase 1/2 data) to Phase 3 shape.
function ensurePhase3Seed(db, seedEnabled) {
  let changed = false;
  const demo = db.users.find((u) => u.email === 'demo@smm.local');
  if (demo) {
    const ws = db.workspaces.find((w) => w.ownerId === demo.id);
    if (ws && ws.plan !== 'pro') { ws.plan = 'pro'; ws.planExpiresAt = null; changed = true; }
    const balo = db.brands.find((b) => b.workspaceId === (ws || {}).id && /BaloBali/.test(b.name));
    const boost = db.brands.find((b) => b.workspaceId === (ws || {}).id && /Boost/.test(b.name));
    if (ws && balo && boost && !db.metrics.length) { seedDemoAnalytics(db, ws.id, balo.id, boost.id); changed = true; }
  }
  // Demo admin only in demo/staging mode (no DATABASE_URL, no ADMIN_EMAIL).
  if (seedEnabled && !process.env.ADMIN_EMAIL && !db.users.find((u) => u.email === 'admin@sm.local')) {
    const admin = { id: id(), name: 'Admin (demo staging)', email: 'admin@sm.local', passwordHash: hashPassword('admin1234'), role: 'admin', suspended: false, demo: true, createdAt: new Date().toISOString() };
    db.users.push(admin);
    db.workspaces.push({ id: id(), ownerId: admin.id, name: 'Admin workspace', plan: 'agency', planExpiresAt: null });
    changed = true;
  }
  return changed;
}

// ---------- app ----------
function createApp(options = {}) {
  const dbPath = options.dbPath || process.env.SMM_DB || (process.env.VERCEL ? '/tmp/smm-platform-db.json' : path.join(__dirname, 'data', 'db.json'));
  const databaseUrl = options.databaseUrl !== undefined ? options.databaseUrl : (process.env.DATABASE_URL || '');
  const pool = options.pool || (databaseUrl ? pgStore.createPool(databaseUrl) : null);
  const storeMode = pool ? 'postgres' : (process.env.VERCEL ? 'ephemeral-json' : 'json');
  // Demo/admin seed only outside production-DB mode (Neon = real data mode).
  const seedEnabled = options.seed !== false && !pool;
  let db = pool ? Object.fromEntries(COLLECTIONS.map((k) => [k, []])) : loadDb(dbPath);
  let saveChain = Promise.resolve();
  let storeError = null;
  const save = () => {
    if (!pool) { saveDb(dbPath, db); return Promise.resolve(); }
    saveChain = saveChain.then(() => pgStore.saveAll(pool, db)).catch((e) => { storeError = e; console.error('Postgres save failed:', e.message); });
    return saveChain;
  };
  const ready = (async () => {
    if (pool) {
      await pgStore.ensureSchema(pool);
      const loaded = await pgStore.loadAll(pool);
      for (const k of COLLECTIONS) db[k] = Array.isArray(loaded[k]) ? loaded[k] : [];
      for (const u of db.users) { if (!u.role) u.role = 'user'; if (u.suspended === undefined) u.suspended = false; }
      for (const w of db.workspaces) { if (!w.plan) w.plan = 'free'; }
    } else if (seedEnabled) {
      let changed = seedDemo(db);
      changed = ensurePhase3Seed(db, true) || changed;
      if (changed) saveDb(dbPath, db);
    }
  })().catch((e) => { storeError = e; console.error('Store init failed:', e.message); });

  function send(res, code, obj, headers = {}) {
    const body = JSON.stringify(obj);
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
    res.end(body);
  }
  function readBody(req) {
    return new Promise((resolve) => {
      let data = '';
      req.on('data', (c) => { data += c; if (data.length > 1e6) req.destroy(); });
      req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { resolve(null); } });
    });
  }
  function sessionUser(req) {
    const cookie = req.headers.cookie || '';
    const m = cookie.match(/(?:^|;\s*)smm_session=([^;]+)/);
    if (!m) return null;
    const s = db.sessions.find((x) => x.tokenHash === tokenHash(decodeURIComponent(m[1])));
    if (!s) return null;
    const user = db.users.find((u) => u.id === s.userId);
    if (!user || user.suspended) return null;
    const workspace = db.workspaces.find((w) => w.ownerId === user.id);
    return { user, workspace };
  }
  function startSession(res, userId) {
    const token = crypto.randomBytes(32).toString('hex');
    db.sessions.push({ tokenHash: tokenHash(token), userId, createdAt: new Date().toISOString() });
    save();
    return { 'Set-Cookie': `smm_session=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${7 * 24 * 3600}${process.env.VERCEL ? '; Secure' : ''}` };
  }
  const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role || 'user' });
  // ----- plans -----
  function effectivePlan(ws) {
    if (!ws) return PLANS.free;
    if (ws.planExpiresAt && new Date(ws.planExpiresAt) <= new Date()) return PLANS.free;
    return PLANS[ws.plan] || PLANS.free;
  }
  function usage(wsId) {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    return {
      brands: db.brands.filter((b) => b.workspaceId === wsId).length,
      postsThisMonth: db.posts.filter((x) => x.workspaceId === wsId && x.createdAt && new Date(x.createdAt) >= monthStart).length,
      ownTemplates: db.templates.filter((x) => x.workspaceId === wsId).length,
    };
  }
  function planInfo(ws) {
    const plan = effectivePlan(ws);
    const u = usage(ws.id);
    const pub = (pl) => ({ key: pl.key, priceCentimes: pl.priceCentimes, priceDh: pl.priceCentimes / 100, brands: pl.brands === Infinity ? null : pl.brands, postsPerMonth: pl.postsPerMonth === Infinity ? null : pl.postsPerMonth, ownTemplates: pl.ownTemplates, approvalLinks: pl.approvalLinks });
    return { current: plan.key, planExpiresAt: ws.planExpiresAt || null, limits: pub(plan), usage: u, plans: Object.values(PLANS).map(pub), payment: 'manual — not connected' };
  }
  function planLimitError(res, ws, what) {
    const plan = effectivePlan(ws);
    return send(res, 403, { error: `Plan limit reached (${plan.key}): ${what}. Upgrade to Pro (99 DH/mo) or Agency (249 DH/mo).`, code: 'plan_limit', plan: plan.key, upgrade: ['pro', 'agency'] });
  }
  // Returns true when creating `count` more posts fits the plan.
  function postsFit(ws, count) {
    const plan = effectivePlan(ws);
    return usage(ws.id).postsThisMonth + count <= plan.postsPerMonth;
  }
  const nonNegInt = (v) => Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) <= 1e12;

  function validateBrand(body) {
    if (!body || !String(body.name || '').trim()) return 'Brand name is required';
    if (body.platforms && (!Array.isArray(body.platforms) || body.platforms.some((p) => !PLATFORMS.includes(p)))) return 'Invalid platform';
    return null;
  }
  function validatePost(body, workspaceId) {
    if (!body || !String(body.title || '').trim()) return 'Post title is required';
    if (body.status && !STATUSES.includes(body.status)) return 'Invalid status: ' + body.status;
    if (body.platform && !PLATFORMS.includes(body.platform)) return 'Invalid platform: ' + body.platform;
    if (body.scheduledAt && isNaN(Date.parse(body.scheduledAt))) return 'Invalid scheduledAt date';
    if (body.brandId && !db.brands.find((b) => b.id === body.brandId && b.workspaceId === workspaceId)) return 'Brand not found in your workspace';
    return null;
  }
  function normalizeHashtags(v) {
    const arr = Array.isArray(v) ? v : String(v || '').split(/[\s,]+/);
    return arr.map((h) => String(h).trim()).filter(Boolean)
      .map((h) => (h.startsWith('#') ? h : '#' + h)).slice(0, 30);
  }
  function validateTemplate(body) {
    if (!body || !String(body.title || '').trim()) return 'Template title is required';
    if (!String(body.text || '').trim()) return 'Template text is required';
    if (body.niche && !NICHES.includes(body.niche)) return 'Invalid niche: ' + body.niche;
    if (body.language && !TEMPLATE_LANGUAGES.includes(body.language)) return 'Invalid language: ' + body.language;
    return null;
  }
  const newPostFields = () => ({
    approval: { status: 'pending', comment: '', clientName: '', updatedAt: null },
    reminderSnoozedUntil: null,
  });
  function activeApprovalLink(brandId, workspaceId) {
    return db.approvalLinks.find((l) => l.brandId === brandId && l.workspaceId === workspaceId && !l.revokedAt) || null;
  }
  function brandWithLinkStatus(brand) {
    const link = activeApprovalLink(brand.id, brand.workspaceId);
    return { ...brand, approvalLink: link ? { active: true, createdAt: link.createdAt } : { active: false } };
  }
  // Public approval view: only this brand + its unpublished planned posts.
  // Never exposes workspaceId, user data, or other brands.
  function publicApprovalData(link) {
    const brand = db.brands.find((b) => b.id === link.brandId && b.workspaceId === link.workspaceId);
    if (!brand) return null;
    const posts = db.posts
      .filter((x) => x.brandId === brand.id && x.workspaceId === link.workspaceId && x.status !== 'published')
      .sort((a, b) => String(a.scheduledAt || '').localeCompare(String(b.scheduledAt || '')))
      .map((x) => ({
        id: x.id, title: x.title, caption: x.caption, platform: x.platform,
        mediaUrl: x.mediaUrl, scheduledAt: x.scheduledAt, status: x.status,
        approval: x.approval || { status: 'pending', comment: '', clientName: '', updatedAt: null },
      }));
    return {
      brand: { id: brand.id, name: brand.name, colour: brand.colour, platforms: brand.platforms, handles: brand.handles },
      posts,
    };
  }
  function linkFromToken(token) {
    if (!token || String(token).length < 20) return null;
    return db.approvalLinks.find((l) => !l.revokedAt && l.tokenHash === tokenHash(String(token))) || null;
  }

  const handler = async (req, res) => {
    await ready;
    const url = new URL(req.url, 'http://localhost');
    const p = url.pathname;
    const method = req.method;
    try {
      // ----- static -----
      if (method === 'GET' && !p.startsWith('/api/')) {
        const files = { '/': 'index.html', '/index.html': 'index.html', '/app.js': 'app.js', '/styles.css': 'styles.css' };
        const file = files[p];
        const file2 = file || 'index.html'; // SPA fallback for deep-link refresh
        const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
        res.writeHead(200, { 'Content-Type': types[path.extname(file2)] });
        return res.end(fs.readFileSync(path.join(__dirname, 'public', file2)));
      }

      if (p === '/api/health') return send(res, 200, { ok: !storeError, app: 'smm-platform', phase: 3, store: storeMode, autoPublish: 'not connected', analytics: 'manual entry', officialApis: 'not connected', reminders: 'in-app only', templates: 'built-in + own', clientApproval: 'share link', plans: 'free/pro/agency', payment: 'manual — not connected', email: 'not connected' });

      // ----- client approval (public, token only, no login) -----
      const approveMatch = p.match(/^\/api\/approve\/([^/]+)$/);
      const approvePostMatch = p.match(/^\/api\/approve\/([^/]+)\/posts\/([^/]+)$/);
      if (approveMatch && method === 'GET') {
        const link = linkFromToken(decodeURIComponent(approveMatch[1]));
        const data = link && publicApprovalData(link);
        if (!data) return send(res, 404, { error: 'Approval link not found or revoked' });
        return send(res, 200, data);
      }
      if (approvePostMatch && method === 'POST') {
        const link = linkFromToken(decodeURIComponent(approvePostMatch[1]));
        if (!link) return send(res, 404, { error: 'Approval link not found or revoked' });
        const post = db.posts.find((x) => x.id === approvePostMatch[2] && x.brandId === link.brandId && x.workspaceId === link.workspaceId);
        if (!post) return send(res, 404, { error: 'Post not found for this approval link' });
        const body = await readBody(req) || {};
        if (!['approve', 'request_changes'].includes(body.action)) return send(res, 400, { error: 'Action must be approve or request_changes' });
        const comment = String(body.comment || '').trim().slice(0, 1000);
        if (body.action === 'request_changes' && !comment) return send(res, 400, { error: 'Please write what to change' });
        post.approval = {
          status: body.action === 'approve' ? 'approved' : 'changes_requested',
          comment, clientName: String(body.clientName || '').trim().slice(0, 80),
          updatedAt: new Date().toISOString(),
        };
        save();
        return send(res, 200, { ok: true, postId: post.id, approval: post.approval });
      }

      // ----- auth -----
      if (p === '/api/auth/signup' && method === 'POST') {
        const body = await readBody(req);
        if (!body) return send(res, 400, { error: 'Invalid JSON' });
        const email = String(body.email || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'Valid email required' });
        if (!String(body.name || '').trim()) return send(res, 400, { error: 'Name required' });
        if (String(body.password || '').length < 6) return send(res, 400, { error: 'Password must be at least 6 characters' });
        if (db.users.find((u) => u.email === email)) return send(res, 409, { error: 'Email already registered' });
        const isAdmin = !!(process.env.ADMIN_EMAIL && email === process.env.ADMIN_EMAIL.trim().toLowerCase());
        const user = { id: id(), name: String(body.name).trim(), email, passwordHash: hashPassword(body.password), role: isAdmin ? 'admin' : 'user', suspended: false, createdAt: new Date().toISOString() };
        const ws = { id: id(), ownerId: user.id, name: user.name + ' workspace', plan: isAdmin ? 'agency' : 'free', planExpiresAt: null };
        db.users.push(user); db.workspaces.push(ws);
        const headers = startSession(res, user.id);
        return send(res, 201, { user: publicUser(user), workspace: ws }, headers);
      }
      if (p === '/api/auth/login' && method === 'POST') {
        const body = await readBody(req);
        const email = String((body || {}).email || '').trim().toLowerCase();
        const user = db.users.find((u) => u.email === email);
        if (!user || !verifyPassword(String((body || {}).password || ''), user.passwordHash)) {
          return send(res, 401, { error: 'Wrong email or password' });
        }
        if (user.suspended) return send(res, 403, { error: 'Account suspended. Contact the admin.' });
        const headers = startSession(res, user.id);
        const ws = db.workspaces.find((w) => w.ownerId === user.id);
        return send(res, 200, { user: publicUser(user), workspace: ws }, headers);
      }
      if (p === '/api/auth/logout' && method === 'POST') {
        const cookie = req.headers.cookie || '';
        const m = cookie.match(/(?:^|;\s*)smm_session=([^;]+)/);
        if (m) { db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash(decodeURIComponent(m[1]))); save(); }
        return send(res, 200, { ok: true }, { 'Set-Cookie': 'smm_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0' + (process.env.VERCEL ? '; Secure' : '') });
      }

      if (p === '/api/auth/reset' && method === 'POST') {
        const body = await readBody(req) || {};
        if (String(body.newPassword || '').length < 6) return send(res, 400, { error: 'Password must be at least 6 characters' });
        const rec = db.resetTokens.find((x) => x.tokenHash === tokenHash(String(body.token || '')) && !x.usedAt);
        if (!rec || new Date(rec.expiresAt) <= new Date()) return send(res, 400, { error: 'Reset link invalid or expired' });
        const user = db.users.find((u) => u.id === rec.userId);
        if (!user) return send(res, 400, { error: 'Reset link invalid or expired' });
        user.passwordHash = hashPassword(body.newPassword);
        rec.usedAt = new Date().toISOString();
        db.sessions = db.sessions.filter((x) => x.userId !== user.id);
        save();
        return send(res, 200, { ok: true });
      }

      // ----- everything below requires auth -----
      const auth = sessionUser(req);
      if (!auth) return send(res, 401, { error: 'Login required' });
      const wsId = auth.workspace.id;

      if (p === '/api/me' && method === 'GET') return send(res, 200, { user: publicUser(auth.user), workspace: auth.workspace, plan: planInfo(auth.workspace) });

      // ----- brands -----
      const brandMatch = p.match(/^\/api\/brands\/([^/]+)$/);
      if (p === '/api/brands' && method === 'GET') {
        return send(res, 200, { brands: db.brands.filter((b) => b.workspaceId === wsId).map(brandWithLinkStatus) });
      }
      // ----- client approval link management (owner) -----
      const approvalLinkMatch = p.match(/^\/api\/brands\/([^/]+)\/approval-link$/);
      if (approvalLinkMatch) {
        const brand = db.brands.find((b) => b.id === approvalLinkMatch[1] && b.workspaceId === wsId);
        if (!brand) return send(res, 404, { error: 'Brand not found' });
        if (method === 'GET') {
          const link = activeApprovalLink(brand.id, wsId);
          return send(res, 200, { approvalLink: link ? { active: true, createdAt: link.createdAt } : { active: false } });
        }
        if (method === 'POST') { // generate or regenerate (old link dies)
          if (!effectivePlan(auth.workspace).approvalLinks) return planLimitError(res, auth.workspace, 'client approval links need Pro or Agency');
          for (const l of db.approvalLinks) {
            if (l.brandId === brand.id && l.workspaceId === wsId && !l.revokedAt) l.revokedAt = new Date().toISOString();
          }
          const token = crypto.randomBytes(32).toString('base64url');
          const link = { id: id(), workspaceId: wsId, brandId: brand.id, tokenHash: tokenHash(token), createdAt: new Date().toISOString(), revokedAt: null };
          db.approvalLinks.push(link); save();
          // Token shown once; only its hash is stored.
          return send(res, 201, { approvalLink: { active: true, createdAt: link.createdAt }, token, url: '/approve/' + token });
        }
        if (method === 'DELETE') {
          for (const l of db.approvalLinks) {
            if (l.brandId === brand.id && l.workspaceId === wsId && !l.revokedAt) l.revokedAt = new Date().toISOString();
          }
          save(); return send(res, 200, { ok: true, approvalLink: { active: false } });
        }
      }
      if (p === '/api/brands' && method === 'POST') {
        const body = await readBody(req);
        const err = validateBrand(body);
        if (err) return send(res, 400, { error: err });
        if (usage(wsId).brands >= effectivePlan(auth.workspace).brands) return planLimitError(res, auth.workspace, 'brand limit');
        const brand = { id: id(), workspaceId: wsId, name: String(body.name).trim(), colour: body.colour || '#7c4dff', platforms: body.platforms || [], handles: body.handles || {}, createdAt: new Date().toISOString() };
        db.brands.push(brand); save();
        return send(res, 201, { brand });
      }
      if (brandMatch) {
        const brand = db.brands.find((b) => b.id === brandMatch[1] && b.workspaceId === wsId);
        if (!brand) return send(res, 404, { error: 'Brand not found' }); // cross-tenant looks like not-found
        if (method === 'GET') return send(res, 200, { brand });
        if (method === 'PUT') {
          const body = await readBody(req);
          const err = validateBrand({ ...brand, ...body });
          if (err) return send(res, 400, { error: err });
          Object.assign(brand, { name: String(body.name ?? brand.name).trim(), colour: body.colour ?? brand.colour, platforms: body.platforms ?? brand.platforms, handles: body.handles ?? brand.handles });
          save(); return send(res, 200, { brand });
        }
        if (method === 'DELETE') {
          db.brands = db.brands.filter((b) => b.id !== brand.id);
          db.posts = db.posts.filter((x) => !(x.brandId === brand.id && x.workspaceId === wsId));
          db.approvalLinks = db.approvalLinks.filter((l) => !(l.brandId === brand.id && l.workspaceId === wsId));
          db.metrics = db.metrics.filter((m) => !(m.brandId === brand.id && m.workspaceId === wsId));
          db.postStats = db.postStats.filter((m) => !(m.brandId === brand.id && m.workspaceId === wsId));
          save(); return send(res, 200, { ok: true });
        }
      }

      // ----- posts -----
      const postMatch = p.match(/^\/api\/posts\/([^/]+)$/);
      if (p === '/api/posts' && method === 'GET') {
        let posts = db.posts.filter((x) => x.workspaceId === wsId);
        if (url.searchParams.get('brandId')) posts = posts.filter((x) => x.brandId === url.searchParams.get('brandId'));
        if (url.searchParams.get('status')) posts = posts.filter((x) => x.status === url.searchParams.get('status'));
        posts.sort((a, b) => String(a.scheduledAt || '').localeCompare(String(b.scheduledAt || '')));
        return send(res, 200, { posts });
      }
      if (p === '/api/posts' && method === 'POST') {
        const body = await readBody(req);
        const err = validatePost(body, wsId);
        if (err) return send(res, err.includes('not found') ? 404 : 400, { error: err });
        if (!postsFit(auth.workspace, 1)) return planLimitError(res, auth.workspace, '30 posts/month on Free');
        const post = { id: id(), workspaceId: wsId, brandId: body.brandId || null, title: String(body.title).trim(), caption: body.caption || '', platform: body.platform || 'instagram', mediaUrl: body.mediaUrl || '', scheduledAt: body.scheduledAt || null, status: body.status || 'idea', publishedUrl: body.publishedUrl || '', ...newPostFields(), createdAt: new Date().toISOString() };
        db.posts.push(post); save();
        return send(res, 201, { post });
      }
      if (postMatch) {
        const post = db.posts.find((x) => x.id === postMatch[1] && x.workspaceId === wsId);
        if (!post) return send(res, 404, { error: 'Post not found' });
        if (method === 'GET') return send(res, 200, { post });
        if (method === 'PUT') {
          const body = await readBody(req);
          const err = validatePost({ ...post, ...body }, wsId);
          if (err) return send(res, err.includes('not found') ? 404 : 400, { error: err });
          for (const k of ['brandId', 'title', 'caption', 'platform', 'mediaUrl', 'scheduledAt', 'status', 'publishedUrl']) {
            if (body[k] !== undefined) post[k] = body[k];
          }
          save(); return send(res, 200, { post });
        }
        if (method === 'DELETE') {
          db.posts = db.posts.filter((x) => x.id !== post.id);
          db.postStats = db.postStats.filter((x) => !(x.postId === post.id && x.workspaceId === wsId));
          save(); return send(res, 200, { ok: true });
        }
      }

      // ----- post actions: duplicate / snooze / mark published -----
      const postActionMatch = p.match(/^\/api\/posts\/([^/]+)\/(duplicate|snooze|mark-published)$/);
      if (postActionMatch && method === 'POST') {
        const post = db.posts.find((x) => x.id === postActionMatch[1] && x.workspaceId === wsId);
        if (!post) return send(res, 404, { error: 'Post not found' });
        const body = await readBody(req) || {};
        const action = postActionMatch[2];
        if (action === 'duplicate') {
          if (!postsFit(auth.workspace, 1)) return planLimitError(res, auth.workspace, '30 posts/month on Free');
          if (body.platform && !PLATFORMS.includes(body.platform)) return send(res, 400, { error: 'Invalid platform: ' + body.platform });
          if (body.status && !STATUSES.includes(body.status)) return send(res, 400, { error: 'Invalid status: ' + body.status });
          if (body.scheduledAt && isNaN(Date.parse(body.scheduledAt))) return send(res, 400, { error: 'Invalid scheduledAt date' });
          if (body.brandId && !db.brands.find((b) => b.id === body.brandId && b.workspaceId === wsId)) return send(res, 404, { error: 'Brand not found in your workspace' });
          const copy = {
            ...post, id: id(),
            brandId: body.brandId ?? post.brandId,
            platform: body.platform || post.platform,
            scheduledAt: body.scheduledAt || (post.scheduledAt ? addDays(new Date(post.scheduledAt), 1).toISOString() : null),
            status: body.status || (post.status === 'published' ? 'draft' : post.status),
            publishedUrl: '', ...newPostFields(), createdAt: new Date().toISOString(),
          };
          db.posts.push(copy); save();
          return send(res, 201, { post: copy });
        }
        if (action === 'snooze') {
          const hours = Math.min(24 * 30, Math.max(1, Number(body.hours) || 24));
          post.reminderSnoozedUntil = new Date(Date.now() + hours * 3600e3).toISOString();
          save(); return send(res, 200, { ok: true, post });
        }
        // mark-published
        post.status = 'published';
        post.publishedAt = new Date().toISOString();
        post.reminderSnoozedUntil = null;
        if (body.publishedUrl) post.publishedUrl = String(body.publishedUrl);
        save(); return send(res, 200, { ok: true, post });
      }

      // ----- caption templates (built-in library + own) -----
      const templateMatch = p.match(/^\/api\/templates\/([^/]+)$/);
      if (p === '/api/templates' && method === 'GET') {
        let templates = [...BUILTIN_TEMPLATES, ...db.templates.filter((x) => x.workspaceId === wsId).map((x) => ({ ...x, builtin: false }))];
        if (url.searchParams.get('niche')) templates = templates.filter((x) => x.niche === url.searchParams.get('niche'));
        if (url.searchParams.get('language')) templates = templates.filter((x) => x.language === url.searchParams.get('language'));
        return send(res, 200, { templates, niches: NICHES, languages: TEMPLATE_LANGUAGES });
      }
      if (p === '/api/templates' && method === 'POST') {
        if (!effectivePlan(auth.workspace).ownTemplates) return planLimitError(res, auth.workspace, 'own templates need Pro or Agency (built-ins are free)');
        const body = await readBody(req);
        const err = validateTemplate(body);
        if (err) return send(res, 400, { error: err });
        const tpl = { id: id(), workspaceId: wsId, title: String(body.title).trim(), niche: body.niche || 'general', language: body.language || 'darija', text: String(body.text).trim(), hashtags: normalizeHashtags(body.hashtags), createdAt: new Date().toISOString() };
        db.templates.push(tpl); save();
        return send(res, 201, { template: { ...tpl, builtin: false } });
      }
      if (templateMatch) {
        const tpl = db.templates.find((x) => x.id === templateMatch[1] && x.workspaceId === wsId);
        if (!tpl) return send(res, 404, { error: 'Template not found' }); // built-ins + other tenants
        if (method === 'GET') return send(res, 200, { template: { ...tpl, builtin: false } });
        if (method === 'PUT') {
          const body = await readBody(req) || {};
          const err = validateTemplate({ ...tpl, ...body });
          if (err) return send(res, 400, { error: err });
          Object.assign(tpl, {
            title: String(body.title ?? tpl.title).trim(), text: String(body.text ?? tpl.text).trim(),
            niche: body.niche ?? tpl.niche, language: body.language ?? tpl.language,
            hashtags: body.hashtags !== undefined ? normalizeHashtags(body.hashtags) : tpl.hashtags,
          });
          save(); return send(res, 200, { template: { ...tpl, builtin: false } });
        }
        if (method === 'DELETE') {
          db.templates = db.templates.filter((x) => x.id !== tpl.id);
          save(); return send(res, 200, { ok: true });
        }
      }

      // ----- in-app publish reminders (no email/WhatsApp/push) -----
      if (p === '/api/reminders' && method === 'GET') {
        const now = new Date();
        const todayStart = startOfDay(now), tomorrow = addDays(todayStart, 1);
        const due = db.posts.filter((x) => x.workspaceId === wsId && x.status === 'ready' && x.scheduledAt
          && new Date(x.scheduledAt) < tomorrow
          && (!x.reminderSnoozedUntil || new Date(x.reminderSnoozedUntil) <= now))
          .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
        const overdueReady = due.filter((x) => new Date(x.scheduledAt) < todayStart);
        const postNow = due.filter((x) => new Date(x.scheduledAt) >= todayStart);
        return send(res, 200, {
          channel: 'in-app only', email: 'not connected', whatsapp: 'not connected', push: 'not connected',
          postNow, overdueReady, reminders: due,
          counts: { postNow: postNow.length, overdueReady: overdueReady.length, total: due.length },
        });
      }

      // ----- week planner -----
      if (p === '/api/week' && method === 'GET') {
        const anchor = url.searchParams.get('date') && !isNaN(Date.parse(url.searchParams.get('date')))
          ? new Date(url.searchParams.get('date')) : new Date();
        const week = weekRange(anchor);
        const posts = db.posts.filter((x) => x.workspaceId === wsId && x.scheduledAt
          && new Date(x.scheduledAt) >= week.from && new Date(x.scheduledAt) < week.to)
          .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
        const days = Array.from({ length: 7 }, (_, i) => {
          const date = addDays(week.from, i);
          return { date: date.toISOString(), posts: posts.filter((x) => startOfDay(x.scheduledAt).getTime() === date.getTime()) };
        });
        return send(res, 200, { weekStart: week.from.toISOString(), weekEnd: week.to.toISOString(), days, posts });
      }
      if (p === '/api/week/bulk' && method === 'POST') {
        const body = await readBody(req) || {};
        const brand = body.brandId && db.brands.find((b) => b.id === body.brandId && b.workspaceId === wsId);
        if (!brand) return send(res, 404, { error: 'Brand not found in your workspace' });
        if (body.platform && !PLATFORMS.includes(body.platform)) return send(res, 400, { error: 'Invalid platform: ' + body.platform });
        if (body.status && !STATUSES.includes(body.status)) return send(res, 400, { error: 'Invalid status: ' + body.status });
        const anchor = body.weekStart && !isNaN(Date.parse(body.weekStart)) ? new Date(body.weekStart) : new Date();
        const week = weekRange(anchor);
        const [hh, mm] = String(body.time || '19:00').split(':').map((n) => parseInt(n, 10));
        const items = Array.isArray(body.items) ? body.items.slice(0, 21) : [];
        if (!postsFit(auth.workspace, items.filter((i) => String((i || {}).title || '').trim()).length)) return planLimitError(res, auth.workspace, '30 posts/month on Free');
        const created = [];
        for (const item of items) {
          const title = String((item || {}).title || '').trim();
          if (!title) continue;
          let when;
          if (item.scheduledAt && !isNaN(Date.parse(item.scheduledAt))) when = new Date(item.scheduledAt);
          else {
            const offset = Math.min(6, Math.max(0, Number(item.dayOffset) || 0));
            when = addDays(week.from, offset);
            when.setHours(Number.isFinite(hh) ? hh : 19, Number.isFinite(mm) ? mm : 0, 0, 0);
          }
          if (item.platform && !PLATFORMS.includes(item.platform)) return send(res, 400, { error: 'Invalid platform: ' + item.platform });
          const post = { id: id(), workspaceId: wsId, brandId: brand.id, title, caption: item.caption || '', platform: item.platform || body.platform || 'instagram', mediaUrl: item.mediaUrl || '', scheduledAt: when.toISOString(), status: item.status && STATUSES.includes(item.status) ? item.status : (body.status || 'draft'), publishedUrl: '', ...newPostFields(), createdAt: new Date().toISOString() };
          db.posts.push(post); created.push(post);
        }
        if (!created.length) return send(res, 400, { error: 'Add at least one post title for the week' });
        save();
        return send(res, 201, { created, count: created.length, weekStart: week.from.toISOString() });
      }
      if (p === '/api/week/copy' && method === 'POST') {
        const body = await readBody(req) || {};
        const fromAnchor = body.fromWeekStart && !isNaN(Date.parse(body.fromWeekStart)) ? new Date(body.fromWeekStart) : new Date();
        const fromWeek = weekRange(fromAnchor);
        const toAnchor = body.toWeekStart && !isNaN(Date.parse(body.toWeekStart)) ? new Date(body.toWeekStart) : addDays(fromWeek.from, 7);
        const toWeek = weekRange(toAnchor);
        const shiftMs = toWeek.from.getTime() - fromWeek.from.getTime();
        if (!shiftMs) return send(res, 400, { error: 'Choose a different target week' });
        if (body.brandId && !db.brands.find((b) => b.id === body.brandId && b.workspaceId === wsId)) return send(res, 404, { error: 'Brand not found in your workspace' });
        const source = db.posts.filter((x) => x.workspaceId === wsId && x.scheduledAt
          && new Date(x.scheduledAt) >= fromWeek.from && new Date(x.scheduledAt) < fromWeek.to
          && (!body.brandId || x.brandId === body.brandId));
        if (!postsFit(auth.workspace, source.length)) return planLimitError(res, auth.workspace, '30 posts/month on Free');
        const created = source.map((x) => {
          const copy = { ...x, id: id(), scheduledAt: new Date(new Date(x.scheduledAt).getTime() + shiftMs).toISOString(), status: x.status === 'published' ? 'draft' : x.status, publishedUrl: '', ...newPostFields(), createdAt: new Date().toISOString() };
          db.posts.push(copy); return copy;
        });
        save();
        return send(res, 201, { created, count: created.length, fromWeekStart: fromWeek.from.toISOString(), toWeekStart: toWeek.from.toISOString() });
      }

      // ----- dashboard -----
      if (p === '/api/dashboard' && method === 'GET') {
        const now = new Date();
        const todayStart = startOfDay(now), tomorrow = addDays(todayStart, 1);
        const week = weekRange(now);
        const mine = db.posts.filter((x) => x.workspaceId === wsId && x.scheduledAt)
          .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
        const t = (x) => new Date(x.scheduledAt);
        const today = mine.filter((x) => t(x) >= todayStart && t(x) < tomorrow);
        const overdue = mine.filter((x) => t(x) < todayStart && x.status !== 'published');
        const thisWeek = mine.filter((x) => t(x) >= week.from && t(x) < week.to);
        const upcoming = mine.filter((x) => t(x) >= tomorrow && x.status !== 'published').slice(0, 10);
        return send(res, 200, {
          today, overdue, thisWeek, upcoming,
          counts: { today: today.length, overdue: overdue.length, thisWeek: thisWeek.length, upcoming: upcoming.length, brands: db.brands.filter((b) => b.workspaceId === wsId).length, posts: db.posts.filter((x) => x.workspaceId === wsId).length },
        });
      }

      // ----- calendar -----
      if (p === '/api/calendar' && method === 'GET') {
        const now = new Date();
        const year = parseInt(url.searchParams.get('year') || now.getFullYear(), 10);
        const month = parseInt(url.searchParams.get('month') || now.getMonth() + 1, 10); // 1-12
        const from = new Date(year, month - 1, 1), to = new Date(year, month, 1);
        const posts = db.posts.filter((x) => x.workspaceId === wsId && x.scheduledAt && new Date(x.scheduledAt) >= from && new Date(x.scheduledAt) < to)
          .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
        return send(res, 200, { year, month, posts });
      }


      // ----- Phase 3: manual analytics -----
      const metricMatch = p.match(/^\/api\/metrics\/([^/]+)$/);
      const postStatMatch = p.match(/^\/api\/post-stats\/([^/]+)$/);
      function validateMetric(body) {
        if (!body || !body.brandId) return 'brandId is required';
        if (!db.brands.find((b) => b.id === body.brandId && b.workspaceId === wsId)) return 'Brand not found in your workspace';
        if (body.platform && !PLATFORMS.includes(body.platform)) return 'Invalid platform: ' + body.platform;
        if (!body.date || isNaN(Date.parse(body.date))) return 'Valid date is required';
        for (const k of ['followers', 'reach', 'engagement', 'clicks', 'orders']) {
          if (body[k] !== undefined && body[k] !== null && body[k] !== '' && !nonNegInt(body[k])) return k + ' must be a non-negative whole number';
        }
        return null;
      }
      const metricFields = (body, base = {}) => ({
        brandId: body.brandId ?? base.brandId,
        platform: body.platform || base.platform || 'instagram',
        date: String(body.date ?? base.date).slice(0, 10),
        followers: Number(body.followers ?? base.followers ?? 0),
        reach: Number(body.reach ?? base.reach ?? 0),
        engagement: Number(body.engagement ?? base.engagement ?? 0),
        clicks: Number(body.clicks ?? base.clicks ?? 0),
        orders: Number(body.orders ?? base.orders ?? 0),
      });
      function withDeltas(metrics) {
        const sorted = [...metrics].sort((a, b) => a.date.localeCompare(b.date));
        return sorted.map((m, i) => {
          const prev = [...sorted.slice(0, i)].reverse().find((x) => x.brandId === m.brandId && x.platform === m.platform);
          const delta = prev ? Object.fromEntries(['followers', 'reach', 'engagement', 'clicks', 'orders'].map((k) => [k, m[k] - prev[k]])) : null;
          return { ...m, delta, previousDate: prev ? prev.date : null };
        });
      }
      function bestPosts(brandId) {
        return db.postStats.filter((x) => x.workspaceId === wsId && (!brandId || x.brandId === brandId))
          .map((x) => {
            const post = db.posts.find((y) => y.id === x.postId && y.workspaceId === wsId);
            return { ...x, score: x.views + x.likes * 10 + x.comments * 25 + (x.shares || 0) * 15, post: post ? { id: post.id, title: post.title, platform: post.platform, publishedUrl: post.publishedUrl, scheduledAt: post.scheduledAt } : null };
          })
          .filter((x) => x.post)
          .sort((a, b) => b.score - a.score);
      }
      if (p === '/api/metrics' && method === 'GET') {
        let metrics = db.metrics.filter((m) => m.workspaceId === wsId);
        if (url.searchParams.get('brandId')) metrics = metrics.filter((m) => m.brandId === url.searchParams.get('brandId'));
        if (url.searchParams.get('platform')) metrics = metrics.filter((m) => m.platform === url.searchParams.get('platform'));
        return send(res, 200, { metrics: withDeltas(metrics), source: 'manual entry', officialApis: 'not connected' });
      }
      if (p === '/api/metrics' && method === 'POST') {
        const body = await readBody(req) || {};
        const err = validateMetric(body);
        if (err) return send(res, err.includes('not found') ? 404 : 400, { error: err });
        const metric = { id: id(), workspaceId: wsId, ...metricFields(body), demo: false, createdAt: new Date().toISOString() };
        db.metrics.push(metric); save();
        return send(res, 201, { metric: withDeltas(db.metrics.filter((m) => m.workspaceId === wsId)).find((m) => m.id === metric.id) });
      }
      if (metricMatch) {
        const metric = db.metrics.find((m) => m.id === metricMatch[1] && m.workspaceId === wsId);
        if (!metric) return send(res, 404, { error: 'Metric not found' });
        if (method === 'PUT') {
          const body = await readBody(req) || {};
          const err = validateMetric({ ...metric, ...body });
          if (err) return send(res, err.includes('not found') ? 404 : 400, { error: err });
          Object.assign(metric, metricFields(body, metric), { demo: false });
          save(); return send(res, 200, { metric });
        }
        if (method === 'DELETE') { db.metrics = db.metrics.filter((m) => m.id !== metric.id); save(); return send(res, 200, { ok: true }); }
      }
      if (p === '/api/post-stats' && method === 'GET') {
        return send(res, 200, { bestPosts: bestPosts(url.searchParams.get('brandId') || null), source: 'manual entry' });
      }
      if (p === '/api/post-stats' && method === 'POST') {
        const body = await readBody(req) || {};
        const post = db.posts.find((x) => x.id === body.postId && x.workspaceId === wsId);
        if (!post) return send(res, 404, { error: 'Post not found in your workspace' });
        if (post.status !== 'published') return send(res, 400, { error: 'Only published posts can have results. Mark it published first.' });
        for (const k of ['views', 'likes', 'comments', 'shares']) {
          if (body[k] !== undefined && body[k] !== '' && !nonNegInt(body[k])) return send(res, 400, { error: k + ' must be a non-negative whole number' });
        }
        let stat = db.postStats.find((x) => x.postId === post.id && x.workspaceId === wsId);
        const fields = { views: Number(body.views || 0), likes: Number(body.likes || 0), comments: Number(body.comments || 0), shares: Number(body.shares || 0) };
        if (stat) Object.assign(stat, fields, { demo: false, updatedAt: new Date().toISOString() });
        else { stat = { id: id(), workspaceId: wsId, brandId: post.brandId, postId: post.id, ...fields, demo: false, updatedAt: new Date().toISOString() }; db.postStats.push(stat); }
        save();
        return send(res, 201, { stat, bestPosts: bestPosts(post.brandId) });
      }
      if (postStatMatch) {
        const stat = db.postStats.find((x) => x.id === postStatMatch[1] && x.workspaceId === wsId);
        if (!stat) return send(res, 404, { error: 'Post stats not found' });
        if (method === 'PUT') {
          const body = await readBody(req) || {};
          for (const k of ['views', 'likes', 'comments', 'shares']) {
            if (body[k] !== undefined) {
              if (!nonNegInt(body[k])) return send(res, 400, { error: k + ' must be a non-negative whole number' });
              stat[k] = Number(body[k]);
            }
          }
          stat.demo = false; stat.updatedAt = new Date().toISOString(); save();
          return send(res, 200, { stat });
        }
        if (method === 'DELETE') { db.postStats = db.postStats.filter((x) => x.id !== stat.id); save(); return send(res, 200, { ok: true }); }
      }
      if (p === '/api/analytics' && method === 'GET') {
        const brandId = url.searchParams.get('brandId') || null;
        if (brandId && !db.brands.find((b) => b.id === brandId && b.workspaceId === wsId)) return send(res, 404, { error: 'Brand not found' });
        let metrics = db.metrics.filter((m) => m.workspaceId === wsId && (!brandId || m.brandId === brandId));
        if (url.searchParams.get('platform')) metrics = metrics.filter((m) => m.platform === url.searchParams.get('platform'));
        const enriched = withDeltas(metrics);
        const latestByKey = {};
        for (const m of enriched) latestByKey[m.brandId + ':' + m.platform] = m;
        return send(res, 200, {
          source: 'manual entry', officialApis: 'not connected', autoPublish: 'not connected',
          metrics: enriched, latest: Object.values(latestByKey), bestPosts: bestPosts(brandId),
          brands: db.brands.filter((b) => b.workspaceId === wsId).map((b) => ({ id: b.id, name: b.name, colour: b.colour, platforms: b.platforms })),
        });
      }
      if (p === '/api/analytics/report' && method === 'GET') {
        const brandId = url.searchParams.get('brandId') || null;
        const brand = brandId ? db.brands.find((b) => b.id === brandId && b.workspaceId === wsId) : null;
        if (brandId && !brand) return send(res, 404, { error: 'Brand not found' });
        const lang = ['darija', 'fr', 'en'].includes(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'darija';
        const metrics = withDeltas(db.metrics.filter((m) => m.workspaceId === wsId && (!brandId || m.brandId === brandId)));
        const latestByKey = {};
        for (const m of metrics) latestByKey[m.brandId + ':' + m.platform] = m;
        const week = weekRange(new Date());
        const publishedThisWeek = db.posts.filter((x) => x.workspaceId === wsId && (!brandId || x.brandId === brandId) && x.status === 'published' && x.scheduledAt && new Date(x.scheduledAt) >= week.from && new Date(x.scheduledAt) < week.to).length;
        const best = bestPosts(brandId)[0] || null;
        const sign = (n) => (n > 0 ? '+' + n : String(n));
        const L = {
          darija: { title: 'Rapport dyal simana', followers: 'Followers', reach: 'Reach', engagement: 'Engagement', orders: 'Commandes', published: 'Posts publiés had simana', best: 'Ahsan post', manual: '(chiffres dkhalhom b yedek — APIs officielles ma mconnectyinch)' },
          fr: { title: 'Rapport de la semaine', followers: 'Abonnés', reach: 'Portée', engagement: 'Engagement', orders: 'Commandes', published: 'Publications cette semaine', best: 'Meilleure publication', manual: '(chiffres saisis manuellement — APIs officielles non connectées)' },
          en: { title: 'Weekly report', followers: 'Followers', reach: 'Reach', engagement: 'Engagement', orders: 'Orders', published: 'Posts published this week', best: 'Best post', manual: '(numbers entered manually — official APIs not connected)' },
        }[lang];
        const lines = [`📊 ${L.title}${brand ? ' — ' + brand.name : ''}`];
        for (const m of Object.values(latestByKey)) {
          const b = db.brands.find((x) => x.id === m.brandId);
          lines.push(`• ${b ? b.name : ''} (${m.platform}) ${m.date}: ${L.followers} ${m.followers}${m.delta ? ' (' + sign(m.delta.followers) + ')' : ''} · ${L.reach} ${m.reach}${m.delta ? ' (' + sign(m.delta.reach) + ')' : ''} · ${L.engagement} ${m.engagement} · ${L.orders} ${m.orders}`);
        }
        if (!Object.keys(latestByKey).length) lines.push('• —');
        lines.push(`🚀 ${L.published}: ${publishedThisWeek}`);
        if (best) lines.push(`🏆 ${L.best}: ${best.post.title} — ${best.views} views · ${best.likes} likes · ${best.comments} comments`);
        lines.push(L.manual);
        return send(res, 200, { lang, report: lines.join('\n'), publishedThisWeek, bestPost: best, latest: Object.values(latestByKey) });
      }

      // ----- Phase 3: plans + manual upgrade orders -----
      if (p === '/api/plans' && method === 'GET') {
        return send(res, 200, {
          ...planInfo(auth.workspace),
          orders: db.planOrders.filter((o) => o.workspaceId === wsId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
          ledger: db.planLedger.filter((o) => o.workspaceId === wsId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
          paymentInstructions: 'Manual payment — not connected yet. Create an order, then the admin confirms after payment (instructions to be added by the owner; no bank details in the app).',
        });
      }
      if (p === '/api/plans/order' && method === 'POST') {
        const body = await readBody(req) || {};
        const plan = PLANS[body.plan];
        if (!plan || plan.key === 'free') return send(res, 400, { error: 'Choose plan: pro or agency' });
        if (effectivePlan(auth.workspace).key === plan.key) return send(res, 400, { error: 'You are already on ' + plan.key });
        const pending = db.planOrders.find((o) => o.workspaceId === wsId && o.plan === plan.key && o.status === 'pending');
        if (pending) return send(res, 200, { order: pending, existing: true });
        const order = {
          id: id(), workspaceId: wsId, userId: auth.user.id, plan: plan.key,
          amountCentimes: plan.priceCentimes, currency: 'MAD', months: 1,
          reference: 'SMM-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
          status: 'pending', createdAt: new Date().toISOString(), decidedAt: null, decidedBy: null,
        };
        db.planOrders.push(order); save();
        return send(res, 201, { order, paymentInstructions: 'Manual payment — not connected yet. Keep your reference; the admin activates after confirming payment.' });
      }

      // ----- Phase 3: admin (only exception to tenant isolation) -----
      if (p.startsWith('/api/admin/')) {
        if ((auth.user.role || 'user') !== 'admin') return send(res, 403, { error: 'Admin only' });
        if (p === '/api/admin/stats' && method === 'GET') {
          return send(res, 200, {
            store: storeMode,
            counts: {
              users: db.users.length, workspaces: db.workspaces.length, brands: db.brands.length,
              posts: db.posts.length, metrics: db.metrics.length,
              pendingOrders: db.planOrders.filter((o) => o.status === 'pending').length,
              suspendedUsers: db.users.filter((u) => u.suspended).length,
            },
            plans: Object.fromEntries(Object.keys(PLANS).map((k) => [k, db.workspaces.filter((w) => effectivePlan(w).key === k).length])),
          });
        }
        if (p === '/api/admin/users' && method === 'GET') {
          return send(res, 200, { users: db.users.map((u) => {
            const ws = db.workspaces.find((w) => w.ownerId === u.id);
            return { id: u.id, name: u.name, email: u.email, role: u.role || 'user', suspended: !!u.suspended, createdAt: u.createdAt, workspace: ws ? { id: ws.id, name: ws.name, plan: effectivePlan(ws).key, planExpiresAt: ws.planExpiresAt || null, brands: usage(ws.id).brands, postsThisMonth: usage(ws.id).postsThisMonth } : null };
          }) });
        }
        const adminUserMatch = p.match(/^\/api\/admin\/users\/([^/]+)\/(suspend|reset-link)$/);
        if (adminUserMatch && method === 'POST') {
          const target = db.users.find((u) => u.id === adminUserMatch[1]);
          if (!target) return send(res, 404, { error: 'User not found' });
          const body = await readBody(req) || {};
          if (adminUserMatch[2] === 'suspend') {
            if (target.id === auth.user.id) return send(res, 400, { error: 'You cannot suspend yourself' });
            target.suspended = body.suspended !== false;
            if (target.suspended) db.sessions = db.sessions.filter((x) => x.userId !== target.id);
            save();
            return send(res, 200, { ok: true, user: { id: target.id, email: target.email, suspended: target.suspended } });
          }
          // reset-link: hashed single-use token; email NOT sent (mock outbox).
          const token = crypto.randomBytes(32).toString('base64url');
          db.resetTokens.push({ tokenHash: tokenHash(token), userId: target.id, createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 24 * 3600e3).toISOString(), usedAt: null });
          db.outbox.push({ id: id(), workspaceId: null, to: target.email, kind: 'password-reset', status: 'mock — email not sent', createdAt: new Date().toISOString() });
          save();
          return send(res, 201, { resetLink: '/reset/' + token, expiresInHours: 24, email: 'not sent (mock outbox) — share the link manually' });
        }
        if (p === '/api/admin/orders' && method === 'GET') {
          return send(res, 200, { orders: db.planOrders.map((o) => ({ ...o, userEmail: (db.users.find((u) => u.id === o.userId) || {}).email || null })).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) });
        }
        const adminOrderMatch = p.match(/^\/api\/admin\/orders\/([^/]+)\/(confirm|reject)$/);
        if (adminOrderMatch && method === 'POST') {
          const order = db.planOrders.find((o) => o.id === adminOrderMatch[1]);
          if (!order) return send(res, 404, { error: 'Order not found' });
          if (order.status !== 'pending') return send(res, 200, { ok: true, order, alreadyDecided: true }); // idempotent
          const ws = db.workspaces.find((w) => w.id === order.workspaceId);
          if (!ws) return send(res, 404, { error: 'Workspace not found' });
          order.status = adminOrderMatch[2] === 'confirm' ? 'confirmed' : 'rejected';
          order.decidedAt = new Date().toISOString(); order.decidedBy = auth.user.id;
          if (order.status === 'confirmed') {
            const fromPlan = effectivePlan(ws).key;
            const base = ws.planExpiresAt && new Date(ws.planExpiresAt) > new Date() && ws.plan === order.plan ? new Date(ws.planExpiresAt) : new Date();
            ws.plan = order.plan;
            ws.planExpiresAt = addDays(base, 30 * (order.months || 1)).toISOString();
            db.planLedger.push({ id: id(), workspaceId: ws.id, orderId: order.id, reference: order.reference, fromPlan, toPlan: order.plan, amountCentimes: order.amountCentimes, currency: 'MAD', planExpiresAt: ws.planExpiresAt, createdAt: new Date().toISOString() });
          }
          save();
          return send(res, 200, { ok: true, order, workspace: { id: ws.id, plan: effectivePlan(ws).key, planExpiresAt: ws.planExpiresAt } });
        }
        if (p === '/api/admin/backup' && method === 'GET') {
          return send(res, 200, { warning: 'Backup contains password hashes and session token hashes. Keep it secret.', exportedAt: new Date().toISOString(), store: storeMode, data: db });
        }
        if (p === '/api/admin/backup/import' && method === 'POST') {
          const body = await readBody(req) || {};
          const data = body.data || body;
          if (!data || !Array.isArray(data.users) || !Array.isArray(data.workspaces)) return send(res, 400, { error: 'Invalid backup: users/workspaces arrays required' });
          for (const k of COLLECTIONS) db[k] = Array.isArray(data[k]) ? data[k] : [];
          save();
          return send(res, 200, { ok: true, counts: Object.fromEntries(COLLECTIONS.map((k) => [k, db[k].length])) });
        }
        return send(res, 404, { error: 'Not found' });
      }

      return send(res, 404, { error: 'Not found' });
    } catch (e) {
      console.error(e);
      return send(res, 500, { error: 'Server error' });
    }
  };
  const server = http.createServer(handler);
  return { server, handler, db, dbPath, ready, flush: () => saveChain, storeMode };
}

// Vercel Node preset uses server.js as root entrypoint: provide listening
// server + exported handler sharing one store. Locally only npm start listens.
let entryApp = null;
function entryHandler(req, res) {
  if (!entryApp) entryApp = createApp();
  return entryApp.handler(req, res);
}
if (require.main === module || process.env.VERCEL) {
  entryApp = createApp();
  entryApp.server.listen(PORT, () => console.log(`SMM Platform Phase 3: http://localhost:${PORT}  (demo: demo@smm.local / demo1234 — staging test only)`));
}
module.exports = entryHandler;
module.exports.createApp = createApp;
module.exports.STATUSES = STATUSES;
module.exports.PLATFORMS = PLATFORMS;
module.exports.NICHES = NICHES;
module.exports.TEMPLATE_LANGUAGES = TEMPLATE_LANGUAGES;
module.exports.BUILTIN_TEMPLATES = BUILTIN_TEMPLATES;
module.exports.PLANS = PLANS;
module.exports.COLLECTIONS = COLLECTIONS;
