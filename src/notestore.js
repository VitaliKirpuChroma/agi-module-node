'use strict';
// The notes store (a NoteStore: append(line), list() oldest first): keeps
// note lines in <AGI_MODULE_DATA>/notes.txt, one per line.

const fs = require('node:fs');
const path = require('node:path');

class FileNoteStore {
  constructor(dataDir) {
    this.dir = dataDir;
    this.file = path.join(dataDir, 'notes.txt');
  }

  append(line) {
    fs.mkdirSync(this.dir, { recursive: true });
    fs.appendFileSync(this.file, line + '\n', 'utf8');
  }

  list() {
    if (!fs.existsSync(this.file)) return [];
    return fs.readFileSync(this.file, 'utf8').split('\n').filter((l) => l !== '');
  }
}

module.exports = { FileNoteStore };
