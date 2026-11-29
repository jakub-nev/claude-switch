# Smart Switching and a Livelier Window Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pick the switch target by "use it or lose it" plus weekly balancing, explain the pick everywhere, and add a reset timeline, countdowns, segmented meters and stub serials to the window.

**Architecture:** One pure function `pickNext` in `claude-switch.js` decides the target; `bestAccount` feeds it the accounts, and every caller (prompt hook, limit hook, plain `claude-switch`, `list`, `/api/usage`) goes through `bestAccount`. The window stops computing "next up" and reads `next` from `/api/usage`, then draws the new pieces from data it already has.

**Tech Stack:** Node.js 18+ (no dependencies), `node:test` and `node:assert`, a single-file HTML/CSS/JS page.

**Spec:** `docs/superpowers/specs/2026-11-29-smart-switching-design.md`

## Global Constraints

- Zero dependencies: no package.json, nothing to install. Tests run with `node --test test/`.
- Never switch more often than now: smart picking only changes where a due switch goes. The prompt hook still switches only when the pick's fullness is under `SWITCH_AT`.
- No new settings or toggles.
- Constants: comfortable = fullness ≤ `SWITCH_AT - 30`; pace slack = 15 points; week = 7 days; timeline span = 5 hours.
- Plain words. Reason copy (exact, with values filled in): `its session resets in 40 min with 55% left, so that room would otherwise go unused` / `its session hasn't started and it is furthest behind its weekly pace` / `it has the most room left (72% used)`.
- The window keeps the Nova-1 world: ice/teal, ink, one yellow only for the active account, pink only for limits/sign-in/destructive, Saira, square corners. Every existing feature and state stays.
- Commits: no Co-Authored-By line.

## Review Focus

- Usage unavailable for every account (offline, endpoint down): a due switch must still go to a non-resting account, as today (accounts with no usage count as 50% full in the fallback).
- A session `resetsAt` already in the past (the usage cache is up to 60 s old): that window has reset, so the account counts as "not started", never as expiring.
- An account with no weekly data: its weekly pace is 0, and it is neither favored nor skipped.
- Only one other account, and it is not comfortable: the fallback still returns it, and the caller decides (the prompt hook won't switch if it's at or over the threshold).
- Every other account resting, errored or full: `pickNext` returns `null`, and the limit hook's "every other account is limited" message still appears.

---

### Task 1: `pickNext` and its callers

**Files:**
- Modify: `claude-switch.js` (fullness/bestAccount block ~250-264, runHook ~314-318, preSwitch ~326-332, `/api/usage` ~459-461, `list` ~569-583, exports ~611)
- Create: `test/pick-next.test.js`

**Interfaces:**
- Produces: `pickNext(cands, { now, switchAt }) -> { n: string, f: number, why: string } | null`, where `cands` is `Array<{ name: string, usage: { session?: {pct, resetsAt}, week?: {pct, resetsAt}, error?: string } | undefined, limited: boolean }>` and `resetsAt` is ms or null. Exported from `claude-switch.js`.
- Produces: `bestAccount(exclude, usage = {})` keeps its signature and now returns `pickNext`'s result.
- Produces: `GET /api/usage` returns `{ usage, switchAt, next }`, where `next` is `bestAccount(activeName(), usage)`, so `{ n, f, why } | null`.

