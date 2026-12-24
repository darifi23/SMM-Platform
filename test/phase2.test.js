'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../server.js');

let base, server, dbPath, appDb;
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

let alice, bob, brandA, brandB, postToday, postOverdue;

before(async () => {
  dbPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'smm-p2-')), 'db.json');
  ({ server, db: appDb } = createApp({ dbPath, seed: true }));
  await new Promise((r) => server.listen(0, r));
  base = 'http://127.0.0.1:' + server.address().port;
  alice = jar(); bob = jar();
  await call(alice, 'POST', '/api/auth/signup', { name: 'Alice', email: 'alice2@test.local', password: 'secret123' });
  // Phase 3 plans: Alice tests Pro features (2 brands, own templates, approval links).
  appDb.workspaces.find((w) => appDb.users.find((u) => u.id === w.ownerId && u.email === 'alice2@test.local')).plan = 'pro';
  await call(bob, 'POST', '/api/auth/signup', { name: 'Bob', email: 'bob2@test.local', password: 'secret123' });
  brandA = (await call(alice, 'POST', '/api/brands', { name: 'Brand A', platforms: ['instagram'] })).data.brand;
  brandB = (await call(alice, 'POST', '/api/brands', { name: 'Brand B', platforms: ['tiktok'] })).data.brand;
  postToday = (await call(alice, 'POST', '/api/posts', { brandId: brandA.id, title: 'Ready today', caption: 'cap', scheduledAt: at(0, 19), status: 'ready' })).data.post;
  postOverdue = (await call(alice, 'POST', '/api/posts', { brandId: brandA.id, title: 'Ready overdue', scheduledAt: at(-2, 10), status: 'ready' })).data.post;
  await call(alice, 'POST', '/api/posts', { brandId: brandB.id, title: 'Brand B secret post', scheduledAt: at(1, 10), status: 'draft' });
  await call(alice, 'POST', '/api/posts', { brandId: brandA.id, title: 'Draft today not reminder', scheduledAt: at(0, 9), status: 'draft' });
  await call(alice, 'POST', '/api/posts', { brandId: brandA.id, title: 'Ready future', scheduledAt: at(3, 10), status: 'ready' });
});
after(() => server.close());

test('health reports phase 3 honestly (supersedes phase 2)', async () => {
  const r = await call(null, 'GET', '/api/health');
  assert.equal(r.data.phase, 3);
  assert.equal(r.data.autoPublish, 'not connected');
  assert.equal(r.data.reminders, 'in-app only');
  assert.equal(r.data.analytics, 'manual entry');
});

test('built-in template library: 5 niches x darija/fr/en with hashtags', async () => {
  const r = await call(alice, 'GET', '/api/templates');
  assert.equal(r.status, 200);
  const builtin = r.data.templates.filter((x) => x.builtin);
  assert.equal(builtin.length, 15);
  for (const niche of ['cod', 'fashion', 'travel', 'food', 'general']) {
    for (const language of ['darija', 'fr', 'en']) {
      const tpl = builtin.find((x) => x.niche === niche && x.language === language);
      assert.ok(tpl, `${niche}/${language} exists`);
      assert.ok(tpl.text.length > 10 && tpl.hashtags.length >= 2);
    }
  }
  const filtered = await call(alice, 'GET', '/api/templates?niche=cod&language=darija');
  assert.ok(filtered.data.templates.every((x) => x.niche === 'cod' && x.language === 'darija'));
  assert.equal((await call(jar(), 'GET', '/api/templates')).status, 401);
});

test('own templates CRUD + validation + isolation, built-ins immutable', async () => {
  const created = await call(alice, 'POST', '/api/templates', { title: 'My promo', niche: 'fashion', language: 'darija', text: 'Promo dyali!', hashtags: 'promo maroc #style' });
  assert.equal(created.status, 201);
  assert.deepEqual(created.data.template.hashtags, ['#promo', '#maroc', '#style']);
  const id = created.data.template.id;
  const updated = await call(alice, 'PUT', '/api/templates/' + id, { text: 'Promo jdida!' });
  assert.equal(updated.data.template.text, 'Promo jdida!');
  assert.equal((await call(alice, 'POST', '/api/templates', { title: '', text: 'x' })).status, 400);
  assert.equal((await call(alice, 'POST', '/api/templates', { title: 'x', text: 'y', niche: 'cars' })).status, 400);
  assert.equal((await call(alice, 'POST', '/api/templates', { title: 'x', text: 'y', language: 'es' })).status, 400);
  // bob sees built-ins but not alice's own, cannot touch it
  const bobList = await call(bob, 'GET', '/api/templates');
  assert.ok(!bobList.data.templates.some((x) => x.id === id));
  assert.equal((await call(bob, 'PUT', '/api/templates/' + id, { text: 'hacked' })).status, 404);
  assert.equal((await call(bob, 'DELETE', '/api/templates/' + id)).status, 404);
  // built-in cannot be edited/deleted
  assert.equal((await call(alice, 'PUT', '/api/templates/builtin-cod-darija', { text: 'hacked' })).status, 404);
  assert.equal((await call(alice, 'DELETE', '/api/templates/builtin-cod-darija')).status, 404);
  assert.equal((await call(alice, 'DELETE', '/api/templates/' + id)).status, 200);
});

