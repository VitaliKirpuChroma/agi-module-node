'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

const { KeyAuthenticator } = require('../src/auth');

test('the right key gets in', () => {
  assert.equal(new KeyAuthenticator('s3cret').allows('Bearer s3cret'), true);
});

test('a wrong, missing or odd key does not', () => {
  const auth = new KeyAuthenticator('s3cret');
  assert.equal(auth.allows('Bearer s3creT'), false);
  assert.equal(auth.allows('Bearer s3cret2'), false);
  assert.equal(auth.allows('s3cret'), false);
  assert.equal(auth.allows(''), false);
  assert.equal(auth.allows(undefined), false);
});

test('with no key set, nobody gets in', () => {
  const auth = new KeyAuthenticator('');
  assert.equal(auth.allows('Bearer '), false);
  assert.equal(auth.allows(undefined), false);
});
