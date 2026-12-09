<p align="center">
  <a href="https://www.sinnon.net"><img src=".github/logo.svg" width="84" height="84" alt="SINNON.NET AGI"></a>
</p>

<h1 align="center">My module</h1>

<p align="center"><b>Give your AGI new abilities in Node.js: no npm packages needed. Write a tool, and the agent can use it.</b></p>

<p align="center">
  <a href="../../actions/workflows/ci.yml"><img src="../../actions/workflows/ci.yml/badge.svg" alt="Tests"></a>
  <img src="https://img.shields.io/badge/node-18%2B-339933?logo=nodedotjs&logoColor=white" alt="Node.js">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
  <a href="https://www.sinnon.net"><img src="https://img.shields.io/badge/for-SINNON.NET%20AGI-1f5fbf?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNiAyNiI+PGRlZnM+PHJhZGlhbEdyYWRpZW50IGlkPSJjb3JlIiBjeD0iNTAlIiBjeT0iNTAlIiByPSI1MCUiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIvPjxzdG9wIG9mZnNldD0iLjM1IiBzdG9wLWNvbG9yPSIjOWZkMGZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjNGQ5ZmZmIiBzdG9wLW9wYWNpdHk9IjAiLz48L3JhZGlhbEdyYWRpZW50PjwvZGVmcz48cGF0aCBmaWxsPSIjZTlmMWZmIiBzdHJva2U9IiMwMDAwMDAzZCIgc3Ryb2tlLXdpZHRoPSIuMzUiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGQ9Ik0xMyAuMyAyNCA2LjY1IDEzIDEzIDIgNi42NVoiLz48cGF0aCBmaWxsPSIjMGExNDI2IiBkPSJNMiAxOS4zNSAxMyAyNS43IDEzIDEzIDIgNi42NVoiLz48cGF0aCBmaWxsPSIjMWY1ZmJmIiBkPSJNMjQgMTkuMzUgMTMgMjUuNyAxMyAxMyAyNCA2LjY1WiIvPjxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzRkOWZmZiIgc3Ryb2tlLXdpZHRoPSIuNyIgZD0iTTQuMiA5LjZ2Ni44TTYuNiAxMXY2LjhNOC45IDEyLjR2Ni44TTE3LjEgMTIuNHY2LjhNMTkuNCAxMXY2LjhNMjEuOCA5LjZ2Ni44IiBvcGFjaXR5PSIuNTUiLz48Y2lyY2xlIGN4PSIxMyIgY3k9IjEzIiByPSI1IiBmaWxsPSJ1cmwoI2NvcmUpIi8+PGNpcmNsZSBjeD0iMTMiIGN5PSIxMyIgcj0iMS42IiBmaWxsPSIjZmZmIi8+PC9zdmc+Cg==" alt="For SINNON.NET AGI"></a>
</p>

<p align="center">
  <a href="https://www.sinnon.net"><b>sinnon.net</b></a> ·
  <a href="https://www.sinnon.net/support">Request a module or a feature</a> ·
  <a href="https://www.sinnon.net/support">Something does not work</a>
</p>

A custom module for SINNON.NET AGI, in Node.js with its standard library
only: no `npm install`. It gives the agent three tools, `get_time`,
`save_note` and `list_notes`. Change them into your own.

It is a template: small, tested, and laid out so each file has one job.
Copy it, keep the parts that talk to the AGI, and write your tools.

Needs Node.js 18 or newer.

## Quick start

In the AGI: **Modules → + → Make a new module…**, pick Node. Your AGI
makes a copy of this template with your module's name.

Or on GitHub: **Use this template** to make your own repository, clone
it, then in the AGI **Modules → + → Get a module… → A folder on this PC**,
pick the folder and tick **I am making it**, so it runs from there.

Approve it, and ask your AGI to use it: its tools reach the agent as
`my-module__<tool>`. After you change the code, press **↻ Restart** on its
page. A change to `module.json` waits for your approval again.

## Layout