test('reminders: ready today + overdue only, honest channels, isolation', async () => {
  const r = await call(alice, 'GET', '/api/reminders');
  assert.equal(r.status, 200);
  assert.equal(r.data.channel, 'in-app only');
  assert.equal(r.data.email, 'not connected');
  assert.equal(r.data.whatsapp, 'not connected');
  assert.deepEqual(r.data.postNow.map((p) => p.title), ['Ready today']);
  assert.deepEqual(r.data.overdueReady.map((p) => p.title), ['Ready overdue']);
  assert.equal(r.data.counts.total, 2);
  const bobR = await call(bob, 'GET', '/api/reminders');
  assert.equal(bobR.data.counts.total, 0);
  assert.equal((await call(jar(), 'GET', '/api/reminders')).status, 401);
});

test('snooze hides reminder, mark-published clears it', async () => {
  const snoozed = await call(alice, 'POST', `/api/posts/${postOverdue.id}/snooze`, { hours: 24 });
  assert.equal(snoozed.status, 200);
  assert.ok(new Date(snoozed.data.post.reminderSnoozedUntil) > new Date());
  let r = await call(alice, 'GET', '/api/reminders');
  assert.deepEqual(r.data.overdueReady, []);
  assert.equal((await call(bob, 'POST', `/api/posts/${postToday.id}/snooze`, {})).status, 404);
  const pub = await call(alice, 'POST', `/api/posts/${postToday.id}/mark-published`, { publishedUrl: 'https://example.com/p/9' });
  assert.equal(pub.data.post.status, 'published');
  assert.equal(pub.data.post.publishedUrl, 'https://example.com/p/9');
  r = await call(alice, 'GET', '/api/reminders');
  assert.equal(r.data.counts.total, 0);
  assert.equal((await call(bob, 'POST', `/api/posts/${postOverdue.id}/mark-published`, {})).status, 404);
});

test('duplicate post to another date/platform, approval reset, isolation', async () => {
  const src = (await call(alice, 'POST', '/api/posts', { brandId: brandA.id, title: 'Dup source', caption: 'hello', platform: 'instagram', scheduledAt: at(2, 18), status: 'ready' })).data.post;
  const dup = await call(alice, 'POST', `/api/posts/${src.id}/duplicate`, { scheduledAt: at(5, 20), platform: 'tiktok' });
  assert.equal(dup.status, 201);
  assert.notEqual(dup.data.post.id, src.id);
  assert.equal(dup.data.post.title, 'Dup source');
  assert.equal(dup.data.post.platform, 'tiktok');
  assert.equal(dup.data.post.scheduledAt, at(5, 20));
  assert.equal(dup.data.post.approval.status, 'pending');
  assert.equal(dup.data.post.publishedUrl, '');
  // defaults: +1 day, same platform
  const dup2 = await call(alice, 'POST', `/api/posts/${src.id}/duplicate`, {});
  assert.equal(dup2.data.post.platform, 'instagram');
  assert.equal(new Date(dup2.data.post.scheduledAt).getDate(), new Date(at(3, 18)).getDate());
  assert.equal((await call(alice, 'POST', `/api/posts/${src.id}/duplicate`, { platform: 'myspace' })).status, 400);
  assert.equal((await call(bob, 'POST', `/api/posts/${src.id}/duplicate`, {})).status, 404);
});

test('week planner: bulk add per day + week view + copy week', async () => {
  const monday = new Date(); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7)); monday.setHours(0, 0, 0, 0);
  const bulk = await call(alice, 'POST', '/api/week/bulk', {
    brandId: brandB.id, platform: 'tiktok', status: 'draft', time: '18:30', weekStart: monday.toISOString(),
    items: [
      { dayOffset: 0, title: 'Week Mon' }, { dayOffset: 2, title: 'Week Wed', caption: 'wed cap' },
      { dayOffset: 4, title: '' }, { dayOffset: 6, title: 'Week Sun' },
    ],
  });
  assert.equal(bulk.status, 201);
  assert.equal(bulk.data.count, 3); // empty title skipped
  assert.ok(bulk.data.created.every((p) => p.brandId === brandB.id && p.platform === 'tiktok'));
  const week = await call(alice, 'GET', '/api/week?date=' + monday.toISOString());
  assert.equal(week.data.days.length, 7);
  assert.ok(week.data.posts.some((p) => p.title === 'Week Wed'));
  assert.ok(week.data.days[2].posts.some((p) => p.title === 'Week Wed'));
  // copy this week to next week (brand B only)
  const copy = await call(alice, 'POST', '/api/week/copy', { brandId: brandB.id, fromWeekStart: monday.toISOString() });
  assert.equal(copy.status, 201);
  assert.ok(copy.data.count >= 3);
  assert.ok(copy.data.created.every((p) => new Date(p.scheduledAt) >= new Date(copy.data.toWeekStart)));
  assert.equal((await call(alice, 'POST', '/api/week/copy', { fromWeekStart: monday.toISOString(), toWeekStart: monday.toISOString() })).status, 400);
  // isolation: bob cannot bulk into alice brand, sees empty week of alice titles
  assert.equal((await call(bob, 'POST', '/api/week/bulk', { brandId: brandB.id, items: [{ title: 'Sneaky' }] })).status, 404);
  const bobWeek = await call(bob, 'GET', '/api/week?date=' + monday.toISOString());
  assert.ok(!bobWeek.data.posts.some((p) => p.title.startsWith('Week ')));
  assert.equal((await call(alice, 'POST', '/api/week/bulk', { brandId: brandB.id, items: [{ title: '' }] })).status, 400);
});

