#!/usr/bin/env node
// claude-switch: switch Claude Code between several Claude accounts.
// Unofficial community tool, not affiliated with Anthropic. Windows and Linux.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const http = require('http');
const crypto = require('crypto');
const { spawn, spawnSync, execFile } = require('child_process');

const IS_WIN = process.platform === 'win32';
const HOME = os.homedir();
const CONFIG_DIR = process.env.CLAUDE_CONFIG_DIR || path.join(HOME, '.claude');
const CRED_FILE = path.join(CONFIG_DIR, '.credentials.json');
const STATE_FILE = process.env.CLAUDE_CONFIG_DIR ? path.join(CONFIG_DIR, '.claude.json') : path.join(HOME, '.claude.json');
const SETTINGS_FILE = path.join(CONFIG_DIR, 'settings.json');
const STORE = process.env.CLAUDE_SWITCH_HOME || path.join(HOME, '.claude-accounts');
const PROFILES = path.join(STORE, 'profiles');
const APP_STATE = path.join(STORE, 'state.json');
const LIMIT_WINDOW_MS = 5 * 60 * 60 * 1000; // a limited account is skipped for 5 hours
const SELF = __filename;

// ---------- files ----------
const readJson = (f, fallback) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (fallback !== undefined) return fallback; throw e; } };
function writeJson(f, o) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const tmp = `${f}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(o, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, f);
}
const appState = () => readJson(APP_STATE, {});
const setAppState = (patch) => writeJson(APP_STATE, { ...appState(), ...patch });

class UserError extends Error {}
const fail = (msg) => { throw new UserError(msg); };
const validName = (n) => /^[A-Za-z0-9][A-Za-z0-9_.-]{0,31}$/.test(n || '');

// ---------- accounts ----------
const profilePath = (n) => path.join(PROFILES, `${n}.json`);
function accountNames() {
  if (!fs.existsSync(PROFILES)) return [];
  const names = fs.readdirSync(PROFILES).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
  const order = appState().order || [];
  return names.sort((a, b) => ((order.indexOf(a) + 1 || 1e9) - (order.indexOf(b) + 1 || 1e9)) || a.localeCompare(b));
}
const loadAccount = (n) => readJson(profilePath(n));
const saveAccount = (n, data) => writeJson(profilePath(n), data);

function liveLogin() {
  if (!fs.existsSync(CRED_FILE)) return null;
  const creds = readJson(CRED_FILE, null);
  if (!creds || !creds.claudeAiOauth) return null;
  return { credentials: creds, oauthAccount: readJson(STATE_FILE, {}).oauthAccount || null };
}
const uuidOf = (x) => x && x.oauthAccount && x.oauthAccount.accountUuid;

// The active account is tracked in our own state file: a running Claude session
// can rewrite ~/.claude.json, so its oauthAccount is only a fallback.
function activeName() {
  const names = accountNames();
  const s = appState().active;
  if (s && names.includes(s)) return s;
  const live = liveLogin();
  return live ? names.find((n) => uuidOf(loadAccount(n)) === uuidOf(live)) || null : null;
}

// Whether Claude Code's login is the active account's, as far as the local files can tell. A /login to another
// account changes it behind our back, and ~/.claude.json alone can't say (see above), so when unsure: no.
const refreshOf = (x) => x && x.credentials && x.credentials.claudeAiOauth && x.credentials.claudeAiOauth.refreshToken;
function liveIsActive(act, live) {
  const acc = loadAccount(act), rt = refreshOf(live);
  if (rt && rt === refreshOf(acc)) return true; // the very login we saved or put there
  if (rt && accountNames().some((n) => n !== act && refreshOf(loadAccount(n)) === rt)) return false; // another saved account's
  return !!uuidOf(live) && uuidOf(live) === uuidOf(acc); // renewed by Claude Code since
}

// Save the live tokens back into the active profile: Claude Code rotates refresh tokens, so the copy saved earlier
// may already be dead. Only when they are provably that account's: otherwise saving could overwrite the profile
// with another account's login. Returns whether they were saved.
function syncActive() {
  const act = activeName();
  const live = liveLogin();
  if (!act || !live || !liveIsActive(act, live)) return false;
  const acc = loadAccount(act), before = JSON.stringify(acc);
  acc.credentials = live.credentials;
  if (live.oauthAccount && uuidOf(live) === uuidOf(acc)) acc.oauthAccount = live.oauthAccount;
  if (JSON.stringify(acc) !== before) saveAccount(act, acc); // the hooks call this on every prompt and reply
  return true;
}

function switchTo(name) {
  if (!accountNames().includes(name)) fail(`No saved account "${name}".`);
  const from = activeName();
  // "Switching" to the active account puts its saved login back when Claude Code's isn't provably its own.
  if (syncActive() && from === name) return { name, changed: false };
  const acc = loadAccount(name);
  const rc = remoteSessions(); // Claude Code ends their Remote Control on the account change
  writeJson(CRED_FILE, acc.credentials);
  const st = readJson(STATE_FILE, {});
  st.oauthAccount = acc.oauthAccount;
  writeJson(STATE_FILE, st);
  setAppState({ active: name, switchedAt: Date.now() });
  return { name, changed: true, from, remote: reviveRemoteControl(rc) };
}

async function addAccount(name, email, { interactive = true } = {}) {
  if (!validName(name)) fail('Name: letters, digits, dot, dash or underscore, up to 32 characters.');
  if (email && !/^[^\s@]+@[^\s@]+$/.test(email)) fail('That email address does not look right.');
  syncActive();
  const rc = remoteSessions();
  const status = await new Promise((resolve) => {
    const p = spawn('claude', ['auth', 'login', ...(email ? ['--email', email] : [])], { stdio: interactive ? 'inherit' : 'ignore', shell: IS_WIN, windowsHide: true });
    p.on('exit', (code) => resolve(code));
    p.on('error', () => resolve(-1));
  });
  if (status !== 0) fail('Sign-in did not finish. Try again.');
  const live = liveLogin();
  if (!live || !uuidOf(live)) fail('Sign-in did not finish.');
  const dupe = accountNames().find((n) => n !== name && uuidOf(loadAccount(n)) === uuidOf(live));
  if (dupe) fail(`That account is already saved as "${dupe}".`);
  const prev = fs.existsSync(profilePath(name)) ? loadAccount(name) : {};
  saveAccount(name, { ...prev, credentials: live.credentials, oauthAccount: live.oauthAccount, limitedAt: null });
  setAppState({ active: name, switchedAt: Date.now(), order: [...new Set([...(appState().order || accountNames()), name])] });
  reviveRemoteControl(rc);
  return live.oauthAccount.emailAddress;
}

function saveCurrentAs(name) {
  if (!validName(name)) fail('Name: letters, digits, dot, dash or underscore, up to 32 characters.');
  const live = liveLogin();
  if (!live || !uuidOf(live)) fail('Claude Code is not signed in. Run `claude` and /login first.');
  const prev = fs.existsSync(profilePath(name)) ? loadAccount(name) : {};
  saveAccount(name, { ...prev, credentials: live.credentials, oauthAccount: live.oauthAccount });
  setAppState({ active: name, order: [...new Set([...(appState().order || accountNames()), name])] });
  return live.oauthAccount.emailAddress;
}

function removeAccount(name) {
  if (!accountNames().includes(name)) fail(`No saved account "${name}".`);
  fs.unlinkSync(profilePath(name));
  const s = appState();
  setAppState({ order: (s.order || []).filter((n) => n !== name), active: s.active === name ? null : s.active });
}

function renameAccount(from, to) {
  if (!validName(to)) fail('Name: letters, digits, dot, dash or underscore, up to 32 characters.');
  if (accountNames().includes(to)) fail(`"${to}" already exists.`);
  fs.renameSync(profilePath(from), profilePath(to));
  const s = appState();
  setAppState({ order: (s.order || []).map((n) => (n === from ? to : n)), active: s.active === from ? to : s.active });
}

function moveAccount(name, delta) {
  const order = accountNames();
  const i = order.indexOf(name), j = i + delta;
  if (i < 0 || j < 0 || j >= order.length) return;
  [order[i], order[j]] = [order[j], order[i]];
  setAppState({ order });
}

// limitedUntil is the real reset time when the usage endpoint gave one; limitedAt + 5h is the fallback guess.
const limitEnd = (acc) => acc.limitedUntil || (acc.limitedAt ? acc.limitedAt + LIMIT_WINDOW_MS : 0);
const isLimited = (acc, now = Date.now()) => limitEnd(acc) > now;
function nextAvailable(after) {
  const names = accountNames();
  const start = names.indexOf(after);
  for (let k = 1; k <= names.length; k++) {
    const n = names[(start + k) % names.length];
    if (n !== after && !isLimited(loadAccount(n))) return n;
  }
  return null;
}

function accountsView() {
  const act = activeName();
  return accountNames().map((n) => {
    const a = loadAccount(n);
    const o = a.oauthAccount || {};
    return {
      name: n,
      email: o.emailAddress || '',
      plan: planLabel(o),
      active: n === act,
      limitedUntil: isLimited(a) ? limitEnd(a) : null,
      limitExact: !!a.limitedUntil,
      browser: a.browser || null,
    };
  });
}
function planLabel(o) {
  const t = `${o.organizationType || ''} ${o.billingType || ''}`.toLowerCase();
  if (t.includes('max')) return 'Max';
  if (t.includes('pro')) return 'Pro';
  if (t.includes('team')) return 'Team';
  if (t.includes('enterprise')) return 'Enterprise';
  return '';
}

// ---------- usage limits ----------
// The same endpoint Claude Code's /usage screen reads. Read-only.
const USAGE_URL = 'https://api.anthropic.com/api/oauth/usage';
const TOKEN_URL = 'https://platform.claude.com/v1/oauth/token';
const CLIENT_ID = '9d1c250a-e61b-44d9-88ed-5944d1962f5e'; // Claude Code's public OAuth client
const fresh = (o) => o && o.accessToken && (!o.expiresAt || o.expiresAt > Date.now() + 60 * 1000);

async function accessTokenFor(name) {
  if (name === activeName()) {
    // Never refresh the active login ourselves: Claude Code does that, and two refreshers
    // racing on one rotating refresh token can sign the account out.
    const o = (liveLogin() || {}).credentials?.claudeAiOauth;
    return fresh(o) ? o.accessToken : null;
  }
  const acc = loadAccount(name);
  const o = acc.credentials && acc.credentials.claudeAiOauth;
  if (!o) return null;
  if (fresh(o)) return o.accessToken;
  if (!o.refreshToken) return null;
  const r = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ grant_type: 'refresh_token', refresh_token: o.refreshToken, client_id: CLIENT_ID, scope: (o.scopes || []).join(' ') }),
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw new UserError('Signed out. Sign in to this account again.');
  const j = await r.json();
  const now = loadAccount(name); // re-read, then save the rotated tokens straight away
  const no = now.credentials.claudeAiOauth;
  no.accessToken = j.access_token;
  if (j.refresh_token) no.refreshToken = j.refresh_token;
  if (j.expires_in) no.expiresAt = Date.now() + j.expires_in * 1000;
  if (j.scope) no.scopes = j.scope.split(' ');
  saveAccount(name, now);
  if (activeName() === name) writeJson(CRED_FILE, now.credentials); // switched while we refreshed
  return no.accessToken;
}

const window_ = (w) => (w && typeof w.utilization === 'number' ? { pct: Math.round(w.utilization), resetsAt: w.resets_at ? Date.parse(w.resets_at) : null } : null);
async function fetchUsage(name) {
  const live = name === activeName() && liveLogin();
  if (live && !liveIsActive(name, live)) {
    // Its numbers would be whichever account that login is (a /login to another one showed its numbers under this name).
    return { error: 'Claude Code was signed in outside claude-switch, so it may be on another account. Switch to the account it should use.', loginChanged: true };
  }
  const token = await accessTokenFor(name);
  if (!token) return { error: name === activeName() ? 'Open Claude Code once to refresh this login.' : 'No login saved.' };
  const r = await fetch(USAGE_URL, { headers: { Authorization: `Bearer ${token}`, 'anthropic-beta': 'oauth-2025-04-20' }, signal: AbortSignal.timeout(10000) });
  if (r.status === 401) return { error: 'Login expired. Sign in to this account again.' };
  if (!r.ok) return { error: `Usage not available right now (HTTP ${r.status}).`, unknown: true };
  const j = await r.json();
  return { session: window_(j.five_hour), week: window_(j.seven_day), at: Date.now() };
}
async function allUsage() {
  const out = {};
  await Promise.all(accountNames().map(async (n) => {
    try { out[n] = await fetchUsage(n); } catch (e) { out[n] = e instanceof UserError ? { error: e.message } : { error: 'Usage not available right now.', unknown: true }; }
  }));
  writeJson(USAGE_CACHE, { at: Date.now(), data: out });
  const now = Date.now();
  for (const n of Object.keys(out)) {
    const acc = loadAccount(n), end = limitEndFromUsage(acc, out[n], now);
    if (end === null || end === acc.limitedUntil) continue;
    saveAccount(n, end ? { ...acc, limitedUntil: end } : { ...acc, limitedAt: null, limitedUntil: null });
  }
  return out;
}
// Shared between the window, the CLI and the hooks so a prompt never waits on the network twice a minute.
const USAGE_CACHE = path.join(STORE, 'usage.json');
async function cachedUsage(maxAgeMs = 60 * 1000) {
  const c = readJson(USAGE_CACHE, null);
  if (c && Date.now() - c.at < maxAgeMs) return c.data;
  return allUsage();
}

// How full an account is: the fuller of its two windows. Unknown counts as half full.
const fullness = (u, now = Date.now()) => {
  const ws = [u && u.session, u && u.week].filter((w) => w && typeof w.pct === 'number' && !(w.resetsAt && w.resetsAt < now));
  return ws.length ? Math.max(...ws.map((w) => w.pct)) : 50;
};
const SWITCH_AT = Number(process.env.CLAUDE_SWITCH_AT) || 90; // percent of a limit
const ROOM_MARGIN = 30; // a target must sit this many points under the switch threshold to count as comfortable
const PACE_SLACK = 15; // points an account may run ahead of its weekly pace and still be used early
const WEEK_MS = 7 * 864e5;
// How far ahead of an even weekly burn an account is: week % used minus the share of the week gone by.
function weekPace(u, now) {
  const w = u && u.week;
  if (!w || typeof w.pct !== 'number' || !w.resetsAt) return 0;
  const elapsed = Math.min(1, Math.max(0, 1 - (w.resetsAt - now) / WEEK_MS));
  return w.pct - elapsed * 100;
}
// "40 min", "3 h 10 min", "2 d 4 h".
function inTime(ms) {
  const m = Math.max(1, Math.round(ms / 60e3));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
  return h % 24 ? `${Math.floor(h / 24)} d ${h % 24} h` : `${Math.floor(h / 24)} d`;
}
// Where a due switch should go. Use it or lose it: a running session whose room resets soonest goes first,
// accounts that haven't started a session wait in reserve, and none of them may be far ahead of its weekly pace.
// Falls back to the most room left. Pure, so the hooks, the CLI and the window all agree.
function pickNext(cands, { now, switchAt, smart = true }) {
  // Usage counts as known only when it reports a window. A failed check (endpoint down, rate-limited)
  // is unknown usage, not a reason to skip the account; a signed-out account is skipped.
  const known = (u) => u && !u.error && [u.session, u.week].some((w) => w && typeof w.pct === 'number');
  const live = cands
    .filter((c) => !c.limited && !(c.usage && c.usage.error && !c.usage.unknown))
    .map((c) => { const u = known(c.usage) ? c.usage : undefined; return { ...c, usage: u, f: fullness(u, now), pace: weekPace(u, now) }; })
    .filter((c) => c.f < 100);
  if (!live.length) return null;
  // A session with a reset still ahead is running, even at 0%: its room comes back at that time either way.
  const running = (c) => { const s = c.usage && c.usage.session; return s && typeof s.pct === 'number' && s.resetsAt > now ? s : null; };
  // Smart pick off: skip straight to the plain rule, the most room left.
  const comfy = smart ? live.filter((c) => c.usage && c.f <= switchAt - ROOM_MARGIN && c.pace <= PACE_SLACK) : [];
  const soon = comfy.filter(running).sort((a, b) => running(a).resetsAt - running(b).resetsAt)[0];
  if (soon) {
    const s = running(soon);
    return { n: soon.name, f: soon.f, why: `its session resets in ${inTime(s.resetsAt - now)} with ${100 - s.pct}% left, so that room would otherwise go unused` };
  }
  const reserve = comfy.sort((a, b) => a.pace - b.pace)[0];
  if (reserve) {
    const w = reserve.usage.week;
    return { n: reserve.name, f: reserve.f, why: w && typeof w.pct === 'number' && w.resetsAt ? "its session hasn't started and it is furthest behind its weekly pace" : "its session hasn't started yet" };
  }
  const most = live.sort((a, b) => a.f - b.f || a.pace - b.pace)[0];
  return { n: most.name, f: most.f, why: most.usage ? `it has the most room left (${most.f}% used)` : "its usage isn't known right now, and no other account is known to have more room" };
}
// Where a due switch from `exclude` goes, or null when no other account is usable.
function bestAccount(exclude, usage = {}) {
  const now = Date.now();
  const cands = accountNames().filter((n) => n !== exclude).map((n) => ({ name: n, usage: usage[n], limited: isLimited(loadAccount(n), now) }));
  return pickNext(cands, { now, switchAt: SWITCH_AT, smart: appState().smartPick !== false });
}
// The reset time of whichever window is full, so a limited account is skipped exactly as long as needed.
function fullUntil(u) {
  const full = [u && u.session, u && u.week].filter((w) => w && w.pct >= 100 && w.resetsAt);
  return full.length ? Math.max(...full.map((w) => w.resetsAt)) : null;
}
// When a limited account is back, read from usage fetched after the limit hit: the end of a full window,
// else the reset of the session that was running when it hit; 0 once that session has rolled over (free);
// null when the usage can't tell. A limit stored while the check failed is only a guess (limitedAt + 5 h).
function limitEndFromUsage(acc, u, now) {
  if (!acc.limitedAt || !u || u.error) return null;
  const full = fullUntil(u);
  if (full > now) return full;
  const s = u.session;
  if (s && typeof s.pct === 'number' && s.resetsAt > now && s.resetsAt <= acc.limitedAt + LIMIT_WINDOW_MS) return s.resetsAt;
  return 0;
}

// ---------- auto-switch (Claude Code hooks) ----------
const HOOK_MARK = 'claude-switch.js" hook';
function hookCommand() { return `node "${SELF}" hook`; }
// StopFailure: a reply cut off by a limit. UserPromptSubmit: before each prompt, once the active account is nearly full.
// Stop: after each reply. A limit reached mid-reply now ends the reply normally (a short grace, then a summary),
// so StopFailure doesn't fire, and in a long run of tool calls no prompt comes until you type one.
const HOOK_EVENTS = { StopFailure: { matcher: 'rate_limit', timeout: 30 }, UserPromptSubmit: { timeout: 20 }, Stop: { timeout: 20 } };
const hasHook = (s, ev) => ((s.hooks && s.hooks[ev]) || []).some((g) => (g.hooks || []).some((h) => String(h.command).includes(HOOK_MARK)));
const autoSwitchEnabled = () => hasHook(readJson(SETTINGS_FILE, {}), 'StopFailure');
function setAutoSwitch(on) {
  const s = readJson(SETTINGS_FILE, {});
  s.hooks = s.hooks || {};
  for (const [ev, { matcher, timeout }] of Object.entries(HOOK_EVENTS)) {
    const groups = (s.hooks[ev] || [])
      .map((g) => ({ ...g, hooks: (g.hooks || []).filter((h) => !String(h.command).includes(HOOK_MARK)) }))
      .filter((g) => g.hooks.length);
    if (on) groups.push({ ...(matcher && { matcher }), hooks: [{ type: 'command', command: hookCommand(), timeout }] });
    if (groups.length) s.hooks[ev] = groups; else delete s.hooks[ev];
  }
  if (!Object.keys(s.hooks).length) delete s.hooks;
  writeJson(SETTINGS_FILE, s);
}

async function runHook() {
  let input = {};
  try { input = JSON.parse(await readStdin()); } catch {}
  // Save a login Claude Code renewed within minutes, not only at the next switch. Then the guard knows it by its
  // tokens, even if ~/.claude.json goes stale later.
  try { syncActive(); } catch {}
  const act = activeName();
  if (!act) return;
  if (input.hook_event_name === 'UserPromptSubmit' || input.hook_event_name === 'Stop') return preSwitch(act, input.hook_event_name);
  if (input.error && input.error !== 'rate_limit') return;
  // Several sessions can hit the same limit at once; only the first one switches.
  if (Date.now() - (appState().autoSwitchedAt || 0) < 60 * 1000) {
    return say(`claude-switch: already switched to "${act}". Type "continue" to resume.`);
  }
  const acc = loadAccount(act);
  acc.limitedAt = Date.now();
  acc.limitedUntil = null;
  try { acc.limitedUntil = limitEndFromUsage(acc, await fetchUsage(act), acc.limitedAt) || null; } catch {}
  saveAccount(act, acc);
  let usage = {};
  try { usage = await cachedUsage(); } catch {}
  const pick = bestAccount(act, usage);
  if (!pick) return say(`claude-switch: "${act}" hit its limit and every other account is limited too.`);
  const next = pick.n;
  const r = switchTo(next);
  setAppState({ autoSwitchedAt: Date.now() });
  say(`claude-switch: "${act}" hit its limit. Switched to "${next}" (${loadAccount(next).oauthAccount.emailAddress}): ${pick.why}. Type "continue" to resume.${remoteNote(r)}`);
}
// Runs before every prompt and after every reply while auto-switch is on. Silent unless it switches.
async function preSwitch(act, event) {
  if (Date.now() - (appState().autoSwitchedAt || 0) < 60 * 1000) return;
  let usage;
  try { usage = await cachedUsage(); } catch { return; }
  const mine = usage[act];
  if (!mine || mine.error || fullness(mine) < SWITCH_AT) return;
  const best = bestAccount(act, usage);
  if (!best || best.f >= SWITCH_AT) return; // nowhere better to go: keep going until the real limit
  const r = switchTo(best.n);
  setAppState({ autoSwitchedAt: Date.now() });
  if (fullUntil(mine)) { const a = loadAccount(act); a.limitedAt = Date.now(); a.limitedUntil = fullUntil(mine); saveAccount(act, a); }
  say(`claude-switch: "${act}" is at ${fullness(mine)}% of its limit. ${event === 'Stop' ? 'Your next prompt' : 'This prompt'} goes to "${best.n}": ${best.why}.${remoteNote(r)}`);
}
function say(msg) {
  process.stdout.write(JSON.stringify({ systemMessage: msg }) + '\n');
  process.stderr.write(msg + '\n');
}
function readStdin() {
  return new Promise((res) => {
    if (process.stdin.isTTY) return res('');
    let d = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => (d += c));
    process.stdin.on('end', () => res(d));
    setTimeout(() => res(d), 3000).unref(); // a fallback only: must not keep the hook (and the prompt) waiting
  });
}

// ---------- browsers ----------
const BROWSERS = IS_WIN ? [
  { id: 'chrome', name: 'Chrome', exe: ['Google/Chrome/Application/chrome.exe'], data: 'Google/Chrome/User Data' },
  { id: 'edge', name: 'Edge', exe: ['Microsoft/Edge/Application/msedge.exe'], data: 'Microsoft/Edge/User Data' },
  { id: 'brave', name: 'Brave', exe: ['BraveSoftware/Brave-Browser/Application/brave.exe'], data: 'BraveSoftware/Brave-Browser/User Data' },
  { id: 'vivaldi', name: 'Vivaldi', exe: ['Vivaldi/Application/vivaldi.exe'], data: 'Vivaldi/User Data' },
  { id: 'chromium', name: 'Chromium', exe: ['Chromium/Application/chrome.exe'], data: 'Chromium/User Data' },
] : [
  // app: how the browser starts the name it gives an --app window (see appWindowClass). Brave and Chrome checked on GNOME
  // Wayland; Edge from the names its own shortcuts use. Unknown for the others, so they get no name.
  { id: 'chrome', name: 'Chrome', bin: ['google-chrome', 'google-chrome-stable'], data: '.config/google-chrome', app: 'chrome' },
  { id: 'chromium', name: 'Chromium', bin: ['chromium', 'chromium-browser'], data: '.config/chromium' },
  { id: 'brave', name: 'Brave', bin: ['brave-browser', 'brave'], data: '.config/BraveSoftware/Brave-Browser', app: 'brave' },
  { id: 'edge', name: 'Edge', bin: ['microsoft-edge', 'microsoft-edge-stable'], data: '.config/microsoft-edge', app: 'msedge' },
  { id: 'vivaldi', name: 'Vivaldi', bin: ['vivaldi', 'vivaldi-stable'], data: '.config/vivaldi' },
];
function findBrowserExe(b) {
  if (IS_WIN) {
    const roots = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean);
    for (const r of roots) for (const e of b.exe) { const p = path.join(r, e); if (fs.existsSync(p)) return p; }
    return null;
  }
  for (const bin of b.bin) { const r = spawnSync('which', [bin], { encoding: 'utf8' }); if (r.status === 0) return r.stdout.trim(); }
  return null;
}
function detectBrowsers() {
  const out = [];
  for (const b of BROWSERS) {
    const exe = findBrowserExe(b);
    if (!exe) continue;
    const dataDir = IS_WIN ? path.join(process.env.LOCALAPPDATA || '', b.data) : path.join(HOME, b.data);
    const cache = (readJson(path.join(dataDir, 'Local State'), {}).profile || {}).info_cache || {};
    const profiles = Object.entries(cache).map(([dir, p]) => ({ dir, name: p.name || dir, user: p.user_name || '' }))
      .sort((x, y) => (x.dir === 'Default' ? -1 : y.dir === 'Default' ? 1 : x.dir.localeCompare(y.dir, undefined, { numeric: true })));
    out.push({ id: b.id, name: b.name, app: b.app, exe, profiles: profiles.length ? profiles : [{ dir: 'Default', name: 'Default', user: '' }] });
  }
  return out;
}
function nextFreeProfileDir(b) {
  const used = new Set(b.profiles.map((p) => p.dir));
  for (let i = 1; ; i++) if (!used.has(`Profile ${i}`)) return `Profile ${i}`;
}
function openBrowserProfile(browserId, dir, url) {
  const b = detectBrowsers().find((x) => x.id === browserId);
  if (!b) fail(`Browser "${browserId}" not found.`);
  spawn(b.exe, [`--profile-directory=${dir}`, ...(url ? [url] : [])], { detached: true, stdio: 'ignore' }).unref();
}
function openAccountBrowser(name) {
  const a = loadAccount(name);
  if (!a.browser) return false;
  openBrowserProfile(a.browser.id, a.browser.dir);
  return true;
}

// ---------- Claude Code sessions & projects ----------
function recentProjects(limit = 8) {
  const projects = Object.keys(readJson(STATE_FILE, {}).projects || {});
  const dir = path.join(CONFIG_DIR, 'projects');
  const mtime = (p) => {
    try { return fs.statSync(path.join(dir, p.replace(/[^A-Za-z0-9]/g, '-'))).mtimeMs; } catch { return 0; }
  };
  return projects.filter((p) => fs.existsSync(p)).map((p) => ({ path: p, at: mtime(p) }))
    .sort((a, b) => b.at - a.at).slice(0, limit).map((p) => p.path);
}
function continueIn(dir) {
  if (!dir || !fs.existsSync(dir)) fail('That folder no longer exists.');
  setAppState({ lastProject: dir });
  if (!openTerminal(dir, ['claude', '--continue'])) fail('No terminal emulator found. Run `claude --continue` in that folder yourself.');
}
// A new terminal window in dir running cmd (plain words only), as [program, args], or null when none is found.
// x-terminal-emulator usually links to a real terminal, whose own flags are used (Ptyxis has no -e).
const TERMINALS = {
  ptyxis: (d) => ['--new-window', '-d', d, '--'],
  'gnome-terminal': (d) => [`--working-directory=${d}`, '--'],
  konsole: (d) => ['--workdir', d, '-e'],
  xterm: () => ['-e'],
};
const onPath = (bin) => spawnSync(IS_WIN ? 'where' : 'which', [bin], { windowsHide: true }).status === 0;
function terminalCommand(dir, cmd) {
  // Through the user's interactive shell, for the PATH a terminal they open has: nvm's node is only on it
  // after ~/.bashrc, and without node every hook in that session fails with exit 127.
  if (!IS_WIN) cmd = [process.env.SHELL || '/bin/sh', '-ic', `exec ${cmd.join(' ')}`];
  // CLAUDE_SWITCH_TERMINAL: a program started in dir with the command as its arguments (tests, terminals not listed here)
  if (process.env.CLAUDE_SWITCH_TERMINAL) return [process.env.CLAUDE_SWITCH_TERMINAL, cmd];
  if (IS_WIN) return onPath('wt') ? ['wt', ['-d', dir, 'cmd', '/k', cmd.join(' ')]] : ['cmd', ['/c', 'start', '"claude"', '/d', dir, 'cmd', '/k', cmd.join(' ')]];
  let xt = null;
  try { xt = fs.realpathSync(spawnSync('which', ['x-terminal-emulator'], { encoding: 'utf8' }).stdout.trim()); } catch {}
  for (const name of [xt && path.basename(xt), ...Object.keys(TERMINALS)]) {
    if (name && TERMINALS[name] && onPath(name)) return [name, [...TERMINALS[name](dir), ...cmd]];
  }
  return xt ? ['x-terminal-emulator', ['-e', ...cmd]] : null;
}
function openTerminal(dir, cmd) {
  const t = terminalCommand(dir, cmd);
  if (t) spawn(t[0], t[1], { cwd: dir, detached: true, stdio: 'ignore', windowsHide: true }).unref();
  return !!t;
}

// ---------- Remote Control across a switch ----------
// Claude Code ends Remote Control when the signed-in account changes: a remote session belongs to one
// claude.ai account. So after a switch, each session that had it on gets it back on the new account once
// its current reply is done: /remote-control typed into it when it runs in tmux, otherwise the same
// conversation reopened in a new window with --remote-control (the old window's Claude is closed).
const SESSIONS_DIR = path.join(CONFIG_DIR, 'sessions');
const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RC_WAIT_MS = 6 * 3600e3; // a long reply, or Remote Control that only notices the change late
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function isAlive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }
// Pids get reused, so a registry entry counts only while its pid still runs Claude.
function isClaude(pid) {
  if (!isAlive(pid)) return false;
  try { return /claude/i.test(fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8')); } catch { return true; } // no /proc (Windows)
}
const sessionEntry = (pid) => readJson(path.join(SESSIONS_DIR, `${pid}.json`), null);
// Every running Claude in Claude Code's own session registry.
function runningEntries() {
  let files = [];
  try { files = fs.readdirSync(SESSIONS_DIR).filter((f) => /^\d+\.json$/.test(f)); } catch { return []; }
  return files.map((f) => readJson(path.join(SESSIONS_DIR, f), null)).filter((e) => e && Number.isInteger(e.pid) && isClaude(e.pid));
}
// Running interactive Claude Code sessions with Remote Control on.
function remoteSessions() {
  return runningEntries()
    .filter((e) => e.kind === 'interactive' && typeof e.bridgeSessionId === 'string' && SESSION_ID.test(e.sessionId || '') && typeof e.cwd === 'string')
    .map((e) => ({ pid: e.pid, sessionId: e.sessionId, cwd: e.cwd, bridge: e.bridgeSessionId }));
}
// Hands the waiting to a background helper, so a switch (or a hook) returns at once.
// On unless turned off (claude-switch remote off, or the window's Keep Remote Control toggle).
const remoteFollow = () => appState().remoteFollow !== false;
function reviveRemoteControl(sessions) {
  if (!sessions.length || !remoteFollow()) return 0;
  spawn(process.execPath, [SELF, 'rc-revive', JSON.stringify(sessions)], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  return sessions.length;
}
const remoteNote = (r) => (r && r.remote ? ` Remote Control ends with the account change; it comes back on "${r.name}" once the current reply is done.` : '');
// The tmux pane a process runs in, read from its environment (Linux).
function tmuxPane(pid) {
  let env;
  try { env = fs.readFileSync(`/proc/${pid}/environ`, 'utf8').split('\0'); } catch { return null; }
  const get = (k) => (env.find((e) => e.startsWith(`${k}=`)) || '').slice(k.length + 1);
  const socket = get('TMUX').split(',')[0], pane = get('TMUX_PANE');
  return socket && /^%\d+$/.test(pane) ? { socket, pane } : null;
}
// Closes a Claude session the way closing its window does (SIGHUP), then SIGTERM. True once it is gone.
async function stopClaude(pid) {
  for (const sig of ['SIGHUP', 'SIGTERM']) {
    try { process.kill(pid, sig); } catch (e) { if (e.code === 'ESRCH') return true; continue; } // Windows has no SIGHUP
    for (let i = 0; i < 40 && isAlive(pid); i++) await sleep(250);
    if (!isAlive(pid)) return true;
  }
  return false;
}
// Closes a running Claude and continues its conversation in a new window. Returns what went wrong, or ''.
async function moveSession(s, args = []) {
  if (!fs.existsSync(s.cwd)) return 'its folder is gone';
  const term = terminalCommand(s.cwd, ['claude', '--resume', s.sessionId, ...args]);
  if (!term) return 'no terminal emulator found';
  if (!await stopClaude(s.pid)) return 'its Claude did not close';
  spawn(term[0], term[1], { cwd: s.cwd, detached: true, stdio: 'ignore', windowsHide: true }).unref();
  return '';
}
async function restoreRemoteControl(s, tmux) {
  if (tmux) {
    const send = (...keys) => spawnSync('tmux', ['-S', tmux.socket, 'send-keys', '-t', tmux.pane, ...keys], { stdio: 'ignore' }).status === 0;
    return send('-l', '/remote-control') && send('Enter') ? 'typed /remote-control into its tmux pane' : 'could not reach its tmux pane; left as is';
  }
  const problem = await moveSession(s, ['--remote-control']);
  return problem ? `${problem}; left as is` : 'reopened in a new window with Remote Control';
}
// Background helper: waits until Claude Code has ended each session's Remote Control and the session is
// free (idle for tmux, since keys are typed; not mid-reply for a reopen), then brings it back.
async function rcRevive(list) {
  const dir = path.join(STORE, 'remote-control');
  fs.mkdirSync(dir, { recursive: true });
  const log = (m) => { try { fs.appendFileSync(path.join(dir, 'log.txt'), `${new Date().toISOString()} ${m}\n`); } catch {} };
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.claim') && Date.now() - fs.statSync(path.join(dir, f)).mtimeMs > 86400e3) fs.rmSync(path.join(dir, f), { force: true });
  // Two switches in a row start two helpers; only one may act on a given Remote Control session.
  const claim = (s) => { try { fs.closeSync(fs.openSync(path.join(dir, `${s.pid}-${crypto.createHash('sha1').update(s.bridge).digest('hex').slice(0, 12)}.claim`), 'wx')); return true; } catch { return false; } };
  const start = Date.now();
  let todo = list.filter((s) => s && Number.isInteger(s.pid) && SESSION_ID.test(s.sessionId) && typeof s.cwd === 'string' && typeof s.bridge === 'string');
  while (todo.length) {
    if (!remoteFollow()) return log(`turned off; stopped waiting for ${todo.length} session(s)`);
    const waiting = [];
    for (const s of todo) {
      const tag = `${s.sessionId.slice(0, 8)} in ${s.cwd}`;
      const now = sessionEntry(s.pid);
      if (!now || now.sessionId !== s.sessionId || !isClaude(s.pid)) { log(`${tag}: closed; nothing to do`); continue; }
      const timedOut = Date.now() - start > RC_WAIT_MS;
      if (typeof now.bridgeSessionId === 'string') {
        if (now.bridgeSessionId !== s.bridge) log(`${tag}: Remote Control is already back on`);
        else if (timedOut) log(`${tag}: Remote Control stayed on; left alone`);
        else waiting.push(s);
        continue;
      }
      const tmux = IS_WIN ? null : tmuxPane(s.pid);
      const free = tmux ? (now.status || 'idle') === 'idle' : now.status !== 'busy';
      if (!free) { if (timedOut) log(`${tag}: still busy after ${RC_WAIT_MS / 3600e3} h; left alone`); else waiting.push(s); continue; }
      if (!claim(s)) continue;
      try { log(`${tag}: ${await restoreRemoteControl(s, tmux)}`); } catch (e) { log(`${tag}: ${e.message}`); }
    }
    todo = waiting;
    if (todo.length) await sleep(1000);
  }
}

// ---------- the Sessions list ----------
// Running chats (and finished background ones) as Claude Code itself reports them.
function agentSessions() {
  return new Promise((resolve, reject) => {
    execFile('claude', ['agents', '--json', '--all'], { timeout: 10000, shell: IS_WIN, windowsHide: true }, (err, out) => {
      try { if (err) throw err; resolve(JSON.parse(out).filter((e) => SESSION_ID.test(e.sessionId || '') && typeof e.cwd === 'string')); }
      catch { reject(new UserError('Could not list the running chats with "claude agents --json". Claude Code may need an update.')); }
    });
  });
}
const isLive = (e) => !!e.pid || e.state === 'working' || e.state === 'blocked';
// What a transcript says about its chat, from its first and last 64 KB: some run to gigabytes.
function readTranscript(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const size = fs.fstatSync(fd).size, n = Math.min(size, 64 * 1024);
    const entries = [0, size - n].flatMap((at) => {
      const b = Buffer.alloc(n);
      fs.readSync(fd, b, 0, n, at);
      return b.toString('utf8').split('\n').map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter((e) => e && e.type); // null: cut off
    });
    const last = (k) => (entries.findLast((e) => e[k]) || {})[k];
    const moved = entries.findLast((e) => e.type === 'continued-in' || e.type === 'user' || e.type === 'assistant');
    return {
      name: String(last('customTitle') || last('aiTitle') || last('lastPrompt') || 'Untitled').slice(0, 200),
      dir: (entries.find((e) => e.cwd) || {}).cwd,
      sdk: /^sdk/.test((entries.find((e) => e.entrypoint) || {}).entrypoint), // started with claude -p; Claude Code's own picker leaves it out too
      next: moved && moved.continuedInSessionId, // it went on in the background as a copy, and nothing was said here since
    };
  } finally { fs.closeSync(fd); }
}
// Every file and folder on this computer named after a chat's id, by id: its transcript and tool outputs in projects/,
// file backups, task lists and so on beside it, and its temporary files.
// shortcut: misses scratch folders Claude Code numbers instead (s/<number> in its temp folder); add them once it says whose they are.
function sessionPaths() {
  const list = (d) => { try { return fs.readdirSync(d).map((f) => path.join(d, f)); } catch { return []; } };
  const tmp = path.join(process.env.CLAUDE_CODE_TMPDIR || os.tmpdir(), IS_WIN ? 'claude' : `claude-${process.getuid()}`);
  const found = new Map();
  for (const f of [...list(CONFIG_DIR), ...list(path.join(CONFIG_DIR, 'projects')), ...list(tmp)].flatMap(list)) {
    const id = path.basename(f).slice(0, 36);
    if (SESSION_ID.test(id)) found.set(id, [...(found.get(id) || []), f]);
  }
  return found;
}
function sizeOf(p) {
  try { const s = fs.lstatSync(p); return s.isDirectory() ? fs.readdirSync(p).reduce((sum, f) => sum + sizeOf(path.join(p, f)), 0) : s.size; } catch { return 0; }
}
const transcripts = new Map(); // file → what it said, kept until it changes
// Saved chats, newest first, each with everything that belongs to it. An old copy of a chat that went on in the
// background belongs to that chat. paths are in the order to delete them: a chat's own transcript last.
function savedSessions() {
  const chats = new Map();
  for (const [id, all] of sessionPaths()) {
    const isTranscript = (p) => path.basename(p) === `${id}.jsonl`, file = all.find(isTranscript);
    if (!file) continue;
    try {
      const at = fs.statSync(file).mtimeMs;
      if ((transcripts.get(file) || {}).at !== at) transcripts.set(file, { at, ...readTranscript(file) });
      chats.set(id, { id, ...transcripts.get(file), paths: all.sort((a, b) => isTranscript(a) - isTranscript(b)) });
    } catch {}
  }
  const copiesOf = (c) => [...chats.values()].filter((o) => o.next === c.id).flatMap((o) => [...copiesOf(o), o]);
  return [...chats.values()].filter((c) => c.dir && !c.sdk && !chats.has(c.next)).sort((a, b) => b.at - a.at).map((c) => {
    const copies = copiesOf(c);
    return { id: c.id, name: c.name, dir: c.dir, at: c.at, paths: c.paths, copyIds: copies.map((x) => x.id), copyPaths: copies.flatMap((x) => x.paths) };
  });
}
// The parts of a chat that can go while the conversation stays usable. The rest (chat) is the conversation itself with
// its name, task list and settings, and takes all of these along except the older copy.
function sessionParts(s) {
  const parts = { agents: [], outputs: [], backups: [], temp: [], copy: s.copyPaths };
  for (const p of s.paths) {
    const kind = p.startsWith(CONFIG_DIR + path.sep) ? path.relative(CONFIG_DIR, p).split(path.sep)[0] : 'temp';
    if (kind === 'temp') parts.temp.push(p);
    else if (kind === 'file-history') parts.backups.push(p);
    else if (kind === 'uploads' || kind === 'image-cache') parts.outputs.push(p);
    else if (kind === 'projects' && path.basename(p) === s.id) {
      for (const [dir, part] of [['subagents', 'agents'], ['tool-results', 'outputs']]) if (fs.existsSync(path.join(p, dir))) parts[part].push(path.join(p, dir));
    }
  }
  return parts;
}
const sizeOfAll = (paths) => paths.reduce((sum, p) => sum + sizeOf(p), 0);
function sessionPartSizes(id) {
  const s = savedSession(id), sizes = Object.entries(sessionParts(s)).map(([key, paths]) => ({ key, size: sizeOfAll(paths) }));
  const own = sizes.reduce((sum, x) => sum + (x.key === 'copy' ? 0 : x.size), 0);
  const isPrompt = promptOf([id, ...s.copyIds]);
  let prompts = 0;
  try { prompts = fs.readFileSync(HISTORY_FILE, 'latin1').split('\n').filter(isPrompt).reduce((sum, l) => sum + l.length + 1, 0); } catch {} // no history yet
  return [{ key: 'chat', size: sizeOfAll(s.paths) - own }, ...sizes, { key: 'prompts', size: prompts }].filter((x) => x.size);
}
// Every running chat, then the saved ones, newest first. open: what the button does, null when the chat has to stay where it is.
async function sessionsView() {
  const agents = await agentSessions();
  const live = agents.filter(isLive), liveIds = new Set(live.map((e) => e.sessionId));
  const jobs = new Map(agents.filter((e) => e.id).map((e) => [e.sessionId, e]));
  return [
    ...live.map((e) => {
      const state = e.status === 'waiting' || e.state === 'blocked' ? 'waiting' : e.status === 'busy' || e.state === 'working' ? 'busy' : 'idle';
      return { id: e.sessionId, name: e.name || 'Untitled', dir: e.cwd, state, open: e.id ? 'attach' : state === 'idle' ? 'move' : null };
    }),
    ...savedSessions().filter((s) => !liveIds.has(s.id)).map(({ id, name, dir, at, paths, copyPaths }) => {
      const job = jobs.get(id);
      return { id, name: (job && job.name) || name, dir, at, size: sizeOfAll([...paths, ...copyPaths]), state: null, open: job ? 'attach' : 'resume' };
    }),
  ];
}
const savedSession = (id) => savedSessions().find((s) => s.id === id) || fail('This chat is no longer saved.');
const jobId = (e) => (/^[\w-]+$/.test(e.id) ? e.id : fail('Unknown chat.')); // it goes into a shell command
const justOpened = new Map(); // a new Claude takes a few seconds to show up as running
const isJustOpened = (id) => Date.now() - (justOpened.get(id) || 0) < 10000;
async function openSession(id) {
  if (!SESSION_ID.test(id || '')) fail('Unknown chat.');
  if (isJustOpened(id)) fail('This chat was just opened. Its window is on the way.');
  justOpened.set(id, Date.now());
  try {
    const e = (await agentSessions()).find((x) => x.sessionId === id);
    if (e && !e.id) {
      if (e.status !== 'idle') fail('This chat is still working or waiting for you in its own window. Finish there first.');
      const rc = sessionEntry(e.pid), problem = await moveSession(e, rc && typeof rc.bridgeSessionId === 'string' ? ['--remote-control'] : []);
      return problem && fail(`Could not move this chat: ${problem}.`);
    }
    const dir = e ? e.cwd : savedSession(id).dir;
    if (!fs.existsSync(dir)) fail('That folder no longer exists.');
    if (!openTerminal(dir, e ? ['claude', 'attach', jobId(e)] : ['claude', '--resume', id])) fail('No terminal emulator found.');
  } catch (err) { justOpened.delete(id); throw err; }
}
// The chats' prompts, out of the history behind the up arrow. latin1 keeps every other line byte for byte.
const HISTORY_FILE = path.join(CONFIG_DIR, 'history.jsonl');
const promptOf = (ids) => (line) => { try { return ids.includes(JSON.parse(line).sessionId); } catch { return false; } };
function forgetPrompts(ids) {
  const isPrompt = promptOf(ids);
  let file;
  try { file = fs.realpathSync(HISTORY_FILE); } catch { return; } // no history yet
  for (;;) {
    const { size, mode } = fs.statSync(file), before = fs.readFileSync(file, 'latin1'), tmp = `${file}.${process.pid}.tmp`;
    const after = before.split('\n').filter((l) => !isPrompt(l)).join('\n');
    if (after === before) return;
    fs.writeFileSync(tmp, after, { encoding: 'latin1', mode });
    if (fs.statSync(file).size === size) return fs.renameSync(tmp, file); // else a running Claude just added a prompt: again
  }
}
// For good: there is no trash to take it back from. The project's own files and its memory stay.
// chosen: 'chat', 'prompts' and the keys of sessionParts.
async function deleteSession(id, chosen) {
  if (!SESSION_ID.test(id || '')) fail('Unknown chat.');
  const agents = await agentSessions(), s = savedSession(id), parts = sessionParts(s), ids = [id, ...s.copyIds];
  const has = (key) => Array.isArray(chosen) && chosen.includes(key);
  if (!['chat', 'prompts', ...Object.keys(parts)].some(has)) fail('Choose what to delete.');
  const open = [...agents.filter(isLive), ...runningEntries()].map((e) => e.sessionId);
  if (ids.some((x) => open.includes(x) || isJustOpened(x))) fail('This chat is still open. Close it first, then delete it.');
  // Claude Code drops a background chat from its own list, and refuses when its worktree holds unpushed work.
  const gone = [...(has('copy') ? s.copyIds : []), ...(has('chat') ? [id] : [])];
  for (const job of agents.filter((e) => e.id && gone.includes(e.sessionId))) {
    await new Promise((resolve, reject) => execFile('claude', ['rm', jobId(job)], { timeout: 30000, shell: IS_WIN, windowsHide: true },
      (err, out, errOut) => (err ? reject(new UserError(`Nothing was deleted. Claude Code kept this chat: ${(errOut || out || err.message).trim()}`)) : resolve())));
  }
  if (has('prompts')) forgetPrompts(ids);
  const own = has('chat') ? s.paths : Object.keys(parts).filter((key) => key !== 'copy' && has(key)).flatMap((key) => parts[key]);
  for (const p of [...(has('copy') ? s.copyPaths : []), ...own]) await fs.promises.rm(p, { recursive: true, force: true });
}

// ---------- UI server ----------
// The account backgrounds that ship in assets/bg; account i in list order shows number i mod count.
function listBackgrounds() {
  try { return fs.readdirSync(path.join(__dirname, 'assets', 'bg')).filter((f) => /^[a-z0-9-]+\.webp$/.test(f)).sort(); } catch { return []; }
}
// The window's look: 'pass' (default) or 'orbit'. Anything else reads as pass.
const uiDesign = () => (appState().design === 'orbit' ? 'orbit' : 'pass');
function startUi({ open = true, port = 0 } = {}) {
  const token = crypto.randomBytes(16).toString('hex');
  const code = codeStamp();
  const html = fs.readFileSync(path.join(__dirname, 'ui.html'), 'utf8');
  let idle = 0; // 5-second checks in a row without a sign of the window
  let held = 0; // open /api/alive requests, one per open window
  let usageInFlight = null;
  // Linux: the top-bar icon (tray.py) lives as long as this window server. It exits when its stdin closes, so it
  // goes with the server even if the server is killed.
  const topBarOk = process.platform === 'linux' && spawnSync('python3', ['-c', 'from gi.repository import Gio']).status === 0;
  let tray = null;
  const syncTray = () => {
    const want = topBarOk && appState().topBar !== false;
    if (want && !tray) {
      const t = spawn('python3', [path.join(__dirname, 'tray.py'), process.execPath, __filename], { stdio: ['pipe', 'ignore', 'ignore'] });
      t.stdin.on('error', () => {});
      t.on('error', () => { if (tray === t) tray = null; }).on('exit', () => { if (tray === t) tray = null; });
      tray = t;
    } else if (!want && tray) { tray.kill(); tray = null; }
  };
  syncTray();
  const usageRoute = async (maxAgeMs) => {
    if (!usageInFlight) usageInFlight = cachedUsage(maxAgeMs).finally(() => { usageInFlight = null; });
    const usage = await usageInFlight;
    return { usage, switchAt: SWITCH_AT, next: bestAccount(activeName(), usage) };
  };
  const routes = {
    'GET /api/state': () => {
      // The pick follows every switch, rename or removal right away; it reads the shared usage cache, never the network.
      const c = readJson(USAGE_CACHE, null);
      return {
        accounts: accountsView(), autoSwitch: autoSwitchEnabled(),
        projects: recentProjects(), lastProject: appState().lastProject || null, browsers: detectBrowsers().map(({ exe, ...b }) => b),
        platform: process.platform, next: c ? bestAccount(activeName(), c.data) : null, smartPick: appState().smartPick !== false,
        backgrounds: listBackgrounds(), design: uiDesign(), remoteFollow: remoteFollow(),
        topBar: topBarOk ? appState().topBar !== false : null, // null: no top-bar icon on this system
      };
    },
    'POST /api/switch': (b) => { const r = switchTo(b.name); if (b.openBrowser) openAccountBrowser(b.name); return r; },
    'POST /api/continue': (b) => { if (b.name) switchTo(b.name); continueIn(b.dir); return {}; },
    'GET /api/sessions': async () => ({ sessions: await sessionsView() }),
    'POST /api/open-session': async (b) => { await openSession(b.id); return {}; },
    'POST /api/session-parts': (b) => ({ parts: sessionPartSizes(b.id) }),
    'POST /api/delete-session': async (b) => { await deleteSession(b.id, b.parts); return {}; },
    'POST /api/add': async (b) => ({ email: await addAccount(b.name, b.email, { interactive: false }) }),
    'POST /api/remove': (b) => (removeAccount(b.name), {}),
    'POST /api/rename': (b) => (renameAccount(b.name, b.to), {}),
    'POST /api/move': (b) => (moveAccount(b.name, b.delta), {}),
    'POST /api/auto': (b) => (setAutoSwitch(!!b.on), {}),
    'POST /api/smart': (b) => (setAppState({ smartPick: !!b.on }), {}),
    'POST /api/remote': (b) => (setAppState({ remoteFollow: !!b.on }), {}),
    'POST /api/topbar': (b) => (setAppState({ topBar: !!b.on }), syncTray(), {}),
    'POST /api/design': (b) => (setAppState({ design: b.design === 'orbit' ? 'orbit' : 'pass' }), {}),
    'POST /api/clear-limit': (b) => { const a = loadAccount(b.name); a.limitedAt = null; a.limitedUntil = null; saveAccount(b.name, a); return {}; },
    'GET /api/usage': () => usageRoute(),
    'POST /api/usage': () => usageRoute(0), // the refresh button: skip the minute-long cache
    'POST /api/browser': (b) => {
      const a = loadAccount(b.name);
      if (b.create) {
        const br = detectBrowsers().find((x) => x.id === b.id);
        if (!br) fail('Browser not found.');
        b.dir = nextFreeProfileDir(br);
        openBrowserProfile(b.id, b.dir, 'https://claude.ai/chrome');
      }
      a.browser = b.id ? { id: b.id, dir: b.dir } : null;
      saveAccount(b.name, a);
      return { dir: b.dir };
    },
    'POST /api/open-browser': (b) => (openAccountBrowser(b.name) || fail('No browser profile paired with this account.'), {}),
    'POST /api/ping': () => ({}),
  };
  const server = http.createServer(async (req, res) => {
    const send = (code, body, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); };
    const url = new URL(req.url, 'http://x');
    if (req.method === 'GET' && url.pathname === '/') {
      if (url.searchParams.get('t') !== token) return send(403, 'Open claude-switch from its own launcher.', 'text/plain');
      return send(200, html.replace('__TOKEN__', token).replace('__DESIGN__', uiDesign()), 'text/html; charset=utf-8');
    }
    const font = req.method === 'GET' && url.pathname.match(/^\/assets\/fonts\/([a-z0-9-]+\.woff2)$/);
    if (font) {
      const f = path.join(__dirname, 'assets', 'fonts', font[1]);
      if (!fs.existsSync(f)) return send(404, '');
      res.writeHead(200, { 'Content-Type': 'font/woff2', 'Cache-Control': 'max-age=86400' });
      return res.end(fs.readFileSync(f));
    }
    const bg = req.method === 'GET' && url.pathname.match(/^\/assets\/bg\/([a-z0-9-]+\.webp)$/);
    if (bg) {
      const f = path.join(__dirname, 'assets', 'bg', bg[1]);
      if (!fs.existsSync(f)) return send(404, '');
      res.writeHead(200, { 'Content-Type': 'image/webp', 'Cache-Control': 'max-age=86400' });
      return res.end(fs.readFileSync(f));
    }
    // Anything else under /assets/ is a missing file, not a forbidden API call.
    if (req.method === 'GET' && url.pathname.startsWith('/assets/')) return send(404, '');
    if (req.headers['x-token'] !== token) return send(403, '{"error":"forbidden"}');
    // The page holds this open for as long as the window is. Pings alone let the server quit under a minimized
    // window: the browser slows its timers to once a minute.
    if (req.method === 'GET' && url.pathname === '/api/alive') {
      held++;
      res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
      res.flushHeaders();
      return res.on('close', () => { held--; idle = 0; });
    }
    const fn = routes[`${req.method} ${url.pathname}`];
    if (!fn) return send(404, '{"error":"not found"}');
    idle = 0;
    let body = '';
    for await (const c of req) body += c;
    try { send(200, JSON.stringify(await fn(body ? JSON.parse(body) : {}) || {})); }
    catch (e) { send(e instanceof UserError ? 400 : 500, JSON.stringify({ error: e.message })); }
    finally { idle = 0; }
  });
  server.listen(port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${server.address().port}/?t=${token}`;
    writeJson(path.join(STORE, 'ui.json'), { url, pid: process.pid, code });
    console.log(`claude-switch window: ${url}`);
    if (open) openAppWindow(url);
  });
  // Close when the window has been gone for about 30 s. Counted in checks, not by the clock: sleep drops the window's
  // connection and moves the clock on by hours, and the window needs a few seconds after it to come back.
  setInterval(() => { if (held) idle = 0; else if (++idle > 6) process.exit(0); }, 5000).unref();
}
const APP_BROWSERS = ['edge', 'chrome', 'brave', 'chromium', 'vivaldi'];
const appBrowser = () => detectBrowsers().sort((a, b) => APP_BROWSERS.indexOf(a.id) - APP_BROWSERS.indexOf(b.id))[0];
// On Linux the window's app_id / WM_CLASS is "<app>-<host>__<path>-<profile>" (no port). install.sh puts it in the
// app-menu entry as StartupWMClass, so the taskbar shows the window with claude-switch's icon instead of the browser's.
// shortcut: read at install time; installing a browser that comes earlier in APP_BROWSERS needs ./install.sh again.
function appWindowClass() {
  const b = appBrowser();
  return b && b.app ? `${b.app}-127.0.0.1__-Default` : '';
}
function openAppWindow(url) {
  const b = appBrowser();
  if (b) {
    // Always the Default profile, so the window's name above doesn't change with the last-used profile.
    spawn(b.exe, [`--app=${url}`, '--profile-directory=Default', '--window-size=1000,760'], { detached: true, stdio: 'ignore' }).unref();
  } else if (IS_WIN) {
    spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  } else {
    spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
  }
}
// The installed code's version: a window server reads ui.html once and keeps its code, so it stamps ui.json with this.
const codeStamp = () => ['claude-switch.js', 'ui.html'].map((f) => fs.statSync(path.join(__dirname, f)).mtimeMs).join('-');
// Reuse a window server that is already running, unless it runs code from before an update: then replace it (its
// windows say to reopen). Its top-bar icon goes with it.
async function ui() {
  const info = readJson(path.join(STORE, 'ui.json'), null);
  if (info) {
    const alive = await new Promise((res) => {
      const t = new URL(info.url).searchParams.get('t');
      const r = http.request(new URL('/api/ping', info.url), { method: 'POST', headers: { 'x-token': t }, timeout: 800 }, (x) => res(x.statusCode === 200));
      r.on('error', () => res(false)); r.on('timeout', () => { r.destroy(); res(false); }); r.end();
    });
    if (alive && info.code === codeStamp()) return openAppWindow(info.url);
    if (alive) try { process.kill(info.pid); } catch {}
  }
  startUi();
}