```
server.js               the composition root: builds everything from config and wires it together
module.json             what the AGI reads: id, name, how to run it
src/config.js           the environment (AGI_MODULE_*) as one config value
src/auth.js             checks the key: Authorization: Bearer <AGI_MODULE_KEY>
src/mcp.js              MCP (JSON-RPC 2.0): initialize, ping, tools/list, tools/call, batches
src/http.js             the HTTP server: GET /health, POST /mcp
src/registry.js         the Tool shape, and the list of tools by name
src/clock.js            what time it is (a Clock: now, zone)
src/notestore.js        keeps notes in <AGI_MODULE_DATA>/notes.txt (a NoteStore: append, list)
src/tools/get-time.js   the get_time tool
src/tools/save-note.js  the save_note tool
src/tools/list-notes.js the list_notes tool
test/                   unit tests (node:test), with a fake clock and store in fakes.js
```

Each file gets what it needs passed in (the tools get the clock and the
store, the MCP server gets the registry, the HTTP server gets the MCP
server and the key check). Only `server.js` makes the real ones. So a test
can hand a tool a fake clock, and you can swap the file store for a
database without touching a tool.

## Add a tool

Two steps, nothing else changes:

1. Make a file in `src/tools/`, like `src/tools/weather.js`:

   ```js
   'use strict';
   class WeatherTool {
     constructor(clock) {           // ask for what it needs
       this.clock = clock;
       this.name = 'weather';
       this.description = 'The weather in a city today.';
       this.inputSchema = { type: 'object', properties: { city: { type: 'string', description: 'the city, like Helsinki' } }, required: ['city'] };
       this.readOnly = true;        // it only looks
     }

     async run(args) {              // return text; throw an Error to report a failure
       if (!args.city) throw new Error('say which city');
       return `Sunny in ${args.city}.`;
     }
   }
   module.exports = { WeatherTool };
   ```

2. Register it in `server.js`, in the tools list:

   ```js
   .add(new WeatherTool(clock))
   ```

Every tool has this shape, and the MCP server needs nothing else:

- `name`: what the agent calls it (it sees `<module id>__<name>`);
- `description`: what it does and gives back; the agent decides by this;
- `inputSchema`: a JSON schema for its arguments, `{type: 'object', ...}`;
- `readOnly`: listed to the agent as the MCP annotation `readOnlyHint`;
- `run(args)`: does the work and returns text; an Error it throws reaches
  the agent as `isError: true` with its message, so write one it can act on.

Mark it honestly: `readOnly: true` when it only looks (the agent uses it
freely), `false` when it changes something (it follows the person's
autonomy setting, so they may be asked first). `run` may be `async`
(`fetch`, files). Keep its files in `AGI_MODULE_DATA` (`config.dataDir`),
not next to the code. Its settings (`AGI_SETTING_<KEY>`) are in
`config.settings`.

To use packages from npm, add them to `package.json` and a `setup` to
`module.json`: `[["npm","ci"]]` (commit `package-lock.json`).

## Test it

```
npm test
```

Then let the AGI's own checker start it as the AGI would and try it:

```
agi module check -setup .
```

It exits 1 when something fails, so it fits in CI too.

To run it alone:

```
set AGI_MODULE_PORT=47450
set AGI_MODULE_KEY=test
node server.js
curl http://127.0.0.1:47450/health
```

## The contract, in brief

The AGI starts `run` from `module.json` in this folder with, in its
environment: `AGI_MODULE_ID`, `AGI_MODULE_PORT` (listen on 127.0.0.1),
`AGI_MODULE_KEY`, `AGI_MODULE_DATA` (a folder for its data),
`AGI_MODULE_DIR`, `AGI_URL` and `AGI_SETTING_<KEY>` for each setting.

- `GET /health`, no key: `{"ok": true, "module": "<AGI_MODULE_ID>", "version": "..."}`.
- `POST /mcp` with `Authorization: Bearer <key>` (anything else: 401):
  MCP over HTTP, JSON-RPC 2.0. `initialize`, `ping`, `tools/list`,
  `tools/call`, notifications (202, no body) and batches. A tool that
  fails answers `isError: true` with a sentence the agent can act on.

More: [SINNON.NET AGI module docs](https://github.com/VitaliKirpuChroma).

## License

MIT, see [LICENSE](LICENSE).

## Requests and help

- A module you wish your AGI had, or something this one should do:
  [request it](https://www.sinnon.net/support).
- Something does not work: [tell us](https://www.sinnon.net/support),
  with what `agi module check` says.
- SINNON.NET AGI itself: [sinnon.net](https://www.sinnon.net).
