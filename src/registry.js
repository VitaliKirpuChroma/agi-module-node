'use strict';
// The tool registry: the tools this module offers, by name. Every tool has
// name, description, inputSchema, readOnly and run(args); see README.md.

class ToolRegistry {
  constructor() {
    this.tools = new Map();
  }

  add(tool) {
    if (this.tools.has(tool.name)) throw new Error(`two tools named ${tool.name}`);
    this.tools.set(tool.name, tool);
    return this;
  }

  get(name) {
    return this.tools.get(name);
  }

  definitions() {
    return [...this.tools.values()].map((t) => ({
      name: t.name,
      description: t.description,
      inputSchema: t.inputSchema,
      annotations: { readOnlyHint: t.readOnly },
    }));
  }
}

module.exports = { ToolRegistry };
