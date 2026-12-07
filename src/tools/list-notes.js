'use strict';
// Tool: list_notes. Read-only: gives back the notes kept so far.

class ListNotesTool {
  constructor(store) {
    this.store = store;
    this.name = 'list_notes';
    this.description = 'The notes kept so far, newest last.';
    this.inputSchema = { type: 'object', properties: {} };
    this.readOnly = true;
  }

  run() {
    const lines = this.store.list();
    return lines.length ? lines.join('\n') + '\n' : 'No notes yet.';
  }
}

module.exports = { ListNotesTool };
