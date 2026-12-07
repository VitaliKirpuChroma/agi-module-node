'use strict';
// Key auth: says whether a request carries the module's key (an empty key
// lets nobody in). Compares in constant time, so it leaks nothing of the key.

const crypto = require('node:crypto');

class KeyAuthenticator {
  constructor(key) {
    this.want = Buffer.from('Bearer ' + key);
    this.open = key !== '';
  }

  allows(header) {
    const got = Buffer.from(header || '');
    return this.open && got.length === this.want.length && crypto.timingSafeEqual(got, this.want);
  }
}

module.exports = { KeyAuthenticator };
