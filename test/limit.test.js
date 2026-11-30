'use strict';
// Run with: node --test
// A limit hit while the usage check failed is stored as a guess (limitedAt + 5 h). Fresh usage settles it.
const test = require('node:test');
const assert = require('node:assert/strict');
const { limitEndFromUsage } = require('../claude-switch.js');

const H = 3600e3, now = Date.UTC(2026, 10, 30, 17, 0);
const limited = { limitedAt: now - 46 * 60e3 }; // hit its limit 46 min ago; the guess says back in 4 h 14 min

test('the session that was running when the limit hit ends it, not the 5-hour guess', () => {
  const u = { session: { pct: 97, resetsAt: now + 8 * 60e3 }, week: { pct: 40, resetsAt: now + 120 * H } };
  assert.equal(limitEndFromUsage(limited, u, now), now + 8 * 60e3);
});

test('a full window gives the exact end', () => {
  const u = { session: { pct: 30, resetsAt: now + 2 * H }, week: { pct: 100, resetsAt: now + 50 * H } };
  assert.equal(limitEndFromUsage(limited, u, now), now + 50 * H);
});

test('once that session has rolled over the account is free (0)', () => {
  assert.equal(limitEndFromUsage(limited, { session: { pct: 0, resetsAt: null }, week: { pct: 40, resetsAt: now + 120 * H } }, now), 0);
  // a new session started after the reset ends later than the guess could have
  assert.equal(limitEndFromUsage(limited, { session: { pct: 5, resetsAt: now + 4.9 * H }, week: { pct: 41, resetsAt: now + 120 * H } }, now), 0);
});

test('usage that cannot tell leaves the limit as it is (null)', () => {
  assert.equal(limitEndFromUsage(limited, { error: 'Usage not available right now (HTTP 429).', unknown: true }, now), null);
  assert.equal(limitEndFromUsage(limited, undefined, now), null);
  assert.equal(limitEndFromUsage({ limitedAt: null }, { session: { pct: 0, resetsAt: null } }, now), null);
});
