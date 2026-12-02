const { Client } = require('pg');
const { test } = require('@jest/globals');
const assert = require('node:assert/strict');

const run = process.env.DATABASE_URL || process.env.CI === 'true' ? test : test.skip;
run('PostgreSQL is reachable and returns a result', async () => {
  assert(process.env.DATABASE_URL, 'DATABASE_URL is required in CI');
  const client = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 3000 });
  try {
    await client.connect();
    const result = await client.query('SELECT 1 AS ready');
    assert.equal(result.rows[0].ready, 1);
  } finally {
    await client.end();
  }
});
