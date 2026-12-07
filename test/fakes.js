'use strict';
// Stand-ins for the real clock and notes store, so tests need no files or real time.

class FakeClock {
  constructor(date, zone = 'Test/Zone') {
    this.date = date;
    this.tz = zone;
  }

  now() {
    return this.date;
  }

  zone() {
    return this.tz;
  }
}

class MemoryNoteStore {
  constructor() {
    this.lines = [];
  }

  append(line) {
    this.lines.push(line);
  }

  list() {
    return [...this.lines];
  }
}

module.exports = { FakeClock, MemoryNoteStore };
