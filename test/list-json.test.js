'use strict';
// Run with: node --test
// `list --json` (read by the Windows tray) carries usage from the shared cache only while it is fresh.
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function listJson(cacheAgeMs) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-list-'));
  try {
    const store = path.join(home, 'accounts');
    fs.mkdirSync(store, { recursive: true });
    fs.writeFileSync(path.join(store, 'usage.json'), JSON.stringify({ at: Date.now() - cacheAgeMs, data: { work: { session: { pct: 42 } } } }));
    const out = execFileSync(process.execPath, [path.join(__dirname, '..', 'claude-switch.js'), 'list', '--json'], {
      env: { ...process.env, CLAUDE_SWITCH_HOME: store, CLAUDE_CONFIG_DIR: path.join(home, 'config') }, encoding: 'utf8',
    });
    return JSON.parse(out);
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
}

test('list --json includes fresh cached usage', () => {
  assert.equal(listJson(60e3).usage.work.session.pct, 42);
});

test('list --json leaves out usage over 5 minutes old', () => {
  assert.deepEqual(listJson(6 * 60e3).usage, {});
});
