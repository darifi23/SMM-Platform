'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../server.js');

let base, server, dbPath;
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
const at = (offsetDays, h = 12) => { const d = new Date(); d.setDate(d.getDate() + offsetDays); d.setHours(h, 0, 0, 0); return d.toISOString(); };

before(async () => {
  dbPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'smm-test-')), 'db.json');
  ({ server } = createApp({ dbPath, seed: true }));
  await new Promise((r) => server.listen(0, r));
  base = 'http://127.0.0.1:' + server.address().port;
});
after(() => server.close());

test('health is honest about not-connected features', async () => {
  const r = await call(null, 'GET', '/api/health');
  assert.equal(r.status, 200);
  assert.equal(r.data.autoPublish, 'not connected');
});

test('auth required for protected routes', async () => {
  assert.equal((await call(jar(), 'GET', '/api/brands')).status, 401);
  assert.equal((await call(jar(), 'GET', '/api/dashboard')).status, 401);
});

test('demo account seeded and can login', async () => {
  const j = jar();
  const r = await call(j, 'POST', '/api/auth/login', { email: 'demo@smm.local', password: 'demo1234' });
  assert.equal(r.status, 200);
  const brands = await call(j, 'GET', '/api/brands');
  assert.ok(brands.data.brands.length >= 2);
  const dash = await call(j, 'GET', '/api/dashboard');
  assert.ok(dash.data.counts.today >= 1, 'demo has a post today');
  assert.ok(dash.data.counts.overdue >= 1, 'demo has an overdue post');
});

test('login with wrong password is rejected', async () => {
  const r = await call(jar(), 'POST', '/api/auth/login', { email: 'demo@smm.local', password: 'wrong-pass' });
  assert.equal(r.status, 401);
});

test('signup creates user + workspace and session works', async () => {
  const j = jar();
  const r = await call(j, 'POST', '/api/auth/signup', { name: 'Amina', email: 'amina@test.local', password: 'secret123' });
  assert.equal(r.status, 201);
  assert.ok(j.cookie.includes('smm_session='));
  const me = await call(j, 'GET', '/api/me');
  assert.equal(me.data.user.email, 'amina@test.local');
  assert.ok(me.data.workspace.id);
  const dup = await call(jar(), 'POST', '/api/auth/signup', { name: 'Amina', email: 'amina@test.local', password: 'secret123' });
  assert.equal(dup.status, 409);
});

let alice, bob, aliceBrand, alicePost;
test('brand CRUD', async () => {
  alice = jar(); bob = jar();
  await call(alice, 'POST', '/api/auth/signup', { name: 'Alice', email: 'alice@test.local', password: 'secret123' });
  await call(bob, 'POST', '/api/auth/signup', { name: 'Bob', email: 'bob@test.local', password: 'secret123' });
  const created = await call(alice, 'POST', '/api/brands', { name: 'Alice Shop', colour: '#ff0000', platforms: ['instagram', 'tiktok'], handles: { instagram: '@aliceshop' } });
  assert.equal(created.status, 201);
  aliceBrand = created.data.brand;
  const updated = await call(alice, 'PUT', '/api/brands/' + aliceBrand.id, { name: 'Alice Shop MA' });
  assert.equal(updated.data.brand.name, 'Alice Shop MA');
  assert.equal((await call(alice, 'POST', '/api/brands', { name: '' })).status, 400);
  assert.equal((await call(alice, 'POST', '/api/brands', { name: 'X', platforms: ['myspace'] })).status, 400);
});

test('post CRUD + status validation', async () => {
  const created = await call(alice, 'POST', '/api/posts', { brandId: aliceBrand.id, title: 'Launch post', caption: 'Salam!', platform: 'instagram', scheduledAt: at(0, 19), status: 'ready' });
  assert.equal(created.status, 201);
  alicePost = created.data.post;
  const updated = await call(alice, 'PUT', '/api/posts/' + alicePost.id, { status: 'published', publishedUrl: 'https://example.com/p/1' });
  assert.equal(updated.data.post.status, 'published');
  assert.equal((await call(alice, 'POST', '/api/posts', { brandId: aliceBrand.id, title: 'Bad', status: 'viral' })).status, 400);
  assert.equal((await call(alice, 'POST', '/api/posts', { brandId: aliceBrand.id, title: 'Bad', platform: 'myspace' })).status, 400);
  assert.equal((await call(alice, 'POST', '/api/posts', { title: '' })).status, 400);
});

