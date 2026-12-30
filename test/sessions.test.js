'use strict';
// Run with: node --test
// The Sessions list: running chats from `claude agents --json`, finished ones from their transcripts, Open and Delete.
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const id = (n) => `00000000-0000-4000-8000-00000000000${n}`;
const ALL = ['chat', 'agents', 'outputs', 'backups', 'temp', 'copy', 'prompts'];
const WIN = process.platform === 'win32';
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };

// A window server whose `claude` prints the given sessions and whose terminal records what it was asked to run.
async function setup(t) {
  const root = fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), 'cs-sess-'));
  const p = (...x) => path.join(root, ...x);
  for (const d of ['bin', 'work dir', 'config/projects/proj', 'config/sessions']) fs.mkdirSync(p(d), { recursive: true });
  // Told to open a chat, it writes down where and how. On Windows a real terminal window runs it, on Linux a stand-in for one.
  fs.writeFileSync(p('bin/claude.js'), `
    const fs = require('fs'), args = process.argv.slice(2), f = (n) => require('path').join(__dirname, '..', n);
    if (args.join(' ') === 'agents --json --all') process.stdout.write(fs.readFileSync(f('agents.json')));
    else if (args[0] === 'rm') {
      fs.appendFileSync(f('removed'), args[1] + '\\n');
      if (fs.existsSync(f('refuse'))) { console.error('has unpushed commits'); process.exitCode = 1; }
    } else fs.appendFileSync(f('opened'), process.cwd() + '|claude ' + args.join(' ') + '\\n');`);
  if (WIN) fs.writeFileSync(p('bin/claude.cmd'), '@node "%~dp0claude.js" %*\r\n@exit %errorlevel%\r\n'); // exit closes the window
  else fs.writeFileSync(p('bin/claude'), `#!/bin/sh\nexec "${process.execPath}" "${p('bin/claude.js')}" "$@"\n`, { mode: 0o755 });
  fs.writeFileSync(p('term'), '#!/bin/sh\nexec "$@"\n', { mode: 0o755 });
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
    env: { ...process.env, PATH: p('bin') + path.delimiter + process.env.PATH, SHELL: '/bin/sh', ...(!WIN && { CLAUDE_SWITCH_TERMINAL: p('term') }), CLAUDE_SWITCH_HOME: p('accounts'), CLAUDE_CONFIG_DIR: p('config'), CLAUDE_CODE_TMPDIR: p('tmp'), DBUS_SESSION_BUS_ADDRESS: 'unix:path=/nonexistent' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  t.after(() => { child.kill(); fs.rmSync(root, { recursive: true, force: true, maxRetries: 20 }); }); // a closing window can hold its folder for a moment
  const [, base, token] = await new Promise((resolve, reject) => {
    let out = '';
    child.stdout.on('data', (d) => { out += d; const m = out.match(/(http:\/\/127\.0\.0\.1:\d+)\/\?t=([0-9a-f]+)/); if (m) resolve(m); });
    child.on('exit', (code) => reject(new Error(`server exited early (${code})`)));
  });
  const headers = { 'x-token': token, 'content-type': 'application/json' };
  s.list = async () => (await (await fetch(`${base}/api/sessions`, { headers })).json()).sessions;
  s.open = async (sid) => { const r = await fetch(`${base}/api/open-session`, { method: 'POST', headers, body: JSON.stringify({ id: sid }) }); return { status: r.status, ...(await r.json()) }; };
  s.del = async (sid, parts = ALL) => { const r = await fetch(`${base}/api/delete-session`, { method: 'POST', headers, body: JSON.stringify({ id: sid, parts }) }); return { status: r.status, ...(await r.json()) }; };
  s.parts = async (sid) => Object.fromEntries((await (await fetch(`${base}/api/session-parts`, { method: 'POST', headers, body: JSON.stringify({ id: sid }) })).json()).parts.map((x) => [x.key, x.size]));
  // Everything Claude Code keeps for a chat, 100 bytes each besides the transcript.
  s.files = (n) => [`config/projects/proj/${id(n)}/subagents/a.jsonl`, `config/projects/proj/${id(n)}.jsonl.superseded-1`, `config/file-history/${id(n)}/x@v1`, `config/tasks/${id(n)}/1.json`, `config/session-env/${id(n)}/hook.sh`, `tmp/${WIN ? 'claude' : `claude-${process.getuid()}`}/proj/${id(n)}/images/1.png`, `config/projects/proj/${id(n)}/tool-results/b.txt`, `config/projects/proj/${id(n)}/custom-title.json`]
    .map((f) => { fs.mkdirSync(path.dirname(p(f)), { recursive: true }); fs.writeFileSync(p(f), 'x'.repeat(100)); return p(f); });
  s.transcriptOf = (n) => p('config/projects/proj', `${id(n)}.jsonl`);
  return s;
}

