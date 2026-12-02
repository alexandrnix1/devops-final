const { beforeAll: before, afterAll: after, test } = require('@jest/globals');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createApp } = require('../app');

let server;
let base;
const logged = [];
before(async () => {
  server = createApp({ log: line => logged.push(line) }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
});

test('GET / returns the requested greeting and records its timestamp', async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'DevOps Final Project');
  assert.match(logged.at(-1), /^\d{4}-\d{2}-\d{2}T\S+ GET \/$/);
});
test('GET /health returns JSON', async () => {
  const response = await fetch(base + '/health');
  assert.equal(response.status, 200);
  assert.deepEqual(JSON.parse(await response.text()), { status: 'ok' });
});

test('GET /metrics exports process and HTTP metrics', async () => {
  await (await fetch(base + '/health')).text();
  const response = await fetch(base + '/metrics');
  assert.equal(response.status, 200);
  const text = await response.text();
  assert.match(text, /process_cpu_user_seconds_total/);
  assert.match(text, /http_requests_total\{method="GET",route="\/health",status="200"\} [1-9]\d*/);
});
