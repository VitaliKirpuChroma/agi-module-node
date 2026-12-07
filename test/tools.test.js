'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { GetTimeTool } = require('../src/tools/get-time');
const { SaveNoteTool } = require('../src/tools/save-note');
const { ListNotesTool } = require('../src/tools/list-notes');
const { FileNoteStore } = require('../src/notestore');
const { FakeClock, MemoryNoteStore } = require('./fakes');

const clock = new FakeClock(new Date(2026, 11, 7, 9, 5));

test('get_time tells the date, time and zone', () => {
  const tool = new GetTimeTool(clock);
  assert.equal(tool.run({}), 'Monday 07 December 2026, 09:05 (Test/Zone)');
  assert.equal(tool.readOnly, true);
});

test('save_note keeps a stamped line', () => {
  const store = new MemoryNoteStore();
  const tool = new SaveNoteTool(store, clock);
  assert.equal(tool.run({ text: '  buy milk ' }), 'Saved.');
  assert.deepEqual(store.list(), ['2026-12-07 09:05 buy milk']);
  assert.equal(tool.readOnly, false);
});

test('save_note refuses empty text', () => {
  const store = new MemoryNoteStore();
  const tool = new SaveNoteTool(store, clock);
  assert.throws(() => tool.run({ text: '   ' }), /text is empty/);
  assert.throws(() => tool.run({}), /text is empty/);
  assert.deepEqual(store.list(), []);
});

test('list_notes gives the notes, or says there are none', () => {
  const store = new MemoryNoteStore();
  const tool = new ListNotesTool(store);
  assert.equal(tool.run({}), 'No notes yet.');
  store.append('2026-12-07 09:05 one');
  store.append('2026-12-07 09:06 two');
  assert.equal(tool.run({}), '2026-12-07 09:05 one\n2026-12-07 09:06 two\n');
  assert.equal(tool.readOnly, true);
});

test('FileNoteStore keeps lines in notes.txt', () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'agimod-')), 'data');
  try {
    const store = new FileNoteStore(dir);
    assert.deepEqual(store.list(), []);
    store.append('a');
    store.append('b');
    assert.deepEqual(store.list(), ['a', 'b']);
    assert.equal(fs.readFileSync(path.join(dir, 'notes.txt'), 'utf8'), 'a\nb\n');
  } finally {
    fs.rmSync(path.dirname(dir), { recursive: true, force: true });
  }
});