test('lists running chats with their state, then finished ones, newest first', async (t) => {
  const s = await setup(t), cwd = s.dir;
  s.agents([
    { pid: 11, sessionId: id(1), cwd, kind: 'interactive', name: 'Busy one', status: 'busy' },
    { pid: 12, sessionId: id(2), cwd, kind: 'interactive', name: 'Asking', status: 'waiting', waitingFor: 'permission prompt' },
    { pid: 13, sessionId: id(3), cwd, kind: 'interactive', name: 'Idle one', status: 'idle' },
    { pid: 14, id: 'bbbb', sessionId: id(4), cwd, kind: 'background', name: 'Blocked', status: 'busy', state: 'blocked' },
    { id: 'cccc', sessionId: id(5), cwd, kind: 'background', name: 'Finished job', state: 'done' },
  ]);
  s.transcript(1, [{ type: 'user', cwd }, { type: 'ai-title', aiTitle: 'running, so not listed again' }], 1);
  s.transcript(4, [{ type: 'user', cwd }], 2);
  s.transcript(5, [{ type: 'user', cwd }], 30);
  s.transcript(6, [{ type: 'user', cwd }, { type: 'ai-title', aiTitle: 'Old title' }, { type: 'x', pad: 'x'.repeat(200e3) }, { type: 'custom-title', customTitle: 'My name' }, { type: 'ai-title', aiTitle: 'New title' }], 20);
  s.transcript(7, [{ type: 'user', cwd, entrypoint: 'cli' }, { type: 'user', cwd, entrypoint: 'sdk-cli' }, { type: 'last-prompt', lastPrompt: 'fix the bug' }], 40); // once continued with claude -p
  s.transcript(8, [{ type: 'user', cwd, entrypoint: 'sdk-cli' }], 5); // a `claude -p` run
  s.transcript(9, [{ type: 'user', cwd }, { type: 'continued-in', continuedInSessionId: id(4) }], 5); // moved to the background
  const got = await s.list();
  assert.deepEqual(got.map((x) => [x.name, x.state, x.open]), [
    ['Busy one', 'busy', null], ['Asking', 'waiting', null], ['Idle one', 'idle', 'move'], ['Blocked', 'waiting', 'attach'],
    ['My name', null, 'resume'], ['Finished job', null, 'attach'], ['fix the bug', null, 'resume'],
  ]);
  assert.ok(got.every((x) => x.dir === cwd));
});

test('opens a finished chat in its folder, once', async (t) => {
  const s = await setup(t);
  s.transcript(1, [{ type: 'user', cwd: s.dir }], 1);
  assert.equal((await s.open(id(1))).status, 200);
  assert.deepEqual(await s.opened(), [`${s.dir}|claude --resume ${id(1)}`]);
  assert.match((await s.open(id(1))).error, /just opened/, 'a second click does not start a second Claude on it');
});

test('joins a background chat without stopping it', async (t) => {
  const s = await setup(t);
  s.agents([{ pid: process.pid, id: 'a1b2c3d4', sessionId: id(1), cwd: s.dir, kind: 'background', status: 'busy', state: 'working' }]);
  assert.equal((await s.open(id(1))).status, 200);
  assert.deepEqual(await s.opened(), [`${s.dir}|claude attach a1b2c3d4`]);
});

test('moves an idle chat out of its window, and leaves a working one alone', async (t) => {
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
  assert.deepEqual(await s.opened(), [`${s.dir}|claude --resume ${id(1)} --remote-control`], 'Remote Control stays on');
});

