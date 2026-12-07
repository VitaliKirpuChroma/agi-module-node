'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

const { createHttpServer } = require('../src/http');
const { KeyAuthenticator } = require('../src/auth');
const { McpServer } = require('../src/mcp');
const { ToolRegistry } = require('../src/registry');

test('HTTP: health without a key, /mcp only with it', async (t) => {
  const mcp = new McpServer({ name: 'test-mod', version: '1.0.0' }, new ToolRegistry());
  const server = createHttpServer({
    info: { id: 'test-mod', version: '1.0.0' }, mcp, auth: new KeyAuthenticator('k'), log: () => {},
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (headers, body) => fetch(`${base}/mcp`, { method: 'POST', headers, body });
  const ping = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' });

  const health = await fetch(`${base}/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true, module: 'test-mod', version: '1.0.0' });

  assert.equal((await post({}, ping)).status, 401);
  assert.equal((await post({ Authorization: 'Bearer wrong' }, ping)).status, 401);

  const ok = await post({ Authorization: 'Bearer k', 'Content-Type': 'application/json' }, ping);
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { jsonrpc: '2.0', id: 1, result: {} });

  const note = await post({ Authorization: 'Bearer k' }, JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }));
  assert.equal(note.status, 202);

  const bad = await post({ Authorization: 'Bearer k' }, '{not json');
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).error.code, -32700);

  assert.equal((await fetch(`${base}/nowhere`)).status, 404);
});
