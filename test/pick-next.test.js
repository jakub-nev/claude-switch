'use strict';
// Run with: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const { pickNext } = require('../claude-switch.js');

const now = Date.parse('2026-11-30T12:00:00Z');
const min = (n) => now + n * 60e3;
const days = (n) => now + n * 864e5;
const opts = { now, switchAt: 90 };
const acc = (name, session, week, extra = {}) => ({ name, limited: false, usage: { ...(session && { session }), ...(week && { week }) }, ...extra });

test('soonest expiring session wins', () => {
  const r = pickNext([
    acc('A', { pct: 45, resetsAt: min(40) }, { pct: 30, resetsAt: days(4) }),
    acc('B', { pct: 10, resetsAt: min(280) }, { pct: 20, resetsAt: days(4) }),
  ], opts);
  assert.equal(r.n, 'A');
  assert.equal(r.why, 'its session resets in 40 min with 55% left, so that room would otherwise go unused');
});

test('in-progress beats not-started', () => {
  const r = pickNext([
    acc('C', { pct: 0, resetsAt: null }),
    acc('A', { pct: 20, resetsAt: min(200) }),
  ], opts);
  assert.equal(r.n, 'A');
});

test('reserve picks furthest behind weekly pace', () => {
  const r = pickNext([
    acc('D', { pct: 0, resetsAt: null }, { pct: 10, resetsAt: days(6) }),
    acc('C', { pct: 0, resetsAt: null }, { pct: 40, resetsAt: days(2) }),
  ], opts);
  assert.equal(r.n, 'C');
  assert.equal(r.why, "its session hasn't started and it is furthest behind its weekly pace");
});

test('ahead of weekly pace is skipped', () => {
  const r = pickNext([
    acc('A', { pct: 30, resetsAt: min(30) }, { pct: 50, resetsAt: days(6) }),
    acc('B', { pct: 20, resetsAt: min(250) }, { pct: 10, resetsAt: days(6) }),
  ], opts);
  assert.equal(r.n, 'B');
});

test('fallback to most room', () => {
  const r = pickNext([
    acc('A', { pct: 75, resetsAt: min(60) }),
    acc('B', { pct: 70, resetsAt: min(200) }),
  ], opts);
  assert.equal(r.n, 'B');
  assert.equal(r.why, 'it has the most room left (70% used)');
});

test('expired reset counts as not started', () => {
  const r = pickNext([
    acc('A', { pct: 50, resetsAt: now - 60e3 }),
    acc('B', { pct: 30, resetsAt: min(100) }),
  ], opts);
  assert.equal(r.n, 'B');
});

test('no usage anywhere still picks', () => {
  const r = pickNext([
    { name: 'A', usage: undefined, limited: false },
    { name: 'B', usage: undefined, limited: false },
  ], opts);
  assert.ok(['A', 'B'].includes(r.n));
  assert.equal(r.f, 50);
  assert.match(r.why, /isn't known/);
});

test('usage endpoint down still picks', () => {
  const down = { error: 'Usage not available right now (HTTP 503).', unknown: true };
  const r = pickNext([{ name: 'A', usage: down, limited: false }, { name: 'B', usage: down, limited: false }], opts);
  assert.ok(r && ['A', 'B'].includes(r.n));
  assert.match(r.why, /isn't known/);
});

test('signed-out account is skipped', () => {
  const r = pickNext([
    { name: 'A', usage: { error: 'Login expired. Sign in to this account again.' }, limited: false },
    acc('B', { pct: 70, resetsAt: min(100) }),
  ], opts);
  assert.equal(r.n, 'B');
});

test('no windows reported is not a known pace', () => {
  const r = pickNext([{ name: 'X', usage: {}, limited: false }], opts);
  assert.equal(r.n, 'X');
  assert.match(r.why, /isn't known/);
});

test('0% session with a future reset counts as running', () => {
  const r = pickNext([
    acc('A', { pct: 0, resetsAt: min(30) }, { pct: 10, resetsAt: days(6) }),
    acc('B', { pct: 20, resetsAt: min(200) }, { pct: 10, resetsAt: days(6) }),
  ], opts);
  assert.equal(r.n, 'A');
  assert.equal(r.why, 'its session resets in 30 min with 100% left, so that room would otherwise go unused');
});

test('missing week data has pace 0', () => {
  const r = pickNext([
    acc('A', { pct: 20, resetsAt: min(20) }),
    acc('B', { pct: 10, resetsAt: min(100) }, { pct: 10, resetsAt: days(6) }),
  ], opts);
  assert.equal(r.n, 'A');
});

test('nothing eligible returns null', () => {
  const r = pickNext([
    acc('A', { pct: 10, resetsAt: min(100) }, null, { limited: true }),
    { name: 'B', usage: { error: 'x' }, limited: false },
    acc('C', { pct: 100, resetsAt: min(100) }),
  ], opts);
  assert.equal(r, null);
});

test('single uncomfortable account still returned', () => {
  const r = pickNext([acc('A', { pct: 95, resetsAt: min(100) })], opts);
  assert.equal(r.n, 'A');
  assert.equal(r.f, 95);
});

test('smart off picks most room', () => {
  const r = pickNext([
    acc('A', { pct: 45, resetsAt: min(40) }, { pct: 30, resetsAt: days(4) }),
    acc('B', { pct: 10, resetsAt: min(280) }, { pct: 20, resetsAt: days(4) }),
  ], { ...opts, smart: false });
  assert.equal(r.n, 'B');
  assert.equal(r.why, 'it has the most room left (20% used)');
});

test('smart off still skips limited and errored', () => {
  const r = pickNext([
    acc('A', { pct: 10, resetsAt: min(100) }, null, { limited: true }),
    { name: 'B', usage: { error: 'Login expired. Sign in to this account again.' }, limited: false },
  ], { ...opts, smart: false });
  assert.equal(r, null);
});