test('refuses anything that is not a known chat', async (t) => {
  const s = await setup(t);
  for (const bad of [undefined, '', 'x; touch /tmp/pwned', id(1)]) assert.equal((await s.open(bad)).status, 400, String(bad));
  s.agents([{ id: 'x; touch y', sessionId: id(2), cwd: s.dir, kind: 'background', state: 'done' }]);
  assert.equal((await s.open(id(2))).status, 400);
  fs.writeFileSync(path.join(s.root, 'agents.json'), 'not json');
  s.transcript(3, [{ type: 'user', cwd: s.dir }], 1);
  assert.match((await s.open(id(3))).error, /claude agents/, 'without the running list it could open a chat twice');
  assert.ok(!s.openedYet());
});

test('deletes a chat with everything that belongs to it, and nothing else', async (t) => {
  const s = await setup(t), user = { type: 'user', cwd: s.dir };
  s.transcript(1, [user], 5); s.transcript(2, [user], 9);
  s.transcript(3, [user, { type: 'continued-in', continuedInSessionId: id(1) }], 7); // the copy left when chat 1 went to the background
  const mine = [...s.files(1), ...s.files(3), s.transcriptOf(1), s.transcriptOf(3)], others = [...s.files(2), s.transcriptOf(2)];
  const project = path.join(s.dir, 'made-by-claude.txt'), memory = path.join(s.root, 'config/projects/proj/memory/MEMORY.md');
  fs.writeFileSync(project, 'x'); fs.mkdirSync(path.dirname(memory)); fs.writeFileSync(memory, 'x');
  const history = path.join(s.root, 'config/history.jsonl'), line = (n) => JSON.stringify({ display: `příkaz ${n}`, sessionId: id(n) });
  fs.writeFileSync(history, [line(1), line(2), 'not json', line(3), ''].join('\n'), { mode: 0o600 });

  const size = mine.reduce((sum, f) => sum + fs.statSync(f).size, 0);
  assert.deepEqual((await s.list()).map((x) => [x.id, x.size]), [[id(1), size], [id(2), others.reduce((sum, f) => sum + fs.statSync(f).size, 0)]]);
  assert.equal((await s.del(id(1))).status, 200);
  assert.deepEqual(mine.filter((f) => fs.existsSync(f)), []);
  assert.ok(!fs.existsSync(path.dirname(mine[2])), 'its folders are gone too');
  assert.deepEqual([...others, project, memory].filter((f) => !fs.existsSync(f)), []);
  assert.equal(fs.readFileSync(history, 'utf8'), [line(2), 'not json', ''].join('\n'));
  if (!WIN) assert.equal(fs.statSync(history).mode & 0o777, 0o600);
  assert.deepEqual((await s.list()).map((x) => x.id), [id(2)]);
});

test('deletes only the chosen parts, and the conversation can stay', async (t) => {
  const s = await setup(t), user = { type: 'user', cwd: s.dir };
  s.transcript(1, [user], 5); s.transcript(2, [user, { type: 'continued-in', continuedInSessionId: id(1) }], 7);
  s.agents([{ id: 'aaaa1111', sessionId: id(1), cwd: s.dir, kind: 'background', name: 'Job', state: 'done' }]);
  const [agents, superseded, backups, tasks, env, temp, outputs, title] = s.files(1), copy = [...s.files(2), s.transcriptOf(2)];
  const history = path.join(s.root, 'config/history.jsonl'), lines = [1, 2, 3].map((n) => JSON.stringify({ display: 'x', sessionId: id(n) }) + '\n');
  fs.writeFileSync(history, lines.join(''));
  const sum = (files) => files.reduce((n, f) => n + fs.statSync(f).size, 0), left = (files) => files.filter((f) => fs.existsSync(f));

  const parts = await s.parts(id(1));
  assert.deepEqual(parts, { chat: sum([s.transcriptOf(1), superseded, tasks, env, title]), agents: 100, outputs: 100, backups: 100, temp: 100, copy: sum(copy), prompts: lines[0].length + lines[1].length });
  assert.equal(Object.values(parts).reduce((a, b) => a + b) - parts.prompts, (await s.list())[0].size, 'the parts add up to the size in the list');

  for (const nothing of [[], ['toString', 'everything'], 'chat', undefined]) assert.equal((await s.del(id(1), nothing ?? null)).status, 400, String(nothing));
  assert.equal((await s.del(id(1), ['agents', 'outputs'])).status, 200);
  assert.deepEqual(left([agents, outputs]), []);
  const kept = [s.transcriptOf(1), superseded, backups, tasks, env, temp, title, ...copy];
  assert.deepEqual(left(kept), kept);
  assert.ok(!fs.existsSync(path.join(s.root, 'removed')), 'a chat that stays also stays in claude agents');
  assert.equal(fs.readFileSync(history, 'utf8'), lines.join(''));

  // The conversation takes along what only works with it, but not its prompts or the older copy.
  assert.equal((await s.del(id(1), ['chat'])).status, 200);
  assert.deepEqual(left([s.transcriptOf(1), superseded, backups, tasks, env, temp, title, path.dirname(title)]), []);
  assert.deepEqual(left(copy), copy);
  assert.equal(fs.readFileSync(history, 'utf8'), lines.join(''));
  assert.deepEqual((await s.list()).map((x) => x.id), [id(2)], 'the copy that stays is a chat of its own again');
});

