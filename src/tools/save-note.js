'use strict';
// Tool: save_note. Changes something (adds a note), so readOnly is false.

const pad = (n) => String(n).padStart(2, '0');

const stamp = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

class SaveNoteTool {
  constructor(store, clock) {
    this.store = store;
    this.clock = clock;
    this.name = 'save_note';
    this.description = "Keep a short note in this module's notes.";
    this.inputSchema = { type: 'object', properties: { text: { type: 'string', description: 'the note, one or two sentences' } }, required: ['text'] };
    this.readOnly = false;
  }

  run(args) {
    const text = String(args.text ?? '').trim();
    if (!text) throw new Error('text is empty');
    this.store.append(`${stamp(this.clock.now())} ${text}`);
    return 'Saved.';
  }
}

module.exports = { SaveNoteTool };
