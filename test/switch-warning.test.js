'use strict';
// Run with: node --test
// When the window asks before a switch by hand: the function is taken from ui.html and run on made-up state.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const src = fs.readFileSync(path.join(__dirname, '..', 'ui.html'), 'utf8').match(/function switchWarning\([\s\S]*?\n}/)[0];
const warn = ({ usage = { main: { session: { pct: 32 }, week: { pct: 17 } } }, sessions = [{ state: 'idle' }, { state: 'busy' }, { state: '' }], active = {}, to = 'second' }) =>
  new Function('S', 'SESSIONS', 'USAGE', 'SWITCH_AT', `${src}; return switchWarning(${JSON.stringify(to)});`)({ accounts: [{ name: 'main', active: true, ...active }, { name: 'second' }] }, sessions, usage, 90);

test('asks while the active account has room and chats are open', () => {
  assert.equal(warn({}), 'main still has 68% of its session left and 2 chats are open. second has to read them again, which uses its limit.');
  assert.match(warn({ sessions: [{ state: 'waiting' }] }), /1 chat is open\. second has to read it again/);
  // The fuller window is the one that stops you.
  assert.match(warn({ usage: { main: { session: { pct: 3 }, week: { pct: 85 } } } }), /15% of its week left/);
});

test('does not ask when there is nothing to lose or nothing is known', () => {
  assert.equal(warn({ to: 'main' }), '');
  assert.equal(warn({ sessions: [{ state: '' }] }), '');
  assert.equal(warn({ sessions: 'could not read the list' }), '');
  assert.equal(warn({ sessions: null }), '');
  assert.equal(warn({ active: { limitedUntil: Date.now() + 1e6 } }), '');
  assert.equal(warn({ active: { active: false } }), '');
  assert.equal(warn({ usage: null }), '');
  assert.equal(warn({ usage: { main: { error: 'HTTP 429' } } }), '');
  assert.equal(warn({ usage: { main: {} } }), '');
  assert.equal(warn({ usage: { main: { session: { pct: 90 }, week: { pct: 17 } } } }), '');
});