- [ ] **Step 1: Write the failing tests** in `test/pick-next.test.js` (`require('../claude-switch.js')`, fixed `now = Date.parse('2026-11-30T12:00:00Z')`, `switchAt: 90`, helpers `min(n) = now + n*60e3`, `days(n) = now + n*864e5`):
  - `soonest expiring session wins`: A session 45% resetting `min(40)`, week 30% resetting `days(4)`; B session 10% resetting `min(280)`, week 20% resetting `days(4)` → `n === 'A'`, `why === 'its session resets in 40 min with 55% left, so that room would otherwise go unused'`.
  - `in-progress beats not-started`: A in progress (20%, `min(200)`); C session `{pct:0, resetsAt:null}` → `'A'`.
  - `reserve picks furthest behind weekly pace`: C week 40% resetting `days(2)` (elapsed 5/7 → pace -31), D week 10% resetting `days(6)` (elapsed 1/7 → pace -4), both sessions unstarted → `'C'`, why `its session hasn't started and it is furthest behind its weekly pace`.
  - `ahead of weekly pace is skipped`: A session 30% resetting `min(30)` but week 70% resetting `days(6)` (pace +56); B session 20% resetting `min(250)`, week 10% resetting `days(6)` → `'B'`.
  - `fallback to most room`: A fullness 75, B fullness 70 (both above 60) → `'B'`, why `it has the most room left (70% used)`.
  - `expired reset counts as not started`: A session 50% with `resetsAt = now - 60e3` and B in progress 30% at `min(100)` → `'B'`.
  - `no usage anywhere still picks` (Review Focus): A and B with `usage: undefined` → returns one of them with `f === 50` and a fallback why.
  - `missing week data has pace 0` (Review Focus): A in progress with no `week` key, resetting `min(20)`, 20% → `'A'`.
  - `nothing eligible returns null` (Review Focus): A limited, B `{error:'x'}`, C session 100% → `null`.
  - `single uncomfortable account still returned` (Review Focus): only A at fullness 95 → `n === 'A'`, `f === 95`.

- [ ] **Step 2: Run and see them fail.** Run: `node --test test/` Expected: FAIL (`pickNext is not a function`).

- [ ] **Step 3: Implement `pickNext`** next to `fullness`, with constants `ROOM_MARGIN = 30`, `PACE_SLACK = 15`, `WEEK_MS = 7 * 864e5`, and helpers `weekPace(u, now)` (week pct minus elapsed share ×100, clamped elapsed 0..1, 0 when no week data) and `inTime(ms)` ("40 min", "3 h 10 min", "2 d 4 h"; under a minute: "1 min"). Order: drop limited / errored / fullness ≥ 100 (an account with no usage is kept at fullness 50); comfortable = fullness ≤ switchAt − 30, has usage, and pace ≤ +15; among comfortable, in-progress sessions (pct > 0 and resetsAt > now) by soonest reset, then the rest by lowest pace; otherwise fall back to lowest fullness, tie-broken by lowest pace. `fullness` must use the same `now` (add an optional `now` parameter, default `Date.now()`).

- [ ] **Step 4: Wire the callers.**
  - `bestAccount` builds `cands` from `accountNames()` minus `exclude` with `limited: isLimited(loadAccount(n), now)` and returns `pickNext(cands, { now, switchAt: SWITCH_AT })`.
  - preSwitch message: `claude-switch: "${act}" is at ${fullness(mine)}% of its limit. This prompt goes to "${best.n}": ${best.why}.`
  - runHook success message: `claude-switch: "${act}" hit its limit. Switched to "${next}" (${email}): ${why}. Type "continue" to resume.`
  - `/api/usage` adds `next`.
  - `list` prints `Next up: ${n} (${why})` after the accounts when there are 2 or more.
  - Export `pickNext`.

- [ ] **Step 5: Run the tests and a smoke check.** Run: `node --test test/` Expected: all pass. Run: `node claude-switch.js list --no-usage` Expected: the accounts print as before, with no crash.

- [ ] **Step 6: Commit** `test/pick-next.test.js claude-switch.js` with message `Pick the next account by expiring session room and weekly pace`.

### Task 2: Window: server-picked next up, countdowns, segmented meters, stub serials

**Files:**
- Modify: `ui.html`

**Interfaces:**
- Consumes: `/api/usage` → `{ usage, switchAt, next: {n, f, why} | null }` from Task 1.
- Produces: global `NEXT` (the `next` object or null); `rel(ms) -> string` ("in 42 min", "in 3 h 10 min", "in 2 d 4 h"); `.usage` carries `style="--at:${SWITCH_AT}%"`.