test('approval link: create, public view isolated to one brand, approve + request changes', async () => {
  const created = await call(alice, 'POST', `/api/brands/${brandA.id}/approval-link`);
  assert.equal(created.status, 201);
  assert.ok(created.data.token.length >= 32);
  assert.equal(created.data.url, '/approve/' + created.data.token);
  const token = created.data.token;
  // token itself is never stored plain
  assert.ok(!fs.readFileSync(dbPath, 'utf8').includes(token));
  // public, no login
  const view = await call(null, 'GET', '/api/approve/' + token);
  assert.equal(view.status, 200);
  assert.equal(view.data.brand.name, 'Brand A');
  assert.ok(view.data.posts.length >= 1);
  assert.ok(!view.data.posts.some((p) => p.title === 'Brand B secret post'), 'other brand not exposed');
  assert.ok(!JSON.stringify(view.data).includes('workspaceId'), 'no workspace leak');
  assert.ok(view.data.posts.every((p) => p.status !== 'published'));
  const target = view.data.posts.find((p) => p.title === 'Ready overdue');
  const approved = await call(null, 'POST', `/api/approve/${token}/posts/${target.id}`, { action: 'approve', clientName: 'Client Sara' });
  assert.equal(approved.status, 200);
  assert.equal(approved.data.approval.status, 'approved');
  // owner sees approval status
  const ownerPost = await call(alice, 'GET', '/api/posts/' + target.id);
  assert.equal(ownerPost.data.post.approval.status, 'approved');
  assert.equal(ownerPost.data.post.approval.clientName, 'Client Sara');
  // request changes needs a comment
  const future = view.data.posts.find((p) => p.title === 'Ready future');
  assert.equal((await call(null, 'POST', `/api/approve/${token}/posts/${future.id}`, { action: 'request_changes' })).status, 400);
  const changes = await call(null, 'POST', `/api/approve/${token}/posts/${future.id}`, { action: 'request_changes', comment: 'Change the photo please' });
  assert.equal(changes.data.approval.status, 'changes_requested');
  assert.equal(changes.data.approval.comment, 'Change the photo please');
  assert.equal((await call(null, 'POST', `/api/approve/${token}/posts/${future.id}`, { action: 'delete' })).status, 400);
  alice._approvalToken = token;
});

test('approval link isolation: other brand post, bad token, other tenant owner', async () => {
  const token = alice._approvalToken;
  const brandBPost = (await call(alice, 'GET', '/api/posts?brandId=' + brandB.id)).data.posts[0];
  assert.equal((await call(null, 'POST', `/api/approve/${token}/posts/${brandBPost.id}`, { action: 'approve' })).status, 404);
  assert.equal((await call(null, 'GET', '/api/approve/not-a-real-token-1234567890')).status, 404);
  assert.equal((await call(bob, 'POST', `/api/brands/${brandA.id}/approval-link`)).status, 404);
  assert.equal((await call(bob, 'DELETE', `/api/brands/${brandA.id}/approval-link`)).status, 404);
  assert.equal((await call(bob, 'GET', `/api/brands/${brandA.id}/approval-link`)).status, 404);
  const status = await call(alice, 'GET', `/api/brands/${brandA.id}/approval-link`);
  assert.equal(status.data.approvalLink.active, true);
  assert.ok(!JSON.stringify(status.data).includes(token), 'status never returns token');
});

test('approval link regenerate kills old token, revoke kills link', async () => {
  const oldToken = alice._approvalToken;
  const regen = await call(alice, 'POST', `/api/brands/${brandA.id}/approval-link`);
  assert.equal(regen.status, 201);
  assert.notEqual(regen.data.token, oldToken);
  assert.equal((await call(null, 'GET', '/api/approve/' + oldToken)).status, 404);
  assert.equal((await call(null, 'GET', '/api/approve/' + regen.data.token)).status, 200);
  assert.equal((await call(alice, 'DELETE', `/api/brands/${brandA.id}/approval-link`)).status, 200);
  assert.equal((await call(null, 'GET', '/api/approve/' + regen.data.token)).status, 404);
  const status = await call(alice, 'GET', `/api/brands/${brandA.id}/approval-link`);
  assert.equal(status.data.approvalLink.active, false);
  const brands = await call(alice, 'GET', '/api/brands');
  assert.equal(brands.data.brands.find((b) => b.id === brandA.id).approvalLink.active, false);
});
