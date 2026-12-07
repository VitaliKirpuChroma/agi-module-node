'use strict';
// The clock (a Clock: now() gives a Date, zone() a name like "Europe/Helsinki").
// Tools ask it instead of calling new Date(), so tests can give them a fixed time.

class SystemClock {
  now() {
    return new Date();
  }

  zone() {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  }
}

module.exports = { SystemClock };
