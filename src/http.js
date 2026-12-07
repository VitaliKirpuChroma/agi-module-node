'use strict';
// HTTP transport: GET /health and POST /mcp on node:http. Checks the key with
// the authenticator it is given, and hands the JSON to the MCP handler.

const http = require('node:http');

function send(res, code, body) {
  if (body === undefined) {
    res.writeHead(code, { 'Content-Length': 0 });
    return res.end();
  }
  const data = Buffer.from(JSON.stringify(body));
  res.writeHead(code, { 'Content-Type': 'application/json', 'Content-Length': data.length });
  res.end(data);
}

function createHttpServer({ info, mcp, auth, log = console.log }) {
  async function route(req, res, body) {
    const url = req.url.split('?')[0];
    if (url === '/health' && req.method === 'GET') {
      return send(res, 200, { ok: true, module: info.id, version: info.version });
    }
    if (url !== '/mcp' || req.method !== 'POST') return send(res, 404, { error: 'not found' });
    if (!auth.allows(req.headers.authorization)) {
      return send(res, 401, { error: "send the module's key: Authorization: Bearer <AGI_MODULE_KEY>" });
    }
    let payload;
    try {
      payload = JSON.parse(body.trim() || '{}');
    } catch {
      return send(res, 400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'not JSON' } });
    }
    const reply = await mcp.handlePayload(payload);
    return reply !== null ? send(res, 200, reply) : send(res, 202);
  }

  return http.createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', async () => {
      try {
        await route(req, res, Buffer.concat(chunks).toString('utf8'));
      } catch (e) {
        if (!res.headersSent) send(res, 500, { error: String((e && e.message) || e) });
      }
      log(`${req.method} ${req.url} ${res.statusCode}`);
    });
  });
}

module.exports = { createHttpServer };