test('tenant isolation: bob cannot see or touch alice data', async () => {
  assert.equal((await call(bob, 'GET', '/api/brands')).data.brands.length, 0);
  assert.equal((await call(bob, 'GET', '/api/posts')).data.posts.length, 0);
  assert.equal((await call(bob, 'GET', '/api/brands/' + aliceBrand.id)).status, 404);
  assert.equal((await call(bob, 'PUT', '/api/brands/' + aliceBrand.id, { name: 'Hacked' })).status, 404);
  assert.equal((await call(bob, 'DELETE', '/api/brands/' + aliceBrand.id)).status, 404);
  assert.equal((await call(bob, 'GET', '/api/posts/' + alicePost.id)).status, 404);
  assert.equal((await call(bob, 'PUT', '/api/posts/' + alicePost.id, { title: 'Hacked' })).status, 404);
  assert.equal((await call(bob, 'DELETE', '/api/posts/' + alicePost.id)).status, 404);
  // bob cannot attach a post to alice's brand
  assert.equal((await call(bob, 'POST', '/api/posts', { brandId: aliceBrand.id, title: 'Sneaky' })).status, 404);
  // alice data untouched
  const check = await call(alice, 'GET', '/api/brands/' + aliceBrand.id);
  assert.equal(check.data.brand.name, 'Alice Shop MA');
});

test('dashboard buckets: today / thisWeek / overdue / upcoming', async () => {
  const j = jar();
  await call(j, 'POST', '/api/auth/signup', { name: 'Dash', email: 'dash@test.local', password: 'secret123' });
  const b = (await call(j, 'POST', '/api/brands', { name: 'Dash Brand' })).data.brand;
  await call(j, 'POST', '/api/posts', { brandId: b.id, title: 'Today post', scheduledAt: at(0, 10), status: 'ready' });
  await call(j, 'POST', '/api/posts', { brandId: b.id, title: 'Overdue post', scheduledAt: at(-3, 10), status: 'draft' });
  await call(j, 'POST', '/api/posts', { brandId: b.id, title: 'Old published', scheduledAt: at(-3, 11), status: 'published' });
  await call(j, 'POST', '/api/posts', { brandId: b.id, title: 'Future post', scheduledAt: at(5, 10), status: 'idea' });
  const d = (await call(j, 'GET', '/api/dashboard')).data;
  assert.deepEqual(d.today.map((p) => p.title), ['Today post']);
  assert.deepEqual(d.overdue.map((p) => p.title), ['Overdue post']); // published is not overdue
  assert.ok(d.thisWeek.some((p) => p.title === 'Today post'), 'today is inside this week');
  assert.ok(d.upcoming.some((p) => p.title === 'Future post'));
});

test('calendar returns only current-month posts of own workspace', async () => {
  const now = new Date();
  const j = jar();
  await call(j, 'POST', '/api/auth/login', { email: 'dash@test.local', password: 'secret123' });
  const r = await call(j, 'GET', `/api/calendar?year=${now.getFullYear()}&month=${now.getMonth() + 1}`);
  assert.equal(r.status, 200);
  assert.ok(r.data.posts.some((p) => p.title === 'Today post'));
});

test('delete post and brand (brand delete removes its posts)', async () => {
  const p2 = (await call(alice, 'POST', '/api/posts', { brandId: aliceBrand.id, title: 'To delete', scheduledAt: at(1) })).data.post;
  assert.equal((await call(alice, 'DELETE', '/api/posts/' + p2.id)).status, 200);
  assert.equal((await call(alice, 'GET', '/api/posts/' + p2.id)).status, 404);
  assert.equal((await call(alice, 'DELETE', '/api/brands/' + aliceBrand.id)).status, 200);
  assert.equal((await call(alice, 'GET', '/api/posts/' + alicePost.id)).status, 404);
});

test('logout invalidates session', async () => {
  const j = jar();
  await call(j, 'POST', '/api/auth/login', { email: 'demo@smm.local', password: 'demo1234' });
  assert.equal((await call(j, 'GET', '/api/me')).status, 200);
  await call(j, 'POST', '/api/auth/logout');
  // reuse old cookie value explicitly (jar was overwritten by clear-cookie)
  const j2 = jar();
  await call(j2, 'POST', '/api/auth/login', { email: 'demo@smm.local', password: 'demo1234' });
  const oldCookie = j2.cookie;
  await call(j2, 'POST', '/api/auth/logout');
  const r = await fetch(base + '/api/me', { headers: { Cookie: oldCookie } });
  assert.equal(r.status, 401);
});

test('passwords are stored hashed, never plain', async () => {
  const raw = fs.readFileSync(dbPath, 'utf8');
  assert.ok(!raw.includes('demo1234') && !raw.includes('secret123'));
});
