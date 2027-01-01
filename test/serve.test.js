'use strict';
// Run with: node --test
// Starts the real window server against a throwaway account store and checks the static routes.
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function startServer(nodeArgs = []) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-serve-'));
  const child = spawn(process.execPath, [...nodeArgs, path.join(__dirname, '..', 'claude-switch.js'), 'serve'], {
    // No reachable session bus, so the top-bar icon the server starts on Linux quits instead of showing.
    env: { ...process.env, CLAUDE_SWITCH_HOME: path.join(home, 'accounts'), CLAUDE_CONFIG_DIR: path.join(home, 'config'), DBUS_SESSION_BUS_ADDRESS: 'unix:path=/nonexistent' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const s = {};
  const base = new Promise((resolve, reject) => {
    let out = '';
    child.stdout.on('data', (d) => { out += d; const m = out.match(/http:\/\/127\.0\.0\.1:(\d+)\/\?t=([0-9a-f]+)/); if (m) { s.token = m[2]; resolve(`http://127.0.0.1:${m[1]}`); } });
    child.on('exit', (code) => reject(new Error(`server exited early (${code})`)));
    setTimeout(() => reject(new Error('server did not start within 10 s')), 10000).unref();
  });
  return Object.assign(s, { home, base, stop: () => { child.kill(); fs.rmSync(home, { recursive: true, force: true }); } });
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

test('the API still needs the token', async (t) => {
  const s = startServer(); t.after(s.stop);
  const base = await s.base;
  assert.equal((await fetch(`${base}/api/state`)).status, 403);
  assert.equal((await fetch(`${base}/api/smart`, { method: 'POST', body: '{"on":false}' })).status, 403);
  assert.equal((await fetch(`${base}/api/state`, { headers: { 'x-token': s.token } })).status, 200);
});

test('smart pick off is remembered', async (t) => {
  const s = startServer(); t.after(s.stop);
  const base = await s.base, headers = { 'x-token': s.token, 'content-type': 'application/json' };
  assert.equal((await (await fetch(`${base}/api/state`, { headers })).json()).smartPick, true);
  assert.equal((await fetch(`${base}/api/smart`, { method: 'POST', headers, body: '{"on":false}' })).status, 200);
  assert.equal((await (await fetch(`${base}/api/state`, { headers })).json()).smartPick, false);
});

test('the chosen design is remembered and stamped on the page', async (t) => {
  const s = startServer(); t.after(s.stop);
  const base = await s.base, headers = { 'x-token': s.token, 'content-type': 'application/json' };
  const page = async () => (await (await fetch(`${base}/?t=${s.token}`)).text()).match(/data-design="([^"]*)"/)[1];
  assert.equal(await page(), 'pass');
  assert.equal((await fetch(`${base}/api/design`, { method: 'POST', headers, body: '{"design":"orbit"}' })).status, 200);
  assert.equal((await (await fetch(`${base}/api/state`, { headers })).json()).design, 'orbit');
  assert.equal(await page(), 'orbit');
  await fetch(`${base}/api/design`, { method: 'POST', headers, body: '{"design":"<x>"}' });
  assert.equal(await page(), 'pass');
});

test('Remote Control after a switch is on by default and can be turned off', async (t) => {
  const s = startServer(); t.after(s.stop);
  const base = await s.base, headers = { 'x-token': s.token, 'content-type': 'application/json' };
  assert.equal((await (await fetch(`${base}/api/state`, { headers })).json()).remoteFollow, true);
  assert.equal((await fetch(`${base}/api/remote`, { method: 'POST', headers, body: '{"on":false}' })).status, 200);
  assert.equal((await (await fetch(`${base}/api/state`, { headers })).json()).remoteFollow, false);
});

test('the refresh button can ask for usage', async (t) => {
  const s = startServer(); t.after(s.stop);
  const base = await s.base, headers = { 'x-token': s.token, 'content-type': 'application/json' };
  const r = await fetch(`${base}/api/usage`, { method: 'POST', headers, body: '{}' });
  assert.equal(r.status, 200);
  assert.deepEqual((await r.json()).usage, {});
});

test('the top-bar switch is remembered where the icon can run', async (t) => {
  const s = startServer(); t.after(s.stop);
  const base = await s.base, headers = { 'x-token': s.token, 'content-type': 'application/json' };
  const before = (await (await fetch(`${base}/api/state`, { headers })).json()).topBar;
  assert.ok(before === true || before === null, String(before)); // null: no top-bar icon on this system
  assert.equal((await fetch(`${base}/api/topbar`, { method: 'POST', headers, body: '{"on":false}' })).status, 200);
  assert.equal((await (await fetch(`${base}/api/state`, { headers })).json()).topBar, before === null ? null : false);
});

test('the window holds /api/alive open (it keeps the server up), and it needs the token', async (t) => {
  const s = startServer(); t.after(s.stop);
  const base = await s.base;
  assert.equal((await fetch(`${base}/api/alive`)).status, 403);
  const ac = new AbortController(); t.after(() => ac.abort());
  const r = await fetch(`${base}/api/alive`, { headers: { 'x-token': s.token }, signal: ac.signal });
  assert.equal(r.status, 200);
  const ended = await Promise.race([r.text().then(() => true, () => true), new Promise((res) => setTimeout(res, 1000, false))]);
  assert.equal(ended, false, 'still open after a second');
});

test('the server stamps ui.json with the code it runs, so opening the app after an update replaces it', async (t) => {
  const s = startServer(); t.after(s.stop);
  await s.base;
  const stamp = ['claude-switch.js', 'ui.html'].map((f) => fs.statSync(path.join(__dirname, '..', f)).mtimeMs).join('-');
  assert.equal(JSON.parse(fs.readFileSync(path.join(s.home, 'accounts', 'ui.json'), 'utf8')).code, stamp);
});

test('the server outlives a sleep: the window reconnects after it', async (t) => {
  // Sleep drops the window's connection and moves the clock on. The preload does the latter once the file exists.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-sleep-')), slept = path.join(dir, 'slept'), clock = path.join(dir, 'clock.js');
  fs.writeFileSync(clock, `const now = Date.now; Date.now = () => now() + (require('fs').existsSync(${JSON.stringify(slept)}) ? 9 * 3600e3 : 0);`);
  const s = startServer(['--require', clock]); t.after(() => { s.stop(); fs.rmSync(dir, { recursive: true, force: true }); });
  const base = await s.base, headers = { 'x-token': s.token }, ac = new AbortController();
  await fetch(`${base}/api/alive`, { headers, signal: ac.signal });
  ac.abort();
  await new Promise((r) => setTimeout(r, 200));
  fs.writeFileSync(slept, '');
  await new Promise((r) => setTimeout(r, 5500)); // past the server's next 5-second check
  assert.equal((await fetch(`${base}/api/state`, { headers })).status, 200);
});
