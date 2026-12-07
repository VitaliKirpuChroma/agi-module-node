'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const { loadConfig } = require('../src/config');

const root = path.join(__dirname, '..');

test('config comes from the environment', () => {
  const c = loadConfig({
    AGI_MODULE_ID: 'weather', AGI_MODULE_PORT: '47411', AGI_MODULE_KEY: 'k',
    AGI_MODULE_DATA: '/data/weather', AGI_URL: 'http://127.0.0.1:1', AGI_SETTING_CITY: 'Helsinki',
  }, root);
  assert.equal(c.id, 'weather');
  assert.equal(c.port, 47411);
  assert.equal(c.key, 'k');
  assert.equal(c.dataDir, '/data/weather');
  assert.equal(c.agiUrl, 'http://127.0.0.1:1');
  assert.deepEqual(c.settings, { city: 'Helsinki' });
});

test('run alone, it falls back to module.json and ./data', () => {
  const c = loadConfig({}, root);
  const manifest = require('../module.json');
  assert.equal(c.id, manifest.id);
  assert.equal(c.version, manifest.version);
  assert.equal(c.port, 47400);
  assert.equal(c.key, '');
  assert.equal(c.dataDir, path.join(root, 'data'));
});
