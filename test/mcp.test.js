'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

const { McpServer } = require('../src/mcp');
const { ToolRegistry } = require('../src/registry');

const echo = {
  name: 'echo', description: 'Says it back.', readOnly: true,
  inputSchema: { type: 'object', properties: { text: { type: 'string' } } },
  run: async (args) => args.text,
};
const broken = {
  name: 'broken', description: 'Always fails.', readOnly: false,
  inputSchema: { type: 'object', properties: {} },
  run: () => { throw new Error('the bulb is offline'); },
};
const server = () => new McpServer({ name: 'test-mod', version: '1.2.3' }, new ToolRegistry().add(echo).add(broken));
const call = (id, name, args) => ({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: args } });

test('initialize says who it is', async () => {
  const a = await server().handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } });
  assert.deepEqual(a, {
    jsonrpc: '2.0', id: 1,
    result: { protocolVersion: '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'test-mod', version: '1.2.3' } },
  });
});

test('ping answers empty', async () => {
  assert.deepEqual(await server().handle({ jsonrpc: '2.0', id: 'p', method: 'ping' }), { jsonrpc: '2.0', id: 'p', result: {} });
});

test('tools/list lists every tool with its mark', async () => {
  const a = await server().handle({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.deepEqual(a.result.tools.map((t) => [t.name, t.annotations.readOnlyHint]), [['echo', true], ['broken', false]]);
  assert.equal(a.result.tools[0].inputSchema.type, 'object');
});

test('tools/call runs the tool', async () => {
  const a = await server().handle(call(3, 'echo', { text: 'hi' }));
  assert.deepEqual(a, { jsonrpc: '2.0', id: 3, result: { content: [{ type: 'text', text: 'hi' }] } });
});

test('a failing tool answers isError', async () => {
  const a = await server().handle(call(4, 'broken', {}));
  assert.deepEqual(a.result, { content: [{ type: 'text', text: 'the bulb is offline' }], isError: true });
});

test('an unknown tool is -32602', async () => {
  const a = await server().handle(call(5, 'nope', {}));
  assert.equal(a.error.code, -32602);
});

test('an unknown method is -32601', async () => {
  const a = await server().handle({ jsonrpc: '2.0', id: 6, method: 'resources/list' });
  assert.equal(a.error.code, -32601);
});

test('a notification gets no answer', async () => {
  assert.equal(await server().handlePayload({ jsonrpc: '2.0', method: 'notifications/initialized' }), null);
});

test('a batch answers each request, not the notifications', async () => {
  const a = await server().handlePayload([
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 1, method: 'ping' },
    call(2, 'echo', { text: 'yo' }),
  ]);
  assert.deepEqual(a.map((x) => x.id), [1, 2]);
  assert.equal(a[1].result.content[0].text, 'yo');
  assert.equal(await server().handlePayload([{ jsonrpc: '2.0', method: 'notifications/initialized' }]), null);
});

test('not a request is -32600', async () => {
  assert.equal((await server().handle('hello')).error.code, -32600);
});
