/*
 * The composition root of this SINNON.NET AGI module: builds the real things
 * from the config and wires them together. Add your tool to the list below.
 * See README.md for the layout and the contract.
 */
'use strict';

const { loadConfig } = require('./src/config');
const { KeyAuthenticator } = require('./src/auth');
const { SystemClock } = require('./src/clock');
const { FileNoteStore } = require('./src/notestore');
const { ToolRegistry } = require('./src/registry');
const { McpServer } = require('./src/mcp');
const { createHttpServer } = require('./src/http');
const { GetTimeTool } = require('./src/tools/get-time');
const { SaveNoteTool } = require('./src/tools/save-note');
const { ListNotesTool } = require('./src/tools/list-notes');

const config = loadConfig(process.env, __dirname);
const clock = new SystemClock();
const notes = new FileNoteStore(config.dataDir);

const tools = new ToolRegistry()
  .add(new GetTimeTool(clock))
  .add(new SaveNoteTool(notes, clock))
  .add(new ListNotesTool(notes));

const mcp = new McpServer({ name: config.id, version: config.version }, tools);
const server = createHttpServer({
  info: { id: config.id, version: config.version },
  mcp,
  auth: new KeyAuthenticator(config.key),
});

server.listen(config.port, '127.0.0.1', () => {
  console.log(`${config.id} ${config.version} listening on 127.0.0.1:${config.port}`);
});
