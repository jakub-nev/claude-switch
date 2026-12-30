'use strict';
// Run with: node --test
// The Sessions list: running chats from `claude agents --json`, finished ones from their transcripts, and Open.
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const id = (n) => `00000000-0000-4000-8000-00000000000${n}`;
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };

// A window server whose `claude` prints the given sessions and whose terminal records what it was asked to run.
async function setup(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-sess-'));
  const p = (...x) => path.join(root, ...x);
  for (const d of ['bin', 'work dir', 'config/projects/proj', 'config/sessions']) fs.mkdirSync(p(d), { recursive: true });
  fs.writeFileSync(p('bin/claude'), `#!/bin/sh\n[ "$*" = "agents --json --all" ] && exec cat "${p('agents.json')}"\n`, { mode: 0o755 });
  fs.writeFileSync(p('term'), `#!/bin/sh\necho "$PWD|$3" >> "${p('opened')}"\n`, { mode: 0o755 });
  const s = {
    root, dir: p('work dir'),
    agents: (list) => fs.writeFileSync(p('agents.json'), JSON.stringify(list)),
    transcript: (n, entries, minutesAgo) => {
      const f = p('config/projects/proj', `${id(n)}.jsonl`), at = new Date(Date.now() - minutesAgo * 60e3);
      fs.writeFileSync(f, entries.map((e) => JSON.stringify(e)).join('\n') + '\n');
      fs.utimesSync(f, at, at);
    },
    opened: async () => { for (let i = 0; i < 50 && !fs.existsSync(p('opened')); i++) await new Promise((r) => setTimeout(r, 100)); return fs.existsSync(p('opened')) ? fs.readFileSync(p('opened'), 'utf8').trim().split('\n') : []; },
    openedYet: () => fs.existsSync(p('opened')),
  };
  s.agents([]);
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'claude-switch.js'), 'serve'], {
    env: { ...process.env, PATH: `${p('bin')}:${process.env.PATH}`, SHELL: '/bin/sh', CLAUDE_SWITCH_TERMINAL: p('term'), CLAUDE_SWITCH_HOME: p('accounts'), CLAUDE_CONFIG_DIR: p('config'), DBUS_SESSION_BUS_ADDRESS: 'unix:path=/nonexistent' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  t.after(() => { child.kill(); fs.rmSync(root, { recursive: true, force: true }); });
  const [, base, token] = await new Promise((resolve, reject) => {
    let out = '';
    child.stdout.on('data', (d) => { out += d; const m = out.match(/(http:\/\/127\.0\.0\.1:\d+)\/\?t=([0-9a-f]+)/); if (m) resolve(m); });
    child.on('exit', (code) => reject(new Error(`server exited early (${code})`)));
  });
  const headers = { 'x-token': token, 'content-type': 'application/json' };
  s.list = async () => (await (await fetch(`${base}/api/sessions`, { headers })).json()).sessions;
  s.open = async (sid) => { const r = await fetch(`${base}/api/open-session`, { method: 'POST', headers, body: JSON.stringify({ id: sid }) }); return { status: r.status, ...(await r.json()) }; };
  return s;
}
const skip = { skip: process.platform === 'win32' };

test('lists running chats with their state, then finished ones, newest first', skip, async (t) => {
  const s = await setup(t), cwd = s.dir;
  s.agents([
    { pid: 11, sessionId: id(1), cwd, kind: 'interactive', name: 'Busy one', status: 'busy' },
    { pid: 12, sessionId: id(2), cwd, kind: 'interactive', name: 'Asking', status: 'waiting', waitingFor: 'permission prompt' },
    { pid: 13, sessionId: id(3), cwd, kind: 'interactive', name: 'Idle one', status: 'idle' },
    { pid: 14, id: 'bbbb', sessionId: id(4), cwd, kind: 'background', name: 'Blocked', status: 'busy', state: 'blocked' },
    { id: 'cccc', sessionId: id(5), cwd, kind: 'background', name: 'Finished job', state: 'done' },
  ]);
  s.transcript(1, [{ type: 'user', cwd }, { type: 'ai-title', aiTitle: 'running, so not listed again' }], 1);
  s.transcript(5, [{ type: 'user', cwd }], 30);
  s.transcript(6, [{ type: 'user', cwd }, { type: 'ai-title', aiTitle: 'Old title' }, { type: 'x', pad: 'x'.repeat(200e3) }, { type: 'custom-title', customTitle: 'My name' }, { type: 'ai-title', aiTitle: 'New title' }], 20);
  s.transcript(7, [{ type: 'user', cwd }, { type: 'last-prompt', lastPrompt: 'fix the bug' }], 40);
  s.transcript(8, [{ type: 'user', cwd, entrypoint: 'sdk-cli' }], 5); // a `claude -p` run
  s.transcript(9, [{ type: 'user', cwd }, { type: 'continued-in', continuedInSessionId: id(4) }], 5); // moved to the background
  const got = await s.list();
  assert.deepEqual(got.map((x) => [x.name, x.state, x.open]), [
    ['Busy one', 'busy', null], ['Asking', 'waiting', null], ['Idle one', 'idle', 'move'], ['Blocked', 'waiting', 'attach'],
    ['My name', null, 'resume'], ['Finished job', null, 'attach'], ['fix the bug', null, 'resume'],
  ]);
  assert.ok(got.every((x) => x.dir === cwd));
});

test('opens a finished chat in its folder, once', skip, async (t) => {
  const s = await setup(t);
  s.transcript(1, [{ type: 'user', cwd: s.dir }], 1);
  assert.equal((await s.open(id(1))).status, 200);
  assert.deepEqual(await s.opened(), [`${s.dir}|exec claude --resume ${id(1)}`]);
  assert.match((await s.open(id(1))).error, /just opened/, 'a second click does not start a second Claude on it');
});

test('joins a background chat without stopping it', skip, async (t) => {
  const s = await setup(t);
  s.agents([{ pid: process.pid, id: 'a1b2c3d4', sessionId: id(1), cwd: s.dir, kind: 'background', status: 'busy', state: 'working' }]);
  assert.equal((await s.open(id(1))).status, 200);
  assert.deepEqual(await s.opened(), [`${s.dir}|exec claude attach a1b2c3d4`]);
});

test('moves an idle chat out of its window, and leaves a working one alone', skip, async (t) => {
  const s = await setup(t);
  const claude = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });
  t.after(() => claude.kill('SIGKILL'));
  const chat = { pid: claude.pid, sessionId: id(1), cwd: s.dir, kind: 'interactive' };
  for (const status of ['busy', 'waiting']) {
    s.agents([{ ...chat, status }]);
    assert.match((await s.open(id(1))).error, /its own window/);
  }
  assert.ok(alive(claude.pid) && !s.openedYet());
  s.agents([{ ...chat, status: 'idle' }]);
  fs.writeFileSync(path.join(s.root, 'config/sessions', `${claude.pid}.json`), JSON.stringify({ pid: claude.pid, bridgeSessionId: 'bridge-1' }));
  assert.equal((await s.open(id(1))).status, 200);
  assert.ok(!alive(claude.pid), 'the old Claude is closed first');
  assert.deepEqual(await s.opened(), [`${s.dir}|exec claude --resume ${id(1)} --remote-control`], 'Remote Control stays on');
});

test('refuses anything that is not a known chat', skip, async (t) => {
  const s = await setup(t);
  for (const bad of [undefined, '', 'x; touch /tmp/pwned', id(1)]) assert.equal((await s.open(bad)).status, 400, String(bad));
  s.agents([{ id: 'x; touch y', sessionId: id(2), cwd: s.dir, kind: 'background', state: 'done' }]);
  assert.equal((await s.open(id(2))).status, 400);
  fs.writeFileSync(path.join(s.root, 'agents.json'), 'not json');
  s.transcript(3, [{ type: 'user', cwd: s.dir }], 1);
  assert.match((await s.open(id(3))).error, /claude agents/, 'without the running list it could open a chat twice');
  assert.ok(!s.openedYet());
});