test('a chat that went on by itself after its move to the background is not a copy to delete', async (t) => {
  const s = await setup(t), user = { type: 'user', cwd: s.dir };
  s.transcript(1, [user], 5);
  s.transcript(2, [user, { type: 'continued-in', continuedInSessionId: id(1) }, { type: 'user', cwd: s.dir }], 7);
  assert.deepEqual((await s.list()).map((x) => x.id), [id(1), id(2)]);
  assert.equal((await s.del(id(1))).status, 200);
  assert.ok(fs.existsSync(s.transcriptOf(2)));
});

test('never deletes a chat that is open, or that it does not know', async (t) => {
  const s = await setup(t), user = { type: 'user', cwd: s.dir };
  s.transcript(1, [user], 5); s.transcript(2, [user], 5); s.transcript(4, [user], 5);
  s.transcript(3, [user, { type: 'continued-in', continuedInSessionId: id(2) }], 7);
  s.agents([{ pid: 11, sessionId: id(1), cwd: s.dir, kind: 'interactive', status: 'idle' }]);
  assert.match((await s.del(id(1))).error, /still open/);
  // The window a chat was moved to the background from still holds the old copy; claude agents leaves it out.
  const claude = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)', 'claude'], { stdio: 'ignore' });
  t.after(() => claude.kill('SIGKILL'));
  fs.writeFileSync(path.join(s.root, 'config/sessions', `${claude.pid}.json`), JSON.stringify({ pid: claude.pid, sessionId: id(3) }));
  assert.match((await s.del(id(2))).error, /still open/);
  await s.open(id(4));
  assert.match((await s.del(id(4))).error, /still open/, 'its new window is on the way');
  for (const bad of [undefined, '', '../../x', id(3), id(9)]) assert.equal((await s.del(bad)).status, 400, String(bad));
  fs.writeFileSync(path.join(s.root, 'agents.json'), 'not json');
  assert.equal((await s.del(id(2))).status, 400, 'without the running list it could delete an open chat');
  assert.ok([1, 2, 3, 4].every((n) => fs.existsSync(s.transcriptOf(n))));
});

test('a background chat leaves through claude rm, and stays whole when that refuses', async (t) => {
  const s = await setup(t);
  s.transcript(1, [{ type: 'user', cwd: s.dir }], 5);
  s.agents([{ id: 'aaaa1111', sessionId: id(1), cwd: s.dir, kind: 'background', name: 'Job', state: 'done' }]);
  const files = s.files(1);
  fs.writeFileSync(path.join(s.root, 'refuse'), '');
  assert.match((await s.del(id(1))).error, /unpushed commits/);
  assert.ok([...files, s.transcriptOf(1)].every((f) => fs.existsSync(f)));
  fs.rmSync(path.join(s.root, 'refuse'));
  assert.equal((await s.del(id(1))).status, 200);
  assert.equal(fs.readFileSync(path.join(s.root, 'removed'), 'utf8'), 'aaaa1111\naaaa1111\n');
  assert.ok(!fs.existsSync(s.transcriptOf(1)));
});
