'use strict';
// Run with: node --test
// The Remote Control helper: after a switch it waits until Claude Code has ended Remote Control and the
// session is free, then reopens the conversation with --remote-control, or types /remote-control in tmux.
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SID = '0f8fad5b-d9cb-469f-a165-70867728950e';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
async function until(fn, ms = 8000) { const end = Date.now() + ms; while (Date.now() < end) { if (fn()) return true; await sleep(100); } return false; }

function setup(t, env = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-rc-'));
  const config = path.join(root, 'config'), project = path.join(root, 'my project');
  fs.mkdirSync(path.join(config, 'sessions'), { recursive: true });
  fs.mkdirSync(project);
  // A stand-in for a running Claude session; closing it (SIGHUP) ends it, as closing its window does.
  fs.writeFileSync(path.join(root, 'claude-fake.js'), "process.on('SIGHUP', () => process.exit(0)); setInterval(() => {}, 1000);");
  const claude = spawn(process.execPath, [path.join(root, 'claude-fake.js')], { env: { ...process.env, ...env }, stdio: 'ignore' });
  const entry = path.join(config, 'sessions', `${claude.pid}.json`);
  const write = (o) => fs.writeFileSync(entry, JSON.stringify({ pid: claude.pid, sessionId: SID, cwd: project, kind: 'interactive', ...o }));
  let helper;
  const start = (extraEnv = {}) => {
    helper = spawn(process.execPath, [path.join(__dirname, '..', 'claude-switch.js'), 'rc-revive',
      JSON.stringify([{ pid: claude.pid, sessionId: SID, cwd: project, bridge: 'bridge-1' }])],
    { env: { ...process.env, CLAUDE_CONFIG_DIR: config, CLAUDE_SWITCH_HOME: path.join(root, 'accounts'), ...extraEnv }, stdio: 'ignore' });
  };
  t.after(() => { claude.kill('SIGKILL'); helper && helper.kill('SIGKILL'); fs.rmSync(root, { recursive: true, force: true }); });
  return { root, project, claude, write, start, helper: () => helper };
}

test('reopens the conversation with Remote Control once it has ended and the reply is done', { skip: process.platform === 'win32' }, async (t) => {
  const s = setup(t);
  const record = path.join(s.root, 'terminal.json'), bin = path.join(s.root, 'bin');
  // claude is only on the PATH that ~/.bashrc sets up, as node is with nvm: the hooks need that PATH too.
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(s.root, '.bashrc'), `PATH="${bin}:$PATH"\n`);
  fs.writeFileSync(path.join(s.root, 'claude.js'), `require('fs').writeFileSync(${JSON.stringify(record)}, JSON.stringify({ cwd: process.cwd(), argv: process.argv.slice(2) }));`);
  fs.writeFileSync(path.join(bin, 'claude'), `#!/bin/sh\nexec "${process.execPath}" "${path.join(s.root, 'claude.js')}" "$@"\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(s.root, 'term'), '#!/bin/sh\nexec "$@"\n', { mode: 0o755 });
  s.write({ bridgeSessionId: 'bridge-1', status: 'busy' });
  s.start({ CLAUDE_SWITCH_TERMINAL: path.join(s.root, 'term'), HOME: s.root, SHELL: '/bin/bash', PATH: '/usr/bin:/bin' });
  await sleep(1500);
  assert.ok(alive(s.claude.pid) && !fs.existsSync(record), 'leaves the session alone while Remote Control is still on');
  s.write({ status: 'busy' });
  await sleep(1500);
  assert.ok(alive(s.claude.pid) && !fs.existsSync(record), 'waits for the current reply to finish');
  s.write({ status: 'idle' });
  assert.ok(await until(() => fs.existsSync(record)), 'reopens once the session is free');
  assert.ok(!alive(s.claude.pid), 'the old Claude is closed');
  const r = JSON.parse(fs.readFileSync(record, 'utf8'));
  assert.deepEqual(r.argv, ['--resume', SID, '--remote-control']);
  assert.equal(fs.realpathSync(r.cwd), fs.realpathSync(s.project));
});

test('types /remote-control into a session that runs in tmux, without closing it', { skip: process.platform !== 'linux' }, async (t) => {
  const s = setup(t, { TMUX: '/tmp/fake-tmux.sock,1,0', TMUX_PANE: '%7' });
  const bin = path.join(s.root, 'bin'), keys = path.join(s.root, 'tmux.log');
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, 'tmux'), `#!/bin/sh\necho "$@" >> "${keys}"\n`, { mode: 0o755 });
  s.write({ status: 'busy' }); // Remote Control already ended, reply still running
  s.start({ PATH: `${bin}:${process.env.PATH}` });
  await sleep(1500);
  assert.ok(!fs.existsSync(keys), 'types nothing while the session is busy');
  s.write({ status: 'idle' });
  assert.ok(await until(() => fs.existsSync(keys) && fs.readFileSync(keys, 'utf8').includes('Enter')));
  assert.deepEqual(fs.readFileSync(keys, 'utf8').trim().split('\n'), [
    '-S /tmp/fake-tmux.sock send-keys -t %7 -l /remote-control',
    '-S /tmp/fake-tmux.sock send-keys -t %7 Enter',
  ]);
  assert.ok(alive(s.claude.pid), 'the session keeps running');
});

test('does nothing when Remote Control is already back on', { skip: process.platform === 'win32' }, async (t) => {
  const s = setup(t);
  s.write({ bridgeSessionId: 'bridge-2', status: 'idle' });
  s.start({ CLAUDE_SWITCH_TERMINAL: '/bin/false' });
  await sleep(1500);
  assert.ok(alive(s.claude.pid));
});

test('turning it off stops a waiting helper; nothing is reopened', { skip: process.platform === 'win32' }, async (t) => {
  const s = setup(t);
  const record = path.join(s.root, 'opened');
  fs.writeFileSync(path.join(s.root, 'term'), `#!/bin/sh\ntouch "${record}"\n`, { mode: 0o755 });
  s.write({ bridgeSessionId: 'bridge-1', status: 'busy' });
  s.start({ CLAUDE_SWITCH_TERMINAL: path.join(s.root, 'term') });
  await sleep(1200);
  fs.mkdirSync(path.join(s.root, 'accounts'), { recursive: true });
  fs.writeFileSync(path.join(s.root, 'accounts', 'state.json'), JSON.stringify({ remoteFollow: false }));
  s.write({ status: 'idle' }); // Remote Control ended, session free: it would reopen now if still on
  assert.ok(await until(() => s.helper().exitCode !== null, 5000), 'the helper stops');
  assert.ok(alive(s.claude.pid) && !fs.existsSync(record), 'the session is left as it is');
});