- [ ] **Step 1:** Delete the window's own `fullness` and `nextUp`. `refreshUsage` stores `NEXT = r.next`. `stateOf` shows "Next up" when `NEXT && a.name === NEXT.n && S.accounts.length > 2`, and the badge's `title` is `NEXT.why`.
- [ ] **Step 2:** Reset lines become `<span class="micro">Resets</span><span class="rel">${rel(t)}</span><span class="clock">${when(t)}</span>`, with the countdown at 16px/500 and the clock in small muted type.
- [ ] **Step 3:** Meter bars become 20 segments (a CSS mask: repeating gradient, 2px gaps), with a 2px ink notch at `--at` rising 3px above the bar. Pink stays at 80%+.
- [ ] **Step 4:** Every stub gets the `.code` barcode block, each offset with `style="background-position:0 ${i*7}px"`. Inactive ones are ink at `opacity:.28`; the active one stays solid on yellow.
- [ ] **Step 5: Verify in the mock** (Task 4's capture covers all states). Run the capture. Expected: no page errors, Saira loaded, and "Next up" on `personal` in the default scenario.
- [ ] **Step 6: Commit** `ui.html` with message `Window: countdowns, segmented meters, stub serials; next up comes from the server`.

### Task 3: Window: reset timeline

**Files:**
- Modify: `ui.html`

**Interfaces:**
- Consumes: `S.accounts`, `USAGE`, `NEXT`, `rel()` from Task 2.
- Produces: `timelineHtml() -> string`, rendered into `<section class="timeline" id="timeline" aria-label="Session resets">` placed between `.intro` and `<main>`, and re-rendered in `render()`.

- [ ] **Step 1:** Scale: the beaded rule spanning the content width, with ticks and micro-labels `Now`, `+1 h` … `+5 h`. A marker per account is a square key box (its 1–9 number) at `left: clamp((resetsAt - now) / 5h, 0, 1) * 100%`:
  - yellow for the active account, ink-filled for `NEXT.n`, pink outline for resting (at `limitedUntil`), plain ink outline otherwise;
  - markers less than 4% apart drop to a second row;
  - accounts whose session hasn't started, has no usage, or resets beyond 5 h go in a `Not started / later` slot at the right end of the scale.
  - Each marker is an `<li>` with `aria-label="${name}: session resets ${rel}"` (or `not started`).
- [ ] **Step 2:** Caption under the scale: `<span class="micro">Next up</span> ${NEXT.n} — ${NEXT.why}`, or `No other account has room right now.` when `NEXT` is null. Hidden when there are fewer than 2 accounts.
- [ ] **Step 3:** Below 640 px the end slot moves under the scale. Under reduced motion nothing animates (the timeline has no motion of its own).
- [ ] **Step 4: Verify** with the capture (Task 4). Expected: markers at the mock's reset times, no overlap at 1000 and 390 widths, and the caption naming `personal`.
- [ ] **Step 5: Commit** `ui.html` with message `Window: session reset timeline with the next-up reason`.

### Task 4: Verify, review, document, ship

**Files:**
- Modify: `DESIGN.md`, `.impeccable/design.json` (documenter, extend only), `docs/claude-switch-{dark,light}.png`, `README.md` (only if wording about choosing the account changes)
- Scratch (not committed): the scratchpad mock server returns `next` by calling the repo's `pickNext` on its synthetic accounts; the capture script adds a `timeline` check.

- [ ] **Step 1:** Run `node --test test/` and the full capture. Look at 1000 dark and light, 1440 and 390, and the states. Fix what one look shows.
- [ ] **Step 2:** Run `impeccable detect --json ui.html`. Expected: no findings beyond the recorded barcode exception.
- [ ] **Step 3:** Get a fresh `impeccable-finish-reviewer` pass on the extension, with the spec, the brief and the captures, and act on its disposition.
- [ ] **Step 4:** Have the `impeccable-documenter` add the timeline, segmented meter, countdown and stub serials to DESIGN.md (extend, don't rewrite). Re-shoot the README screenshots under new names `docs/claude-switch-2-{dark,light}.png` and embed their origin.
- [ ] **Step 5:** Install locally (`sh install.sh`), confirm the installed `ui.html` matches, then branch, PR (no Claude footer) and merge, as the user approved for the last redesign. Ask first if anything in the plan changed.
