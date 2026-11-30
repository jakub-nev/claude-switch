'use strict';
// Run with: node --test
// Starts the real window server against a throwaway account store and checks the static routes.
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function startServer() {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-serve-'));
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'claude-switch.js'), 'serve'], {
    env: { ...process.env, CLAUDE_SWITCH_HOME: path.join(home, 'accounts'), CLAUDE_CONFIG_DIR: path.join(home, 'config') },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const base = new Promise((resolve, reject) => {
    let out = '';
    child.stdout.on('data', (d) => { out += d; const m = out.match(/http:\/\/127\.0\.0\.1:(\d+)\//); if (m) resolve(`http://127.0.0.1:${m[1]}`); });
    child.on('exit', (code) => reject(new Error(`server exited early (${code})`)));
  });
  return { base, stop: () => { child.kill(); fs.rmSync(home, { recursive: true, force: true }); } };
}

test('serves a background', async (t) => {
  const s = startServer(); t.after(s.stop);
  const r = await fetch(`${await s.base}/assets/bg/bg-01-wingtip.webp`);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('content-type'), 'image/webp');
  assert.ok((await r.arrayBuffer()).byteLength > 1000);
});

test('refuses traversal and other file types', async (t) => {
  const s = startServer(); t.after(s.stop);
  const base = await s.base;
  for (const p of ['/assets/bg/..%2Fclaude-switch.js', '/assets/bg/x.png', '/assets/bg/missing-file.webp']) {
    assert.equal((await fetch(base + p)).status, 404, p);
  }
});
