---
version: 1
slug: "ui-html"
primary_target: "ui.html"
related_targets: []
---

Scope: the claude-switch app window (ui.html), the one screen of the app. Mode: Operate.
Audience/job: a Claude Code user who just hit a usage limit and wants another account working in seconds; also compares how much room each account has left, adds accounts, pairs browser profiles, toggles automatic switching.
Constraints: unofficial, no Anthropic marks; keyboard operable (1–9 switch); light and dark follow the system; plain words (Switch, Active, Available, Resting), no switchboard metaphor; usage numbers come only from the /usage endpoint.

## Direction contract
THESIS: Every account is a column with the same anatomy, side by side at equal weight, so session and week usage compare at a glance and one click switches. Refuses metaphor and ornament: no switchboard, no avatar list, no dashboard chrome.
OWN-WORLD: Vercel/Linear-grade neutrals. Dark: near-black ground, slightly lifted cards, hairline borders. Light: off-white ground, white cards, light hairlines. One blue accent, only for the active account, keyboard focus and the on state of the switch; primary buttons are monochrome (text-colored fill); amber for resting and meters at 80%+, red for errors and full meters. Geist for all interface text with tabular figures; Geist Mono for paths and key caps. Standard buttons, selects, switch, popover menu.
STORY: the user sees which account is active, how much of its session and week each account has used and when each resets, switches with one click or 1–9, and can reopen Claude with --continue in a recent folder.
FIRST VIEWPORT: 56px top bar (mark, name, unofficial note, Add account); title row "Accounts" with its count, the one-line hint and the Switch automatically switch at right; equal-width account cards in an auto-fill grid (name, email · plan, state badge, Session and Week meters with reset times, browser profile, full-width Switch button carrying its 1–9 key), dashed Add account tile last; sticky bottom bar with the Claude Code session status and Reopen Claude in.
FORM: Canon, the category standard played straight, pinned by the user (modern, minimal; Raycast, Linear, Vercel as references), seed:48d0edcc3fe64cd7. Signature move: on a switch the active ring moves from the old card to the new one (view transition).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
