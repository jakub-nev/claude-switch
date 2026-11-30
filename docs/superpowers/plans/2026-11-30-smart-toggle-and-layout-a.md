# Smart Pick Toggle, Layout A and Account Backgrounds Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a smart-pick on/off toggle, rebuild the window as layout A (hero over a per-account background photo, dark timeline band, wallet rows), and ship six account backgrounds.

**Architecture:** `pickNext` gains a `smart` option and `bestAccount` reads it from app state. The server serves `assets/bg/*.webp` and lists them in `/api/state`. `ui.html` swaps the card grid for rows and adds the hero; all behaviour code stays.

**Tech Stack:** Node.js 18+ (no dependencies), `node:test`, a single-file HTML/CSS/JS page, WebP images.

**Spec:** `docs/superpowers/specs/2026-11-30-smart-toggle-and-layout-a-design.md`

## Global Constraints

- Zero dependencies. Tests run with `node --test`.
- Smart pick defaults to on; the state key is `smartPick` (missing means on). Off means the most room left, with the reason `it has the most room left (N% used)`.
- Backgrounds: `assets/bg/bg-NN-name.webp`, six files. Account i in list order gets index i mod count. No network loads.
- Window default is 1000×760.
- Every existing feature, state and fix stays (see the spec's Constraints).
- Commits carry no Claude co-author line, and PRs no "Generated with Claude Code" footer (the user's standing preference).

## Review Focus

- A background file missing or the folder empty: the hero still renders on plain paper, with no broken image.
- A path-traversal or odd name on `/assets/bg/…`: 404, never a file outside the folder.
- Smart pick off with every other account resting or errored: `null`, and the "every other account is limited" message, as with smart on.
- Seven or more accounts: the backgrounds cycle and the rows stay usable.
- The add form opened in the slim row at narrow widths: it doesn't clip under the footer.

---

### Task 1: Smart pick toggle

**Files:** Modify `claude-switch.js` (pickNext, bestAccount, the `/api/smart` and `/api/state` routes, the `smart` CLI command, help), `README.md`. Test: `test/pick-next.test.js`.

**Interfaces:** Produces `pickNext(cands, { now, switchAt, smart = true })`; `GET /api/state` → `smartPick: boolean`; `POST /api/smart {on}`; `claude-switch smart on|off` prints `Smart pick: on|off`.

- [ ] Write failing tests:
  - `smart off picks most room`: A at 45% resetting in 40 min, B at 10% resetting in 280 min, `smart:false` → `'B'`, why `it has the most room left (10% used)`.
  - `smart off still skips limited and errored`: A limited, B `{error:'Login expired…'}` → `null`.
- [ ] Run `node --test` and watch them fail.
- [ ] Implement:
  - `smart:false` skips both comfortable tiers.
  - `bestAccount` passes `smart: appState().smartPick !== false`.
  - Add the route, the CLI command and the help line.
- [ ] Run `node --test`; all pass. Smoke-check `node claude-switch.js smart`.
- [ ] Commit.

### Task 2: Account backgrounds

**Files:** Create `assets/bg/bg-01-wingtip.webp` … `bg-06-nozzle.webp` (with their prompts embedded). Modify `claude-switch.js` (a static route, and `backgrounds` in `/api/state`). Test: `test/serve.test.js`.

**Interfaces:** `GET /assets/bg/<name>.webp` → 200 `image/webp`; `GET /api/state` → `backgrounds: string[]` (sorted file names).

- [ ] Write failing tests that start `node claude-switch.js serve <port>` with `CLAUDE_SWITCH_HOME` and `CLAUDE_CONFIG_DIR` in a temp dir:
  - `serves a background`: 200, `image/webp`.
  - `refuses traversal`: `/assets/bg/..%2Fclaude-switch.js` and `/assets/bg/x.png` → 404.
- [ ] Watch them fail, then implement the route (pattern `^/assets/bg/([a-z0-9-]+\.webp)$`, file must exist) and the list.
- [ ] Run `node --test`; all pass. Commit.

### Task 3: Layout A in the window

**Files:** Modify `ui.html` (CSS and markup for the top bar toggles, hero, slab timeline, rows, add row) and `claude-switch.js` (window size 1000×760). Test: DOM checks against the mock server (scratch, as before).

**Interfaces:** Consumes `S.smartPick`, `S.backgrounds`, `/api/smart`.

- [ ] Write the DOM checks and watch them fail:
  - the rows replace the cards
  - the active row has the yellow stub
  - the hero shows the active account and `bg-0(i+1)` for its index
  - the Smart pick toggle posts `/api/smart`
  - a missing background leaves no broken image
  - the add row opens the form in place
  - all earlier checks still pass (next up refresh, timeline labels and overlap, resign, empty, keys)
- [ ] Implement, keeping every behaviour function.
- [ ] Run the checks; all pass. Capture every state in light and dark at 1000, 1440 and 390, and fix what one look shows.
- [ ] Commit.

### Task 4: Finish

- [ ] Run the detector, then the finish (design) review and the whole-branch code review, and apply one fix pass.
- [ ] Have the documenter update DESIGN.md for layout A, the hero and the backgrounds (merge).
- [ ] Re-shoot the README screenshots as `docs/claude-switch-3-{dark,light}.png` and mention the toggle in the README.
- [ ] Install locally. Push, open the PR and merge once the user has confirmed the background set.
