'use strict';
// Run with: node --test
// Switching and automatic switching, against a throwaway account store and config. No network: usage comes from a fresh cache.
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function setup(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-hook-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const store = path.join(home, 'accounts'), config = path.join(home, 'config');
  const file = (...p) => path.join(home, ...p);
  const write = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o)); };
  const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
  const run = (args, input = '') => spawnSync(process.execPath, [path.join(__dirname, '..', 'claude-switch.js'), ...args],
    { input, encoding: 'utf8', env: { ...process.env, CLAUDE_SWITCH_HOME: store, CLAUDE_CONFIG_DIR: config } });
  return { file, write, read, run, settings: path.join(config, 'settings.json') };
}
const acct = (id, rt = `rt-${id}`) => ({ credentials: { claudeAiOauth: { accessToken: `at-${id}`, refreshToken: rt, expiresAt: Date.now() + 3600e3 } },
  oauthAccount: { accountUuid: `uuid-${id}`, emailAddress: `${id}@example.com` } });
// Saved accounts work (active) and home; Claude Code's own login is `live` (an account, as acct() gives it).
function twoAccounts(e, live = acct('work')) {
  e.write(e.file('accounts', 'profiles', 'work.json'), acct('work'));
  e.write(e.file('accounts', 'profiles', 'home.json'), acct('home'));
  e.write(e.file('accounts', 'state.json'), { active: 'work', order: ['work', 'home'] });
  e.write(e.file('config', '.credentials.json'), live.credentials);
  e.write(e.file('config', '.claude.json'), { oauthAccount: live.oauthAccount });
}
const ours = (s, ev) => (s.hooks[ev] || []).filter((g) => g.hooks.some((h) => h.command.includes('claude-switch.js" hook')));

test('auto on adds the hook on reply failure, before each prompt and after each reply; off removes only ours', (t) => {
  const e = setup(t);
  e.write(e.settings, { hooks: { Stop: [{ hooks: [{ type: 'command', command: 'other-tool' }] }] } });
  e.run(['auto', 'on']);
  const s = e.read(e.settings);
  assert.equal(ours(s, 'StopFailure')[0].matcher, 'rate_limit');
  assert.equal(ours(s, 'UserPromptSubmit').length, 1);
  assert.equal(ours(s, 'Stop').length, 1);
  assert.equal(s.hooks.Stop.length, 2, 'the other Stop hook stays');
  e.run(['auto', 'off']);
  assert.deepEqual(e.read(e.settings), { hooks: { Stop: [{ hooks: [{ type: 'command', command: 'other-tool' }] }] } });
});

test('auto-switch turned on before the Stop hook existed gets it on the next run', (t) => {
  const e = setup(t);
  const cmd = `node "${path.join(__dirname, '..', 'claude-switch.js')}" hook`;
  e.write(e.settings, { hooks: {
    StopFailure: [{ matcher: 'rate_limit', hooks: [{ type: 'command', command: cmd, timeout: 30 }] }],
    UserPromptSubmit: [{ hooks: [{ type: 'command', command: cmd, timeout: 20 }] }],
  } });
  e.run(['list', '--json']);
  assert.equal(ours(e.read(e.settings), 'Stop').length, 1);
});

test('after a reply that used up the active account, the next prompt goes to another one', (t) => {
  const e = setup(t);
  twoAccounts(e);
  const soon = Date.now() + 3600e3, week = Date.now() + 3 * 864e5;
  e.write(e.file('accounts', 'usage.json'), { at: Date.now(), data: {
    work: { session: { pct: 100, resetsAt: soon }, week: { pct: 40, resetsAt: week } },
    home: { session: { pct: 10, resetsAt: soon }, week: { pct: 20, resetsAt: week } },
  } });
  const r = e.run(['hook'], JSON.stringify({ hook_event_name: 'Stop' }));
  assert.equal(r.status, 0, r.stderr);
  assert.match(JSON.parse(r.stdout).systemMessage, /Your next prompt goes to "home"/);
  assert.equal(e.read(e.file('accounts', 'state.json')).active, 'home');
  assert.equal(e.read(e.file('config', '.credentials.json')).claudeAiOauth.refreshToken, 'rt-home');
  assert.ok(e.read(e.file('accounts', 'profiles', 'work.json')).limitedUntil, 'the used-up account rests');
});

// A /login in Claude Code: a fresh login for `id`'s account that claude-switch never saw.
const loggedInAs = (id) => acct(id, `rt-login-${id}`);
const savedRefresh = (e, n) => e.read(e.file('accounts', 'profiles', `${n}.json`)).credentials.claudeAiOauth.refreshToken;
const liveRefresh = (e) => e.read(e.file('config', '.credentials.json')).claudeAiOauth.refreshToken;

test("a /login to another account doesn't overwrite the active account's saved login", (t) => {
  const e = setup(t);
  twoAccounts(e, loggedInAs('home'));
  assert.equal(e.run(['home']).status, 0);
  assert.equal(savedRefresh(e, 'work'), 'rt-work');
  assert.equal(liveRefresh(e), 'rt-home');
});

test("after a /login, switching to the active account puts its saved login back", (t) => {
  const e = setup(t);
  twoAccounts(e, loggedInAs('home'));
  assert.match(e.run(['work']).stdout, /Switched to "work"/);
  assert.equal(liveRefresh(e), 'rt-work');
});

test('a login Claude Code renewed is still saved before switching away', (t) => {
  const e = setup(t);
  twoAccounts(e, acct('work', 'rt-renewed'));
  assert.equal(e.run(['home']).status, 0);
  assert.equal(savedRefresh(e, 'work'), 'rt-renewed');
  assert.match(e.run(['home']).stdout, /Already on "home"/);
});

test("the hooks save a login Claude Code renewed, and still not a /login's", (t) => {
  const e = setup(t);
  twoAccounts(e, acct('work', 'rt-renewed'));
  const soon = Date.now() + 3600e3; // plenty of room, so the hook only saves
  e.write(e.file('accounts', 'usage.json'), { at: Date.now(), data: { work: { session: { pct: 10, resetsAt: soon } }, home: { session: { pct: 10, resetsAt: soon } } } });
  const prompt = JSON.stringify({ hook_event_name: 'UserPromptSubmit' });
  assert.equal(e.run(['hook'], prompt).status, 0);
  assert.equal(savedRefresh(e, 'work'), 'rt-renewed');
  e.write(e.file('config', '.credentials.json'), loggedInAs('home').credentials);
  e.write(e.file('config', '.claude.json'), { oauthAccount: loggedInAs('home').oauthAccount });
  assert.equal(e.run(['hook'], prompt).status, 0);
  assert.equal(savedRefresh(e, 'work'), 'rt-renewed');
});
