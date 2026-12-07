'use strict';
// Tool: get_time. Read-only: tells the date, time and time zone.

const pad = (n) => String(n).padStart(2, '0');

class GetTimeTool {
  constructor(clock) {
    this.clock = clock;
    this.name = 'get_time';
    this.description = 'The date and time on this PC, and the time zone.';
    this.inputSchema = { type: 'object', properties: {} };
    this.readOnly = true;
  }

  run() {
    const now = this.clock.now();
    const day = now.toLocaleDateString('en-US', { weekday: 'long' });
    const month = now.toLocaleDateString('en-US', { month: 'long' });
    return `${day} ${pad(now.getDate())} ${month} ${now.getFullYear()}, ` +
      `${pad(now.getHours())}:${pad(now.getMinutes())} (${this.clock.zone()})`;
  }
}

module.exports = { GetTimeTool };
