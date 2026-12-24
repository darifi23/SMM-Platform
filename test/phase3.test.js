'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../server.js');
const pgStore = require('../lib/pg-store.js');

let base, server, appDb;
const jar = () => ({ cookie: '' });
async function call(j, method, p, body) {
  const r = await fetch(base + p, {
    method,
    headers: { 'Content-Type': 'application/json', ...(j && j.cookie ? { Cookie: j.cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = r.headers.get('set-cookie');
  if (j && setCookie) j.cookie = setCookie.split(';')[0];
  return { status: r.status, data: await r.json().catch(() => ({})) };
}
let demo, admin, free, other, demoBrand, freeBrand, publishedPost;

before(async () => {
  const dbPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'smm-p3-')), 'db.json');
  ({ server, db: appDb } = createApp({ dbPath, seed: true }));
  await new Promise((r) => server.listen(0, r));
  base = 'http://127.0.0.1:' + server.address().port;
  demo = jar(); admin = jar(); free = jar(); other = jar();
  await call(demo, 'POST', '/api/auth/login', { email: 'demo@smm.local', password: 'demo1234' });
  await call(admin, 'POST', '/api/auth/login', { email: 'admin@sm.local', password: 'admin1234' });
  await call(free, 'POST', '/api/auth/signup', { name: 'Free User', email: 'free@test.local', password: 'secret123' });
  await call(other, 'POST', '/api/auth/signup', { name: 'Other', email: 'other@test.local', password: 'secret123' });
  demoBrand = (await call(demo, 'GET', '/api/brands')).data.brands[0];
  freeBrand = (await call(free, 'POST', '/api/brands', { name: 'Free Shop', platforms: ['instagram'] })).data.brand;
  publishedPost = (await call(free, 'POST', '/api/posts', { brandId: freeBrand.id, title: 'Published one', platform: 'instagram', status: 'published', scheduledAt: new Date().toISOString() })).data.post;
});
after(() => server.close());

test('health phase 3, store mode, honest labels', async () => {
  const r = await call(null, 'GET', '/api/health');
  assert.equal(r.data.phase, 3);
  assert.equal(r.data.store, 'json');
  assert.equal(r.data.analytics, 'manual entry');
  assert.equal(r.data.officialApis, 'not connected');
  assert.equal(r.data.autoPublish, 'not connected');
  assert.match(r.data.payment, /manual/);
});

test('demo on Pro, new signup Free, admin seeded', async () => {
  assert.equal((await call(demo, 'GET', '/api/plans')).data.current, 'pro');
  assert.equal((await call(free, 'GET', '/api/plans')).data.current, 'free');
  const me = await call(admin, 'GET', '/api/me');
  assert.equal(me.data.user.role, 'admin');
});

test('demo analytics seeded labelled demo with deltas', async () => {
  const r = await call(demo, 'GET', '/api/analytics');
  assert.equal(r.data.source, 'manual entry');
  assert.ok(r.data.metrics.length >= 7);
  assert.ok(r.data.metrics.every((m) => m.demo === true));
  const latest = r.data.latest.find((m) => m.brandId === demoBrand.id);
  assert.equal(latest.followers, 1498);
  assert.equal(latest.delta.followers, 96);
  assert.ok(r.data.bestPosts.length >= 1);
});

test('metrics CRUD + validation + isolation + delta', async () => {
  const a = await call(free, 'POST', '/api/metrics', { brandId: freeBrand.id, platform: 'instagram', date: '2026-12-01', followers: 100, reach: 1000, engagement: 80, clicks: 10, orders: 2 });
  assert.equal(a.status, 201);
  const b = await call(free, 'POST', '/api/metrics', { brandId: freeBrand.id, platform: 'instagram', date: '2026-12-08', followers: 130, reach: 1500, engagement: 110, clicks: 15, orders: 5 });
  assert.equal(b.data.metric.delta.followers, 30);
  assert.equal(b.data.metric.delta.orders, 3);
  assert.equal((await call(free, 'POST', '/api/metrics', { brandId: freeBrand.id, date: '2026-12-09', followers: -1 })).status, 400);
  assert.equal((await call(free, 'POST', '/api/metrics', { brandId: demoBrand.id, date: '2026-12-09', followers: 1 })).status, 404);
  const upd = await call(free, 'PUT', '/api/metrics/' + a.data.metric.id, { followers: 105 });
  assert.equal(upd.data.metric.followers, 105);
  // isolation
  assert.equal((await call(other, 'GET', '/api/analytics?brandId=' + freeBrand.id)).status, 404);
  assert.equal((await call(other, 'PUT', '/api/metrics/' + a.data.metric.id, { followers: 999 })).status, 404);
  assert.equal((await call(other, 'DELETE', '/api/metrics/' + a.data.metric.id)).status, 404);
  assert.equal((await call(free, 'DELETE', '/api/metrics/' + b.data.metric.id)).status, 200);
});

test('best-post stats: published only, ranking, isolation', async () => {
  const draft = (await call(free, 'POST', '/api/posts', { brandId: freeBrand.id, title: 'Draft', status: 'draft' })).data.post;
  assert.equal((await call(free, 'POST', '/api/post-stats', { postId: draft.id, views: 10 })).status, 400);
  const r = await call(free, 'POST', '/api/post-stats', { postId: publishedPost.id, views: 5000, likes: 400, comments: 30, shares: 20 });
  assert.equal(r.status, 201);
  assert.equal(r.data.bestPosts[0].post.title, 'Published one');
  assert.equal((await call(other, 'POST', '/api/post-stats', { postId: publishedPost.id, views: 1 })).status, 404);
  const upd = await call(free, 'PUT', '/api/post-stats/' + r.data.stat.id, { views: 6000 });
  assert.equal(upd.data.stat.views, 6000);
});

test('weekly report text in darija/fr/en', async () => {
  for (const lang of ['darija', 'fr', 'en']) {
    const r = await call(free, 'GET', `/api/analytics/report?brandId=${freeBrand.id}&lang=${lang}`);
    assert.equal(r.status, 200);
    assert.match(r.data.report, /Free Shop/);
    assert.match(r.data.report, /Published one/);
  }
  assert.match((await call(free, 'GET', '/api/analytics/report?lang=darija')).data.report, /simana/);
});

test('free plan limits enforced server-side', async () => {
  const brand2 = await call(free, 'POST', '/api/brands', { name: 'Second' });
  assert.equal(brand2.status, 403);
  assert.equal(brand2.data.code, 'plan_limit');
  assert.equal((await call(free, 'POST', '/api/templates', { title: 'Mine', text: 'hi' })).status, 403);
  assert.equal((await call(free, 'POST', `/api/brands/${freeBrand.id}/approval-link`)).status, 403);
  // built-in templates still free
  assert.ok((await call(free, 'GET', '/api/templates')).data.templates.some((x) => x.builtin));
  // 30 posts/month: fill directly in db to avoid 30 API calls, then API must reject
  const ws = appDb.workspaces.find((w) => appDb.users.find((u) => u.id === w.ownerId && u.email === 'free@test.local'));
  const existing = appDb.posts.filter((x) => x.workspaceId === ws.id).length;
  for (let i = existing; i < 30; i++) {
    appDb.posts.push({ id: 'fill-' + i, workspaceId: ws.id, brandId: freeBrand.id, title: 'fill', platform: 'instagram', status: 'idea', createdAt: new Date().toISOString(), approval: { status: 'pending' } });
  }
  const over = await call(free, 'POST', '/api/posts', { brandId: freeBrand.id, title: 'One too many' });
  assert.equal(over.status, 403);
  assert.equal(over.data.code, 'plan_limit');
});

test('upgrade order -> admin confirm -> plan activates, idempotent, ledger', async () => {
  const order = await call(free, 'POST', '/api/plans/order', { plan: 'pro' });
  assert.equal(order.status, 201);
  assert.match(order.data.order.reference, /^SMM-/);
  assert.equal(order.data.order.amountCentimes, 9900);
  const again = await call(free, 'POST', '/api/plans/order', { plan: 'pro' });
  assert.equal(again.data.order.id, order.data.order.id); // pending dedupe
  assert.equal((await call(free, 'POST', '/api/admin/orders/' + order.data.order.id + '/confirm')).status, 403);
  const confirm = await call(admin, 'POST', '/api/admin/orders/' + order.data.order.id + '/confirm');
  assert.equal(confirm.data.order.status, 'confirmed');
  assert.equal(confirm.data.workspace.plan, 'pro');
  assert.ok(new Date(confirm.data.workspace.planExpiresAt) > new Date());
  const confirm2 = await call(admin, 'POST', '/api/admin/orders/' + order.data.order.id + '/confirm');
  assert.equal(confirm2.data.alreadyDecided, true);
  const plans = await call(free, 'GET', '/api/plans');
  assert.equal(plans.data.current, 'pro');
  assert.equal(plans.data.ledger.length, 1);
  assert.equal(plans.data.ledger[0].amountCentimes, 9900);
  // now Pro features unlocked
  assert.equal((await call(free, 'POST', '/api/brands', { name: 'Second now ok' })).status, 201);
  assert.equal((await call(free, 'POST', '/api/templates', { title: 'Mine', text: 'hi' })).status, 201);
});

test('admin stats/users, non-admin blocked, suspend + unsuspend', async () => {
  assert.equal((await call(free, 'GET', '/api/admin/stats')).status, 403);
  const stats = await call(admin, 'GET', '/api/admin/stats');
  assert.ok(stats.data.counts.users >= 4);
  const users = await call(admin, 'GET', '/api/admin/users');
  const otherUser = users.data.users.find((u) => u.email === 'other@test.local');
  assert.ok(otherUser.workspace.plan);
  assert.equal((await call(admin, 'POST', '/api/admin/users/' + otherUser.id + '/suspend', { suspended: true })).status, 200);
  assert.equal((await call(other, 'GET', '/api/me')).status, 401); // session killed
  assert.equal((await call(jar(), 'POST', '/api/auth/login', { email: 'other@test.local', password: 'secret123' })).status, 403);
  await call(admin, 'POST', '/api/admin/users/' + otherUser.id + '/suspend', { suspended: false });
  assert.equal((await call(other, 'POST', '/api/auth/login', { email: 'other@test.local', password: 'secret123' })).status, 200);
});

test('admin reset link: hashed single-use, mock outbox, email not sent', async () => {
  const users = await call(admin, 'GET', '/api/admin/users');
  const otherUser = users.data.users.find((u) => u.email === 'other@test.local');
  const r = await call(admin, 'POST', '/api/admin/users/' + otherUser.id + '/reset-link');
  assert.equal(r.status, 201);
  assert.match(r.data.email, /not sent/);
  const token = r.data.resetLink.replace('/reset/', '');
  assert.ok(!JSON.stringify(appDb.resetTokens).includes(token)); // only hash stored
  assert.ok(appDb.outbox.some((o) => o.kind === 'password-reset' && /not sent/.test(o.status)));
  assert.equal((await call(jar(), 'POST', '/api/auth/reset', { token, newPassword: 'newsecret123' })).status, 200);
  assert.equal((await call(jar(), 'POST', '/api/auth/reset', { token, newPassword: 'again12345' })).status, 400); // single use
  assert.equal((await call(jar(), 'POST', '/api/auth/login', { email: 'other@test.local', password: 'newsecret123' })).status, 200);
});

test('admin backup export/import round-trip with hash warning', async () => {
  const backup = await call(admin, 'GET', '/api/admin/backup');
  assert.match(backup.data.warning, /password hashes/);
  assert.ok(backup.data.data.users.length >= 4);
  assert.equal((await call(free, 'GET', '/api/admin/backup')).status, 403);
  const imp = await call(admin, 'POST', '/api/admin/backup/import', { data: backup.data.data });
  assert.equal(imp.status, 200);
  assert.equal(imp.data.counts.users, backup.data.data.users.length);
  assert.equal((await call(admin, 'POST', '/api/admin/backup/import', { data: { nope: 1 } })).status, 400);
});

test('postgres adapter: schema has real tables, mock pool round-trip', async () => {
  const sql = pgStore.schemaSql();
  for (const table of ['users', 'sessions', 'workspaces', 'brands', 'posts', 'templates', 'approval_links', 'metrics', 'post_stats', 'plan_orders', 'plan_ledger', 'reset_tokens', 'outbox']) {
    assert.match(sql, new RegExp('CREATE TABLE IF NOT EXISTS ' + table));
  }
  // Minimal fake pool understanding our adapter's SQL shapes.
  const tables = {};
  const client = {
    async query(text, params) {
      const t = text.trim();
      if (/^(BEGIN|COMMIT|ROLLBACK)/.test(t) || t.includes('CREATE TABLE')) return { rows: [] };
      let m = t.match(/^DELETE FROM (\w+)$/);
      if (m) { tables[m[1]] = []; return { rows: [] }; }
      m = t.match(/^INSERT INTO (\w+) \(id, workspace_id, data, updated_at\)/);
      if (m) { (tables[m[1]] = tables[m[1]] || []).push({ id: params[0], workspace_id: params[1], data: params[2] }); return { rows: [] }; }
      m = t.match(/^SELECT data FROM (\w+)/);
      if (m) return { rows: (tables[m[1]] || []).map((r) => ({ data: r.data })) };
      throw new Error('fake pool: unexpected SQL ' + t.slice(0, 80));
    },
    release() {},
  };
  const pool = { query: client.query, connect: async () => client };
  await pgStore.ensureSchema(pool);
  const sample = Object.fromEntries(Object.keys(pgStore.TABLES).map((k) => [k, []]));
  sample.users.push({ id: 'u1', email: 'a@test.local' });
  sample.brands.push({ id: 'b1', workspaceId: 'w1', name: 'Brand' });
  sample.sessions.push({ tokenHash: 'hash1', userId: 'u1' });
  sample.metrics.push({ id: 'm1', workspaceId: 'w1', followers: 42 });
  await pgStore.saveAll(pool, sample);
  const loaded = await pgStore.loadAll(pool);
  assert.equal(loaded.users[0].email, 'a@test.local');
  assert.equal(loaded.brands[0].name, 'Brand');
  assert.equal(loaded.sessions[0].tokenHash, 'hash1');
  assert.equal(loaded.metrics[0].followers, 42);
  // app boots in postgres mode against the mock pool, no demo seed
  const app2 = createApp({ pool, databaseUrl: 'postgres://mock', seed: true });
  await app2.ready;
  assert.equal(app2.storeMode, 'postgres');
  assert.equal(app2.db.users.length, 1); // only mock-loaded user, demo NOT seeded
  await app2.flush();
});
