'use strict';
/*
 * Postgres persistence adapter (Phase 3).
 * Real tables per entity; each row keeps indexed id/workspace_id columns
 * plus the full record as JSONB (the app's record shape is the schema).
 * Used only when DATABASE_URL is set; otherwise the JSON store is used.
 * Live Neon is NOT verified until Waha adds DATABASE_URL himself
 * (see docs/NEON-SETUP.md). Adapter is mock-tested in test/phase3.test.js.
 */
const TABLES = {
  users: 'users',
  sessions: 'sessions',
  workspaces: 'workspaces',
  brands: 'brands',
  posts: 'posts',
  templates: 'templates',
  approvalLinks: 'approval_links',
  metrics: 'metrics',
  postStats: 'post_stats',
  planOrders: 'plan_orders',
  planLedger: 'plan_ledger',
  resetTokens: 'reset_tokens',
  outbox: 'outbox',
};
const rowId = (collection, row) => row.id || row.tokenHash;

function schemaSql() {
  return Object.values(TABLES).map((table) => `
CREATE TABLE IF NOT EXISTS ${table} (
  id TEXT PRIMARY KEY,
  workspace_id TEXT,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ${table}_workspace_idx ON ${table} (workspace_id);`).join('\n');
}

async function ensureSchema(pool) {
  await pool.query(schemaSql());
}

async function loadAll(pool) {
  const db = {};
  for (const [collection, table] of Object.entries(TABLES)) {
    const r = await pool.query(`SELECT data FROM ${table} ORDER BY updated_at ASC`);
    db[collection] = (r.rows || []).map((row) => (typeof row.data === 'string' ? JSON.parse(row.data) : row.data));
  }
  return db;
}

// Whole-store transactional replace. Correct and simple at this scale
// (small workspaces); revisit with per-row writes before large tenants.
async function saveAll(pool, db) {
  const client = pool.connect ? await pool.connect() : pool;
  try {
    await client.query('BEGIN');
    for (const [collection, table] of Object.entries(TABLES)) {
      await client.query(`DELETE FROM ${table}`);
      for (const row of db[collection] || []) {
        await client.query(
          `INSERT INTO ${table} (id, workspace_id, data, updated_at) VALUES ($1, $2, $3::jsonb, now())`,
          [rowId(collection, row), row.workspaceId || null, JSON.stringify(row)],
        );
      }
    }
    await client.query('COMMIT');
  } catch (e) {
    try { await client.query('ROLLBACK'); } catch { /* ignore */ }
    throw e;
  } finally {
    if (client !== pool && client.release) client.release();
  }
}

function createPool(databaseUrl) {
  // Lazy require: `pg` is only needed when DATABASE_URL is configured.
  const { Pool } = require('pg');
  return new Pool({
    connectionString: databaseUrl,
    ssl: /localhost|127\.0\.0\.1/.test(databaseUrl) ? false : { rejectUnauthorized: false },
    max: 3,
  });
}

module.exports = { TABLES, schemaSql, ensureSchema, loadAll, saveAll, createPool, rowId };
