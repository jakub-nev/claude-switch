---
version: 1
slug: "ui-html"
primary_target: "ui.html"
related_targets: []
---

Scope: the claude-switch app window (ui.html), the one screen of the app. Mode: Operate.
Audience/job: a Claude Code user who just hit a usage limit and wants another account working in seconds; also compares how much room each account has left, adds accounts, pairs browser profiles, toggles automatic switching.
Constraints: unofficial, no Anthropic marks; keyboard operable (1–9 switch); light and dark follow the system; plain words (Switch, Active, Available, Next up, Resting, Sign-in needed); usage numbers come only from the /usage endpoint. The visual reference is the user's pinned Dribbble shot "Nova-1 / Identity" (Creative Mints): its palette, type character and spec-sheet grammar only, never its marks, names, badges or text.

## Direction contract
THESIS: The window reads like a race pass / technical spec sheet: each account is a pass in a row of equal columns, its usage set as big squared numerals, so room left compares at a glance and one click switches. Refuses the generic grey settings card.
OWN-WORLD: Ice-blue paper ground with passes in a deeper teal ticket stock (light), or a visibly teal ink ground with lighter teal passes (dark); ink text; one electric yellow reserved for the active account, as the active pass's stub; a rare signal pink for limits and sign-in problems. Each pass ends in a stub behind a dashed perforation, holding its square key box; the active stub is yellow with the word Active set vertically and an authored barcode-style block. Squared geometric sans (Saira) for everything: display-scale usage numerals, names, tiny tracked uppercase micro-labels with numbered specs (01 Session, 02 Week, 03 Browser profile). Hairline ink rules with tick beads, dot-grid fields for empty slots, squared corners (2px). Standard buttons, selects, switch and menu, restyled square.
STORY: the user sees which account is active (the yellow band), each account's session and week usage as large numerals with reset times, switches with one click or 1–9, and can reopen Claude with --continue in a recent folder.
FIRST VIEWPORT: top bar (wordmark, UNOFFICIAL · LOCAL micro-label, Add account) over a beaded rule; title row with "Accounts" at a modest 34px and its boxed count, the hint, a data cluster (active account, switch threshold) and the Switch automatically switch; account passes side by side in an auto-fill grid (name, email · plan, state badge, numbered specs 01 Session and 02 Week as display-scale numerals with bars and reset times, 03 Browser profile, Switch), each with its stub, the active one yellow; a dot-grid Add account slot last; bottom bar with Claude Code status and Reopen Claude in.
FORM: Pinned by the user, not rolled; seed: none (pinned, no roll). World pinned by the request, verbatim: "ok, sorry but I wanted the UI design be something like this: https://dribbble.com/shots/26816864-Nova-1-Identity". First surface pinned by the confirmed answers: "All accounts side by side" (every account's limits at equal weight) and "Drop it, plain words" (Switch / Active, states Active, Available, Resting). Signature move: on a switch the yellow stub slides from the old pass to the new one (view transition).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
