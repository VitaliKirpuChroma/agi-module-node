'use strict';
// Config: turns the environment the AGI gives the module into one plain value
// (AGI_SETTING_CITY becomes settings.city). The only place that reads
// process.env; never hard-code the module's id, the AGI gives it.

const fs = require('node:fs');
const path = require('node:path');

const SETTING_PREFIX = 'AGI_SETTING_';

function readManifest(dir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, 'module.json'), 'utf8'));
  } catch {
    return {};
  }
}

function loadConfig(env, moduleDir) {
  const dir = env.AGI_MODULE_DIR || moduleDir;
  const manifest = readManifest(dir);

  const settings = {};
  for (const [name, value] of Object.entries(env)) {
    if (name.startsWith(SETTING_PREFIX)) settings[name.slice(SETTING_PREFIX.length).toLowerCase()] = value;
  }

  return {
    id: env.AGI_MODULE_ID || manifest.id || 'module',
    version: manifest.version || '0.0.0',
    port: parseInt(env.AGI_MODULE_PORT || '47400', 10),
    key: env.AGI_MODULE_KEY || '',
    dataDir: env.AGI_MODULE_DATA || path.join(dir, 'data'),
    moduleDir: dir,
    agiUrl: env.AGI_URL || '',
    settings,
  };
}

module.exports = { loadConfig };