// ---------- CLI ----------
const HELP = `claude-switch: switch Claude Code between your Claude accounts

  claude-switch                     switch to the next-up account (shown by list)
  claude-switch <name> [-c]         switch to <name>; -c reopens Claude with --continue here
  claude-switch add <name> [email]  sign in to an account and save it
  claude-switch save <name>         save the account Claude Code is signed in to now
  claude-switch list                show accounts (* active, ~ limited)
  claude-switch remove <name>       forget an account
  claude-switch rename <old> <new>
  claude-switch smart on|off        smart pick: use session room that would expire soonest (on, default)
                                    or simply the account with the most room left (off)
  claude-switch auto on|off         switch automatically near a usage limit (before each prompt)
                                    and when one is hit
  claude-switch remote on|off       after a switch, bring Remote Control back on the new account
                                    in sessions that had it on (on, default)
  claude-switch ui                  open the app window
  claude-switch browser <name>      open the browser profile paired with <name>
`;
async function main(argv) {
  const cont = argv.includes('-c');
  const [cmd, a1, a2] = argv.filter((x) => x !== '-c');
  const names = accountNames();
  // Auto-switch turned on before the Stop hook existed gets it on the next run (a hook, the tray, the window).
  if (autoSwitchEnabled() && !hasHook(readJson(SETTINGS_FILE, {}), 'Stop')) setAutoSwitch(true);
  switch (cmd) {
    case 'help': case '-h': case '--help': return console.log(HELP);
    case 'hook': return runHook();
    case 'rc-revive': { let list = []; try { list = JSON.parse(a1); } catch {} return rcRevive(Array.isArray(list) ? list : []); }
    case 'ui': return ui();
    case 'serve': return startUi({ open: false, port: Number(a1) || 0 });
    case 'add': { if (!a1) fail('usage: claude-switch add <name> [email]'); const e = await addAccount(a1, a2); return console.log(`Saved ${e} as "${a1}".`); }
    case 'save': { if (!a1) fail('usage: claude-switch save <name>'); const e = saveCurrentAs(a1); return console.log(`Saved ${e} as "${a1}".`); }
    case 'remove': removeAccount(a1); return console.log(`Removed "${a1}".`);
    case 'rename': renameAccount(a1, a2); return console.log(`Renamed "${a1}" to "${a2}".`);
    case 'smart': {
      if (a1 === 'on' || a1 === 'off') setAppState({ smartPick: a1 === 'on' });
      return console.log(`Smart pick: ${appState().smartPick !== false ? 'on' : 'off'}`);
    }
    case 'remote': {
      if (a1 === 'on' || a1 === 'off') setAppState({ remoteFollow: a1 === 'on' });
      return console.log(`Remote Control after a switch: ${remoteFollow() ? 'on' : 'off'}`);
    }
    case 'auto': {
      if (a1 === 'on' || a1 === 'off') setAutoSwitch(a1 === 'on');
      return console.log(`Automatic switching: ${autoSwitchEnabled() ? "on" : "off"}`);
    }
    case 'browser': if (!openAccountBrowser(a1)) fail(`No browser profile paired with "${a1}". Pair one in the app window.`); return;
    case 'list': {
      if (a1 === '--json') {
        // For the tray: usage from the shared cache only, so it never waits on the network; numbers over 5 minutes old are left out.
        const c = readJson(USAGE_CACHE, null);
        return console.log(JSON.stringify({ accounts: accountsView(), autoSwitch: autoSwitchEnabled(), usage: c && Date.now() - c.at < 5 * 60e3 ? c.data : {} }));
      }
      if (!names.length) return console.log('No accounts saved yet. Run: claude-switch add <name>');
      const usage = argv.includes('--no-usage') ? {} : await allUsage();
      const hm = (t) => new Date(t).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });
      const w = (label, x) => (x ? `${label} ${String(x.pct).padStart(3)}%${x.resetsAt ? ` (resets ${hm(x.resetsAt)})` : ''}` : '');
      for (const a of accountsView()) {
        const flag = a.active ? '*' : a.limitedUntil ? '~' : ' ';
        const u = usage[a.name] || {};
        const lim = a.limitedUntil ? `  resting, back ${a.limitExact ? 'at' : 'by'} ${hm(a.limitedUntil)}` : '';
        console.log(`${flag} ${a.name.padEnd(12)} ${a.email}${a.plan ? `  (${a.plan})` : ''}${lim}`);
        if (u.error) console.log(`    ${u.error}`);
        else if (u.session || u.week) console.log(`    ${[w('session', u.session), w('week', u.week)].filter(Boolean).join('   ')}`);
      }
      // Without fetched usage the pick would only guess, so say nothing then.
      const next = names.length > 1 && !argv.includes('--no-usage') && bestAccount(activeName(), usage);
      if (next) console.log(`Next up: ${next.n} (${next.why})`);
      return;
    }
  }
  // switch
  let target = cmd;
  if (!target) {
    if (names.length < 2) fail('Save at least two accounts first: claude-switch add <name>');
    const act = activeName();
    let usage = {};
    try { usage = await cachedUsage(); } catch {}
    target = (bestAccount(act, usage) || {}).n || nextAvailable(act) || names[(names.indexOf(act) + 1) % names.length];
  }
  const r = switchTo(target);
  const acc = loadAccount(target);
  console.log(r.changed ? `Switched to "${target}" (${acc.oauthAccount.emailAddress}).${remoteNote(r)}` : `Already on "${target}".`);
  if (acc.browser && r.changed) openAccountBrowser(target);
  if (cont) {
    const p = spawnSync('claude', ['--continue'], { stdio: 'inherit', shell: IS_WIN });
    process.exitCode = p.status ?? 0;
  }
}

if (require.main === module) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e instanceof UserError ? e.message : e.stack);
    process.exit(1);
  });
}
module.exports = { accountsView, switchTo, nextAvailable, activeName, pickNext, limitEndFromUsage, appWindowClass };
