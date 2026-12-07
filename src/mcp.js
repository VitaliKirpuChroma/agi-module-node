'use strict';
// MCP dispatch: answers JSON-RPC 2.0 messages from the AGI. Knows nothing of
// HTTP or of any one tool: it asks the registry it is given.

const PROTOCOL_VERSION = '2025-06-18';

const answer = (id, result) => ({ jsonrpc: '2.0', id, result });
const failure = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

class McpServer {
  constructor(info, tools) {
    this.info = info;
    this.tools = tools;
  }

  async handlePayload(payload) {
    if (!Array.isArray(payload)) return this.handle(payload);
    const answers = (await Promise.all(payload.map((m) => this.handle(m)))).filter((a) => a !== null);
    return answers.length ? answers : null;
  }

  async handle(msg) {
    if (!msg || typeof msg !== 'object' || Array.isArray(msg)) {
      return failure(null, -32600, 'not a JSON-RPC request');
    }
    const { method, id } = msg;
    const params = msg.params || {};
    if (id === undefined || id === null) return null;

    switch (method) {
      case 'initialize':
        return answer(id, {
          protocolVersion: params.protocolVersion || PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: { name: this.info.name, version: this.info.version },
        });
      case 'ping':
        return answer(id, {});
      case 'tools/list':
        return answer(id, { tools: this.tools.definitions() });
      case 'tools/call':
        return this.call(id, params);
      default:
        return failure(id, -32601, `no method ${method}`);
    }
  }

  async call(id, params) {
    const tool = typeof params.name === 'string' ? this.tools.get(params.name) : undefined;
    if (!tool) return failure(id, -32602, `no tool ${params.name}`);
    try {
      const text = await tool.run(params.arguments || {});
      return answer(id, { content: [{ type: 'text', text: String(text) }] });
    } catch (e) {
      return answer(id, { content: [{ type: 'text', text: String((e && e.message) || e) }], isError: true });
    }
  }
}

module.exports = { McpServer };
